import {sellable,stockFor} from '../lib/commerce';
import {demoZone,readCommerce,updateCommerce} from './localCommerce';
import {getReleasedRecommendation} from './professionalStore';

export function addRecommendedPack(appointmentId:string,recommendationId:string,skuId:string){
  const recommendation=getReleasedRecommendation(appointmentId,recommendationId);
  if(recommendation?.kind!=='eligible-product')return false;
  const current=readCommerce();
  const product=current.products.find(item=>item.id===recommendation.referenceId);
  const variant=product?.variants.find(item=>item.skuId===skuId);
  if(!product||!variant||!sellable(product))return false;
  const line=current.cart.find(item=>item.skuId===skuId);
  if((line?.quantity||0)>=stockFor(current,skuId,demoZone.locationId) ||
    (line && line.unitPriceMinor!==variant.priceMinor))return false;
  updateCommerce(data=>({...data,cart:[...data.cart.filter(item=>item.skuId!==skuId),
    {skuId,quantity:(line?.quantity||0)+1,unitPriceMinor:variant.priceMinor}]}));
  return true;
}
