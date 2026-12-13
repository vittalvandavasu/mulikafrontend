import type {AyurvedicEntry, HerbMonograph} from '../types';
import {normalizeName} from './experience';
import registry from '../data/botanicalAssets.json';

export interface BotanicalAsset {
  herbId: string; taxon: string; src: string; type: string; creator: string;
  source: string; license: string; alt: string; verification: string;
}
export const botanicalAssets: readonly BotanicalAsset[] = registry;
export const specimenFor = (herbId: string) => botanicalAssets.find(asset => asset.herbId === herbId);

export type SafetyReview = 'reviewed-educational' | 'archival' | 'supervised' | 'restricted';
export type CommercialEligibility = 'unreviewed' | 'restricted' | 'eligible';
export interface RecipeIngredient { id: string; label: string; herbId?: string; state: 'linked' | 'unresolved' }
export interface Recipe {
  id: string; manuscriptId: string; review: SafetyReview;
  eligibility: CommercialEligibility; ingredients: RecipeIngredient[];
}
export interface ProductVariant { productId:string; skuId:string; packLabel:string; priceMinor:number; currency:'INR' }
export interface IngredientProductMapping { ingredientId:string; productId:string; skuIds:string[]; authorization:'provider-verified' | 'demo-only' }
export interface Inventory { skuId:string; availableQuantity:number }
export type Serviceability = { status:'unknown' | 'available' | 'unavailable' };
export interface CartItem { skuId:string; quantity:number }
export interface PreparedFormulation {
  productId:string;
  classification:'ready-made' | 'fresh-standard' | 'practitioner-authorized';
  ingredients:RecipeIngredient[];
  manufacturer?:string; batch?:string; preparedAt?:string; expiresAt?:string;
  storage?:string; availability:'unknown' | 'available' | 'unavailable';
  authorization:'none' | 'required'; fulfillment?:'delivery' | 'pickup';
}

function exactHerb(label:string, herbs:HerbMonograph[]) {
  const normalized = normalizeName(label);
  if (!normalized) return undefined;
  const binomial = label.match(/\(([A-Z][a-z]+ [a-z]+)\)/)?.[1];
  const matches = herbs.filter(herb=>!["UNCERTAIN","UNRESOLVED"].includes(herb.botanical_confidence || "")).filter(herb => (binomial && herb.botanical.split(/\s+/).slice(0,2).join(" ")===binomial && !herb.botanical.includes("/")) ||
    [herb.name,herb.botanical,herb.telugu,herb.sanskrit,...herb.common_names]
      .some(alias=>normalizeName(alias)===normalized));
  return matches.length===1 ? matches[0] : undefined;
}

export function recipeRecord(entry:AyurvedicEntry, herbs:HerbMonograph[]):Recipe {
  const restricted = !!entry.review_flags?.length;
  return {
    id:entry.id, manuscriptId:entry.id, review:restricted ? 'restricted' : 'archival',
    eligibility:restricted ? 'restricted' : 'unreviewed',
    ingredients:(entry.ingredients_structured || []).map((label,index)=>{
      const curated = entry.id==='mulika-p9-1' && index===0 && label==='Fresh Ardraka (Zingiber officinale)'
        ? herbs.find(item=>item.id==='ginger' && !['UNCERTAIN','UNRESOLVED'].includes(item.botanical_confidence || ''))
        : undefined;
      const herb=curated || exactHerb(label,herbs);
      return {id:entry.id+':ingredient:'+index,label,herbId:herb?.id,state:herb?'linked':'unresolved'};
    }),
  };
}

export const reviewLabels:Record<SafetyReview,string> = {
  'reviewed-educational':'Reviewed educational recipe', archival:'Historical archive',
  supervised:'Practitioner supervised', restricted:'Restricted or unresolved',
};
