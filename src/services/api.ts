import { scoreEntryMatch, searchTerms, supportsQuery } from '../lib/searchUnderstanding';
import { SearchResult, ThreeStateStatus } from '../types';
import { MANUSCRIPT_ENTRIES } from '../data/manuscripts';
import { adaptToProvenanceRecord } from '../lib/provenanceAdapter';
import { validateCitations } from '../lib/citationValidator';

export async function request<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, init);
  if (!response.ok) throw new Error(`Request failed (${response.status})`);
  return response.json();
}

export function searchBundledCorpus(query: string, bookFilter: string, categoryFilter: string): SearchResult {
  const terms = searchTerms(query);
  let matches = MANUSCRIPT_ENTRIES.map(entry => ({ entry, score: scoreEntryMatch(entry, terms) })).filter(item => supportsQuery(item.entry,query)).sort((a, b) => b.score - a.score).map(item => item.entry);
  if (bookFilter && bookFilter !== 'ALL') matches = matches.filter(entry => entry.source_id === bookFilter);
  if (categoryFilter && categoryFilter !== 'ALL') matches = matches.filter(entry => entry.category === categoryFilter);
  const validation = validateCitations(matches.slice(0, 8).map(adaptToProvenanceRecord), query);
  const citedMatches = validation.acceptedEntries || [];
  if (!validation.isValid) return { query_understood_as: query, status: ThreeStateStatus.UNKNOWN, is_abstention: true, abstention_reason: 'No record matched all substantive parts of this question.', manuscript_summary: 'No sufficiently direct manuscript match was found.', modern_crossref: 'Modern pharmacopeial correlations are unavailable without an identified botanical or formulation taxon in the corpus.', safety_note: 'Do not attempt unverified home formulations. Consult a registered Ayurvedic practitioner (BAMS/MD) for clinical assessment.', pathya_guidance: [], topManuscriptMatches: [], manuscript_matches: [], claims: [], verification_disclosure: 'The available records did not establish a direct match.' };
  const citations = citedMatches.slice(0, 3).map(entry =>
    `• ${entry.herb}: ${entry.preparation_type || 'historical record'} (Source: ${entry.source_short}, Page ${entry.page})`).join('\n');
  return { query_understood_as: `Source-record search for "${query}"`, status: validation.recommendedStatus, status_detail: validation.statusDetail, status_explanation: validation.recommendedStatus === ThreeStateStatus.SUPPORTED ? 'The matching historical records have been checked against their folios.' : 'See each record for its individual collation status.', verification_disclosure: validation.verificationDisclosure, manuscript_summary: `The indexed Telugu treatises record these page-cited formulations:\n${citations}`, modern_crossref: '', safety_note: 'Contemporary safety review is pending. These historical records do not establish clinical effectiveness or suitability for self-preparation.', pathya_guidance: [], topManuscriptMatches: citedMatches, manuscript_matches: citedMatches, claims: validation.validatedClaims, is_abstention: false, post_validation_passed: true };
}

export async function searchLibrary(query: string, bookFilter: string, categoryFilter: string, options: { signal?: AbortSignal; staticHost?: boolean } = {}): Promise<SearchResult> {
  const { signal, staticHost } = options;
  signal?.throwIfAborted();
  if (staticHost) return searchBundledCorpus(query, bookFilter, categoryFilter);

  const controller = new AbortController();
  const abort = () => controller.abort();
  signal?.addEventListener('abort',abort,{once:true});
  if (signal?.aborted) controller.abort();
  const timeout = setTimeout(abort,12000);
  try {
    return await request<SearchResult>('/api/search', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ query, bookFilter, categoryFilter }), signal:controller.signal });
  } catch (error) {
    if (signal?.aborted) throw error;
    return searchBundledCorpus(query, bookFilter, categoryFilter);
  } finally { clearTimeout(timeout); signal?.removeEventListener('abort',abort); }
}
