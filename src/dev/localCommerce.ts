import {useSyncExternalStore} from 'react';
import type {CatalogueProduct,CatalogueSnapshot,Order,OrderItem,ServiceabilityZone} from '../lib/commerce';
import type {Recipe} from '../lib/knowledge';

export const demoRecipe:Recipe = {
  id:'sample-ingredient-list', manuscriptId:'', review:'reviewed-educational', eligibility:'eligible',
  ingredients:[{id:'sample-ginger',label:'Ginger',herbId:'ginger',state:'linked'}],
};
export const demoZone:ServiceabilityZone={pin:'500001',locationId:'demo-hub',methods:['delivery','pickup']};
export const demoAddress={id:'sample-address',label:'Sample address · Hyderabad · 500001'};
const products:CatalogueProduct[] = [
  {id:'ginger',name:'Ginger',category:'Fresh herbs',supplierId:'demo-supplier',herbId:'ginger',
    images:[{src:'/images/ginger-koehler.jpg',attribution:'Franz Eugen Köhler · public domain botanical illustration'}],
    visible:true,eligibility:'eligible',variants:[
      {productId:'ginger',skuId:'ginger-50',packLabel:'50 g',priceMinor:6500,currency:'INR'},
      {productId:'ginger',skuId:'ginger-100',packLabel:'100 g',priceMinor:12000,currency:'INR'},
    ]},
  {id:'infusion',name:'Sample prepared infusion',category:'Authorized preparations',supplierId:'demo-supplier',
    images:[{src:'/images/infusion-mobile.webp',attribution:'Mulika illustrative preparation scene'}],
    visible:true,eligibility:'restricted',variants:[],formulation:{
      productId:'infusion',classification:'practitioner-authorized',ingredients:[],availability:'unavailable',authorization:'required',
    }},
];
export interface LocalCommerce extends CatalogueSnapshot {
  cart:OrderItem[]; orders:Order[];
  reviews:{recordId:string; dimension:'editorial'|'identity'|'safety'|'commercial'; status:'pending'|'restricted'; at:string}[];
}
const initial:LocalCommerce={
  products, stock:[{skuId:'ginger-50',locationId:'demo-hub',quantity:8},{skuId:'ginger-100',locationId:'demo-hub',quantity:5}],
  mappings:[{ingredientId:'sample-ginger',productId:'ginger',skuIds:['ginger-50','ginger-100'],authorization:'demo-only'}],
  suppliers:[{id:'demo-supplier',label:'Sample supplier'}],locations:[{id:'demo-hub',label:'Sample Hyderabad hub'}],
  batches:[],cart:[],reviews:[],orders:[],
};
const storageKey='mulika-commerce-development-v2';
let snapshot=initial;
try {
  const saved=JSON.parse(localStorage.getItem(storageKey)||'null');
  if(saved && Object.keys(initial).every(key=>Array.isArray(saved[key]))) snapshot=saved;
} catch { /* Fall back to fixtures when storage is disabled. */ }
const listeners=new Set<()=>void>();
function subscribe(listener:()=>void) {listeners.add(listener);return ()=>{listeners.delete(listener);};}
export function readCommerce(){return snapshot;}
export function useLocalCommerce(){return useSyncExternalStore(subscribe,()=>snapshot,()=>initial);}
export function updateCommerce(update:(current:LocalCommerce)=>LocalCommerce){
  snapshot=update(snapshot);
  try {localStorage.setItem(storageKey,JSON.stringify(snapshot));} catch { /* Current session remains usable. */ }
  listeners.forEach(listener=>listener());
}
