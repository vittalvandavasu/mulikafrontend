import {specimenFor} from '../lib/knowledge';
import type {HerbMonograph} from '../types';

export function Specimen({herbId}:{herbId:string}) {
  const asset = specimenFor(herbId);
  if (!asset) return null;
  const licenseUrl = asset.license==='CC BY-SA 4.0' ? 'https://creativecommons.org/licenses/by-sa/4.0/' :
    asset.license==='CC BY-SA 2.0' ? 'https://creativecommons.org/licenses/by-sa/2.0/' : asset.license==='CC0 1.0' ? 'https://creativecommons.org/publicdomain/zero/1.0/' : undefined;
  return <figure className="specimen-plate">
    <a href={asset.src} target="_blank" rel="noreferrer" aria-label={'Enlarge '+asset.taxon}>
      <img src={asset.src} alt={asset.alt} loading="lazy" decoding="async"/>
    </a>
    <figcaption><i>{asset.taxon}</i><br/>{asset.creator} · <a href={asset.source} target="_blank" rel="noreferrer">Source</a>
      {' · '}{licenseUrl ? <a href={licenseUrl}>{asset.license}</a> : asset.license}
      {asset.type==='photograph' && ' · Web rendition'}
    </figcaption>
    {herbId==='ginger' && <details><summary>What the plate shows</summary><ol><li>Leaves on the tall shoots</li><li>Flower spike</li><li>Rhizome at the base</li></ol></details>}
  </figure>;
}

export function BotanicalFacts({herb}:{herb:HerbMonograph}) {
  return <section className="dossier-identity">
    <h3>Botanical identity</h3>
    <dl>{[
      ['Scientific name',herb.botanical],['Telugu',herb.telugu],['Sanskrit',herb.sanskrit],
      ['Family',herb.family],['Recorded parts',Array.isArray(herb.parts_used)?herb.parts_used.join(' · '):herb.parts_used],
      ['Other names',herb.common_names.join(' · ')],
    ].map(([label,value])=><div key={label}><dt>{label}</dt><dd lang={label==='Telugu'?'te':undefined}>{value || 'Not recorded'}</dd></div>)}</dl>
    <p className="muted">A catalogued identity does not resolve all historical names.</p>
  </section>;
}
