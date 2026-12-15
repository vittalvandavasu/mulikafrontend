import {lookupPin,validateBasket} from '../lib/commerce';
import type {CheckoutSession,MarketplaceProvider,Order,ProviderResult} from '../lib/commerce';
import {demoAddress,demoZone,readCommerce,updateCommerce} from './localCommerce';

const sessions=new Map<string,{session:CheckoutSession; pin:string}>();
const failed=(issue:'invalid'|'unavailable'|'ineligible'|'stock-changed'|'price-changed'):ProviderResult<never>=>({ok:false,issue,retryable:false});

export const developmentProvider:MarketplaceProvider={
  mode:'development-demo',
  catalogue:async()=>({ok:true,value:readCommerce()}),
  serviceability:async pin=>({ok:true,value:lookupPin(pin,[demoZone],['110001'])}),
  quote:async input=>{
    const pin=lookupPin(input.pin,[demoZone],['110001']);
    if(pin.status!=='serviceable'||input.addressId!==demoAddress.id||!pin.zone.methods.includes(input.method)) return failed('invalid');
    const basket=validateBasket(input.cart,readCommerce(),pin.zone.locationId);
    if(!('totalMinor' in basket)) return failed(basket.issue);
    const session:CheckoutSession={id:crypto.randomUUID(),lines:structuredClone(input.cart),totalMinor:basket.totalMinor!,
      fulfillment:input.method,locationId:pin.zone.locationId,addressId:input.addressId,expiresAt:new Date(Date.now()+300000).toISOString()};
    sessions.set(session.id,{session,pin:input.pin});
    return {ok:true,value:session};
  },
  initiatePayment:async()=>failed('unavailable'),
  order:async id=>{
    const order=readCommerce().orders.find(item=>item.id===id);
    return order ? {ok:true,value:order}:failed('invalid');
  },
};

export function createDemoOrder(sessionId:string):ProviderResult<Order>{
  const current=readCommerce();
  const existing=current.orders.find(item=>item.sessionId===sessionId);
  if(existing) return {ok:true,value:existing};
  const session=sessions.get(sessionId)?.session;
  if(!session||Date.parse(session.expiresAt)<=Date.now()) return failed('invalid');
  const check=validateBasket(session.lines,current,session.locationId);
  if(!('totalMinor' in check)) return failed(check.issue);
  const order:Order={id:'demo-'+crypto.randomUUID(),sessionId,status:'awaiting-payment',items:session.lines};
  updateCommerce(data=>({...data,orders:[...data.orders,order],cart:[]}));
  sessions.delete(sessionId);
  return {ok:true,value:order};
}
