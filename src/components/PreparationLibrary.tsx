import {useMemo, useState} from 'react';
import type {AyurvedicEntry} from '../types';
import {englishHerbName} from '../lib/herbNames';
import {normalizeName} from '../lib/experience';
import {VerificationBadge} from './ProvenanceDrawer';

export function PreparationLibrary({entries, onOpen}: {
  entries: AyurvedicEntry[];
  onOpen: (entry: AyurvedicEntry) => void;
}) {
  const [query, setQuery] = useState('');
  const [limit, setLimit] = useState(12);
  const indexed = useMemo(() => entries.map(entry => ({
    entry,
    terms: normalizeName([englishHerbName(entry), entry.herb, entry.telugu,
      entry.botanical, entry.preparation_type, ...(entry.ingredients_structured || [])].join(' ')),
  })), [entries]);
  const matches = indexed.filter(({terms}) => terms.includes(normalizeName(query)));
  return <section className="experience-page preparation-library">
    <header><h1>Recipe and preparation library</h1>
      <p>Free historical records with ingredients and original source pages. Self-preparation requires a separate safety review.</p>
    </header>
    <label>Filter preparations<input type="search" value={query} onChange={event => {
      setQuery(event.target.value);
      setLimit(12);
    }} placeholder="Herb, ingredient or preparation"/></label>
    <p role="status">{matches.length} records</p>
    <div className="preparation-library-grid">{matches.slice(0,limit).map(({entry}) =>
      <article className="discovery-result" key={entry.id}>
        <h2>{englishHerbName(entry)}</h2>
        <p>{entry.preparation_type || 'Historical preparation'}</p>
        <p>{entry.source_short} · p. {entry.page}</p>
        <VerificationBadge status={entry.verification_status}/>
        <button className="primary-button" onClick={() => onOpen(entry)}>Explore record</button>
      </article>
    )}</div>
    {matches.length === 0 && <p>Try a different herb name or ingredient.</p>}
    {matches.length > limit && <button className="more-records" onClick={() => setLimit(limit + 12)}>Show more records</button>}
  </section>;
}
