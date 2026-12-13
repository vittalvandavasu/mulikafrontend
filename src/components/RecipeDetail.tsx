import type {AyurvedicEntry, HerbMonograph} from '../types';
import {recipeRecord, reviewLabels, specimenFor} from '../lib/knowledge';
import {englishHerbName} from '../lib/herbNames';
import {VerificationBadge} from './ProvenanceDrawer';

export function RecipeDetail({entry,entries,herbs,saved,onSave,onSource,onHerb,onConsult,onRelated,onDemo}:{
  entry:AyurvedicEntry; entries:AyurvedicEntry[]; herbs:HerbMonograph[];
  saved:boolean; onSave:()=>void; onSource:()=>void; onHerb:(id:string)=>void;
  onConsult:()=>void; onRelated:(entry:AyurvedicEntry)=>void; onDemo?:(id:string)=>void;
}) {
  const recipe = recipeRecord(entry,herbs);
  const related = entries.filter(item=>item.id!==entry.id && item.source_id===entry.source_id &&
    item.botanical && item.botanical===entry.botanical).slice(0,3);
  return <article className="recipe-detail">
    <figure><img className="recipe-cover" src="/images/infusion.webp" alt="" loading="lazy"/><figcaption>Preparation scene, illustrative.</figcaption></figure>
    <h2>{englishHerbName(entry)}</h2><p>{entry.preparation_type || 'Historical preparation'}</p>
    <p>{reviewLabels[recipe.review]} · {entry.source_short} · p. {entry.page}</p>
    <VerificationBadge status={entry.verification_status}/>
    <p className="record-safety">Source safety label: {entry.safety_rating || 'Not stated'}</p>
    <p className="record-preparation">Historical reference. Self-preparation eligibility has not been reviewed. Open the original source for the full record.</p>
    <h3>Documented ingredients</h3>
    {recipe.ingredients.length ? <ul className="documented-ingredients">{recipe.ingredients.map(item=>{
      const asset=specimenFor(item.herbId || '');
      return <li key={item.id}>{asset && <img className="ingredient-thumb" src={asset.src} alt="" loading="lazy"/>}
        <span>{item.label}</span>
        {item.herbId ? <button onClick={()=>onHerb(item.herbId!)}>View herb</button> : <small>Identity link unresolved</small>}
      </li>;
    })}</ul> : <p>Structured ingredients are unavailable.</p>}
    <p>Product eligibility has not been established for this record.</p>
    <div className="button-row">
      <button className="primary-button" onClick={onSource}>View source</button>
      <button aria-pressed={saved} onClick={onSave}>{saved ? 'Saved' : 'Save recipe'}</button>
      <button onClick={onConsult}>Consult a Physician</button>
      {onDemo && <button onClick={()=>onDemo(entry.id)}>Open ingredient sandbox</button>}
    </div>
    {related.length>0 && <details><summary>Related records from this source</summary>{related.map(item=><button className="source-link" key={item.id} onClick={()=>onRelated(item)}>{item.preparation_type} · p. {item.page}</button>)}</details>}
  </article>;
}
