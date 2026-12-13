import { recipeRecord, reviewLabels, specimenFor } from '../lib/knowledge';
import type { HerbMonograph } from '../types';
import {useMemo, useState} from 'react';
import type {AyurvedicEntry} from '../types';
import {englishHerbName} from '../lib/herbNames';
import {normalizeName} from '../lib/experience';
import {VerificationBadge} from './ProvenanceDrawer';

export function PreparationLibrary({entries, herbs, saved, onSave, onOpen}: {
  entries: AyurvedicEntry[];
  herbs: HerbMonograph[];
  saved: (id:string) => boolean;
  onSave: (entry:AyurvedicEntry) => void;
  onOpen: (entry: AyurvedicEntry) => void;
}) {
  const [query, setQuery] = useState('');
  const [source,setSource] = useState('');
  const [type,setType] = useState('');
  const [review,setReview] = useState('');
  const [savedOnly,setSavedOnly] = useState(false);
  const [limit, setLimit] = useState(12);
  const indexed = useMemo(() => entries.map(entry => ({
    entry,
    recipe: recipeRecord(entry,herbs),
    terms: normalizeName([englishHerbName(entry), entry.herb, entry.telugu,
      entry.botanical, entry.preparation_type, ...(entry.ingredients_structured || [])].join(' ')),
  })), [entries,herbs]);
  const sources = [...new Set(entries.map(entry=>entry.source_short))].sort();
  const types = [...new Set(entries.map(entry=>entry.preparation_type).filter(Boolean))].sort();
  const matches = indexed.filter(({terms,entry,recipe})=>terms.includes(normalizeName(query)) &&
    (!source || entry.source_short===source) && (!type || entry.preparation_type===type) &&
    (!review || recipe.review===review) && (!savedOnly || saved(entry.id)));
  return <section className="experience-page preparation-library">
    <header><h1>Recipe and preparation library</h1>
      <p>Free historical records with ingredients and original source pages. Self-preparation requires a separate safety review.</p>
    </header>
    <label>Filter preparations<input type="search" value={query} onChange={event => {
      setQuery(event.target.value);
      setLimit(12);
    }} placeholder="Herb, ingredient or preparation"/></label>
    <details className="recipe-filter-panel"><summary>Filter by source, type or review</summary><div className="recipe-filters">
      <label>Source<select value={source} onChange={e=>{setSource(e.target.value);setLimit(12);}}><option value="">All sources</option>{sources.map(value=><option key={value}>{value}</option>)}</select></label>
      <label>Type<select value={type} onChange={e=>{setType(e.target.value);setLimit(12);}}><option value="">All types</option>{types.map(value=><option key={value}>{value}</option>)}</select></label>
      <label>Review status<select value={review} onChange={e=>{setReview(e.target.value);setLimit(12);}}><option value="">All records</option>{Object.entries(reviewLabels).map(([key,label])=><option value={key} key={key}>{label}</option>)}</select></label>
    </div></details>
    <button className="more-records" aria-pressed={savedOnly} onClick={()=>{setSavedOnly(!savedOnly);setLimit(12);}}>Saved recipes</button>
    <p role="status">{matches.length} {matches.length===1 ? 'record' : 'records'}</p>
    <div className="preparation-library-grid">{matches.slice(0,limit).map(({entry,recipe}) =>
      <article className="discovery-result" key={entry.id}>
        <img className="recipe-cover" src={specimenFor(recipe.ingredients.find(item=>item.herbId)?.herbId || '')?.src || '/images/infusion-mobile.webp'} alt="" loading="lazy" decoding="async"/>
        <small>{reviewLabels[recipe.review]} · Illustrative image</small>
        <h2>{englishHerbName(entry)}</h2>
        <p>{entry.preparation_type || 'Historical preparation'}</p>
        <p>{entry.source_short} · p. {entry.page}</p>
        <VerificationBadge status={entry.verification_status}/>
        <button className="primary-button" onClick={() => onOpen(entry)}>Explore record</button>
        <button className="recipe-save" aria-pressed={saved(entry.id)} onClick={()=>onSave(entry)}>{saved(entry.id)?'Saved':'Save recipe'}</button>
      </article>
    )}</div>
    {matches.length === 0 && <p>Try a different herb name or ingredient.</p>}
    {matches.length > limit && <button className="more-records" onClick={() => setLimit(limit + 12)}>Show more records</button>}
  </section>;
}
