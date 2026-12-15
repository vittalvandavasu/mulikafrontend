import type {CartItem, IngredientProductMapping, PreparedFormulation, ProductVariant, Recipe} from './knowledge';

export type CommerceMode = 'live' | 'development-demo' | 'unavailable';
export type Category = 'Fresh herbs' | 'Dried herbs' | 'Roots and bark' | 'Seeds' | 'Spices' |
  'Powders' | 'Oils' | 'Herbal infusions' | 'Preparation kits' | 'Reviewed formulations' | 'Authorized preparations';
export interface CatalogueProduct {
  id:string; name:string; category:Category; supplierId:string; brandId?:string; herbId?:string;
  images:{src:string; attribution:string}[]; variants:ProductVariant[];
  visible:boolean; eligibility:'eligible'|'restricted'|'unreviewed';
  formulation?:PreparedFormulation;
}
export interface Supplier {id:string; label:string}
export interface Brand {id:string; label:string}
export interface ProductBatch {id:string; skuId:string; expiry?:string; storage?:string; qualitySource?:string}
export interface InventoryLocation {id:string; label:string}
export interface StockBalance {skuId:string; locationId:string; batchId?:string; quantity:number}
export type FulfillmentMethod = 'delivery'|'pickup';
export interface ServiceabilityZone {pin:string; locationId:string; methods:FulfillmentMethod[]}
export type PinResult = {status:'invalid'|'unknown'|'unserviceable'} | {status:'serviceable'; zone:ServiceabilityZone};
export interface PractitionerAuthorization {id:string; formulationId:string; partnerId:string; expiresAt:string}
export interface PaymentReference {provider:string; reference:string; status:'pending'|'confirmed'|'failed'|'refunded'}
export type OrderStatus = 'awaiting-payment'|'confirmed'|'preparing'|'quality-review'|'ready'|'dispatched'|'delivered'|'cancelled'|'refund-requested'|'refunded'|'failed';
export interface OrderItem extends CartItem {unitPriceMinor:number}
export interface CheckoutSession {
  id:string; lines:OrderItem[]; totalMinor:number; fulfillment:FulfillmentMethod; locationId:string;
  addressId:string; expiresAt:string;
}
export interface Order {id:string; sessionId:string; status:OrderStatus; items:OrderItem[]; payment?:PaymentReference}
export interface CatalogueSnapshot {
  products:CatalogueProduct[]; mappings:IngredientProductMapping[]; stock:StockBalance[];
  locations:InventoryLocation[]; suppliers:Supplier[]; batches:ProductBatch[];
}
export type CommerceFailure = 'unavailable'|'unauthorized'|'invalid'|'conflict'|'stock-changed'|'price-changed'|'ineligible';
export type ProviderResult<T> = {ok:true; value:T}|{ok:false; issue:CommerceFailure; retryable:boolean};
export interface MarketplaceProvider {
  mode:CommerceMode;
  catalogue(signal?:AbortSignal):Promise<ProviderResult<CatalogueSnapshot>>;
  serviceability(pin:string,signal?:AbortSignal):Promise<ProviderResult<PinResult>>;
  quote(input:{cart:OrderItem[]; pin:string; addressId:string; method:FulfillmentMethod}):Promise<ProviderResult<CheckoutSession>>;
  initiatePayment(input:{sessionId:string; idempotencyKey:string; method:'upi'|'card'|'provider-other'}):Promise<ProviderResult<{redirectUrl:string}>>;
  order(id:string,signal?:AbortSignal):Promise<ProviderResult<Order>>;
}
export const unavailableMarketplace:MarketplaceProvider = {
  mode:'unavailable',
  catalogue:async()=>unavailable(), serviceability:async()=>unavailable(),
  quote:async()=>unavailable(), initiatePayment:async()=>unavailable(), order:async()=>unavailable(),
};
function unavailable():ProviderResult<never> {return {ok:false,issue:'unavailable',retryable:false};}

export function lookupPin(pin:string,zones:ServiceabilityZone[],blocked:string[]):PinResult {
  if(!/^[1-9][0-9]{5}$/.test(pin)) return {status:'invalid'};
  const zone=zones.find(item=>item.pin===pin);
  return zone ? {status:'serviceable',zone} : {status:blocked.includes(pin)?'unserviceable':'unknown'};
}

export function sellable(product:CatalogueProduct) {
  return product.visible && product.eligibility==='eligible' && product.category!=='Authorized preparations' &&
    (!product.formulation || (product.formulation.authorization==='none' && product.formulation.availability==='available'));
}
export function mappedVariants(recipe:Recipe,ingredientId:string,snapshot:CatalogueSnapshot,mode:CommerceMode) {
  if(recipe.eligibility!=='eligible' || recipe.review!=='reviewed-educational') return [];
  const ingredient=recipe.ingredients.find(item=>item.id===ingredientId && item.state==='linked' && item.herbId);
  if(!ingredient || mode==='unavailable') return [];
  return snapshot.mappings.filter(mapping=>mapping.ingredientId===ingredient.id &&
    mapping.authorization===(mode==='live'?'provider-verified':'demo-only')).flatMap(mapping=>{
      const product=snapshot.products.find(item=>item.id===mapping.productId && item.herbId===ingredient.herbId && sellable(item));
      return product?.variants.filter(item=>mapping.skuIds.includes(item.skuId)) || [];
    });
}
export function stockFor(snapshot:CatalogueSnapshot,skuId:string,locationId:string) {
  return snapshot.stock.filter(item=>item.skuId===skuId && item.locationId===locationId).reduce((sum,item)=>sum+item.quantity,0);
}
export function validateBasket(cart:OrderItem[],snapshot:CatalogueSnapshot,locationId:string) {
  const seen=new Set<string>();
  let totalMinor=0;
  for(const line of cart){
    if(seen.has(line.skuId)||!Number.isSafeInteger(line.quantity)||line.quantity<1) return {issue:'invalid'} as const;
    seen.add(line.skuId);
    const product=snapshot.products.find(item=>item.variants.some(variant=>variant.skuId===line.skuId));
    const variant=product?.variants.find(item=>item.skuId===line.skuId);
    if(!product || !variant || !sellable(product)) return {issue:'ineligible'} as const;
    if(variant.priceMinor!==line.unitPriceMinor) return {issue:'price-changed'} as const;
    if(stockFor(snapshot,line.skuId,locationId)<line.quantity) return {issue:'stock-changed'} as const;
    totalMinor+=variant.priceMinor*line.quantity;
  }
  return cart.length && Number.isSafeInteger(totalMinor) ? {totalMinor} : {issue:'invalid'} as const;
}

const transitions:Partial<Record<OrderStatus,OrderStatus[]>> = {
  'awaiting-payment':['confirmed','failed','cancelled'], confirmed:['preparing','ready','cancelled'],
  preparing:['quality-review','failed','cancelled'], 'quality-review':['ready','failed'],
  ready:['dispatched','delivered','cancelled'], dispatched:['delivered','failed'],
  delivered:['refund-requested'], cancelled:['refund-requested'], 'refund-requested':['refunded'],
};
export function canTransition(from:OrderStatus,to:OrderStatus) {return transitions[from]?.includes(to) ?? false;}
