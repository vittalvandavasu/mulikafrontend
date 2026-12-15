import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {HERB_MONOGRAPHS} from '../data/herbs';
import {MANUSCRIPT_ENTRIES} from '../data/manuscripts';
import {botanicalAssets,recipeRecord} from '../lib/knowledge';
import {BotanicalConfidence} from '../types';
import {relatedHerbRecords} from '../lib/experience';

const entry = MANUSCRIPT_ENTRIES.find(item=>item.id==='mulika-p9-1');
const ginger = HERB_MONOGRAPHS.find(item=>item.id==='ginger');
assert.ok(entry && ginger);
assert.ok(relatedHerbRecords(ginger,MANUSCRIPT_ENTRIES).some(item=>item.id===entry.id));
const recipe=recipeRecord(entry,HERB_MONOGRAPHS);
assert.equal(recipe.manuscriptId,entry.id);
assert.equal(recipe.ingredients[0].id,'mulika-p9-1:ingredient:0');
assert.equal(recipe.ingredients[0].herbId,'ginger');
assert.equal(recipeRecord({...entry,ingredients_structured:['Uncatalogued ingredient']},HERB_MONOGRAPHS).ingredients[0].state,'unresolved');
assert.equal(recipe.eligibility,'unreviewed');
assert.equal(recipeRecord({...entry,review_flags:['REQUIRES_SAFETY_REVIEW']},HERB_MONOGRAPHS).eligibility,'restricted');
assert.equal(recipeRecord(entry,[{...ginger,botanical_confidence:BotanicalConfidence.UNRESOLVED}]).ingredients[0].state,'unresolved');
assert.equal(new Set(botanicalAssets.map(asset=>asset.herbId)).size,botanicalAssets.length);
for(const asset of botanicalAssets){
  const herb=HERB_MONOGRAPHS.find(item=>item.id===asset.herbId);
  assert.ok(herb && (herb.botanical.includes(asset.taxon) || asset.herbId==='tulasi'));
  assert.ok(asset.creator && asset.license && asset.alt && asset.source.startsWith('https://commons.wikimedia.org/'));
  assert.ok(existsSync('public'+asset.src),asset.src);
}
console.log('PASS: source-linked recipes, unresolved identity, restriction gates, botanical attribution and local assets.');

