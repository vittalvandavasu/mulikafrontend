/// <reference types="vite/client" />
import { recipeRecord } from './lib/knowledge';
import { PreparationLibrary } from './components/PreparationLibrary';
import { resolveFollowup, searchTerms } from './lib/searchUnderstanding';
import React, { useState, useEffect, useRef, lazy, Suspense } from 'react';
import { 
  AyurvedicEntry, 
  HerbMonograph, 
  SearchResult, 
  UserSubmittedRemedy, 
  ReaderNote, 
  GlossaryTerm, 
  MeasurementUnit, 
  AntidoteEntry, 
  ShodhanamEntry,
  CodexNavigationTarget,
  SavedRemedyItem
} from './types';
import { ExperienceContext } from './components/ContextActions';
import { ExperiencePage } from './components/ExperiencePage';
import { Journey, JourneyContext, DiscoveryEntity } from './lib/experience';
import { DiscoveryPaths } from './components/DiscoveryPaths';
import { BotanicalHome } from './components/BotanicalHome';
import { BotanicalBanner } from './components/BotanicalBanner';
import { CodexIndex } from './components/CodexIndex';
import { searchLibrary, request } from './services/api';
import { Navbar } from './components/Navbar';
import { AilmentContext, EMPTY_CONTEXT, SearchContextSummary } from './components/SearchContext';
import { SearchHero } from './components/SearchHero';
import { SearchResultsView } from './components/SearchResultsView';
const staging = import.meta.env.MODE === 'staging' && import.meta.env.VITE_MULIKA_STAGING === 'true';
const usesStaticCorpus = import.meta.env.VITE_MULIKA_STATIC_HOST === 'true';
const internalTools = import.meta.env.DEV;
const ProfessionalConsole = internalTools ? lazy(() => import('./dev/ProfessionalConsole')) : null;
const Operations = internalTools ? lazy(() => import('./dev/Operations')) : null;
const DemoLab = import.meta.env.DEV || staging ? lazy(() => import('./components/DemoLab')) : null;
const ManuscriptReader = lazy(() => import('./components/ManuscriptReader').then(m => ({ default: m.ManuscriptReader }))); 
const HerbEncyclopedia = lazy(() => import('./components/HerbEncyclopedia').then(m => ({default:m.HerbEncyclopedia})));
const AilmentDirectory = lazy(() => import('./components/AilmentDirectory').then(m => ({default:m.AilmentDirectory})));
const GlossaryAndTools = lazy(() => import('./components/GlossaryAndTools').then(m => ({default:m.GlossaryAndTools})));
const CommunityForum = lazy(() => import('./components/CommunityForum').then(m => ({default:m.CommunityForum})));
const SourcesSection = lazy(() => import('./components/SourcesSection').then(m => ({default:m.SourcesSection})));
import { SubmitRemedyModal } from './components/SubmitRemedyModal';
import { SystemArchitectureModal } from './components/SystemArchitectureModal';
import { SavedRemediesDrawer } from './components/SavedRemediesDrawer';
import { DosageConverterModal } from './components/DosageConverterModal';
import { MANUSCRIPT_ENTRIES } from './data/manuscripts';
import { HERB_MONOGRAPHS } from './data/herbs';
import { AILMENT_DIRECTORIES } from './data/ailments';
import { GLOSSARY_TERMS, MEASUREMENT_UNITS, ANTIDOTE_ENTRIES, SHODHANAM_ENTRIES } from './data/glossary';
import { INITIAL_USER_REMEDIES } from './data/userRemedies';

export function App() {
  const [demoRecord,setDemoRecord] = useState<string>();
  const [ingredientReturn,setIngredientReturn] = useState(false);
  const [selectedHerbId, setSelectedHerbId] = useState<string | undefined>();
  const [selectedAilmentId, setSelectedAilmentId] = useState<string | undefined>();
  const [activeTab, setActiveTab] = useState<string>('home');
  useEffect(() => {
    if (activeTab !== 'herbs') setSelectedHerbId(undefined);
  }, [activeTab]);
  const [journeyContext, setJourneyContext] = useState<JourneyContext | null>(null);
  const [query, setQuery] = useState<string>('');
  const [submittedQuery, setSubmittedQuery] = useState('');
  const [submittedTopic,setSubmittedTopic] = useState('');
  const [searchTurns,setSearchTurns] = useState<Array<{question:string;topic:string;result:SearchResult;context:AilmentContext;book:string;category:string}>>([]);
  const [bookFilter, setBookFilter] = useState<string>('ALL');
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');

  const [actionError, setActionError] = useState<string | null>(null);
  const [searchError, setSearchError] = useState<string | null>(null);
  const searchController = useRef<AbortController | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [searchContext, setSearchContext] = useState<AilmentContext>(EMPTY_CONTEXT);
  const [submittedContext, setSubmittedContext] = useState<AilmentContext>(EMPTY_CONTEXT);
  const [searchResult, setSearchResult] = useState<SearchResult | null>(null);

  const [entries, setEntries] = useState<AyurvedicEntry[]>(MANUSCRIPT_ENTRIES);
  const [herbs, setHerbs] = useState<HerbMonograph[]>(HERB_MONOGRAPHS);
  const [ailments, setAilments] = useState<any[]>(AILMENT_DIRECTORIES);
  const [userRemedies, setUserRemedies] = useState<UserSubmittedRemedy[]>(INITIAL_USER_REMEDIES);
  const [glossaryTerms, setGlossaryTerms] = useState<GlossaryTerm[]>(GLOSSARY_TERMS);
  const [measurements, setMeasurements] = useState<MeasurementUnit[]>(MEASUREMENT_UNITS);
  const [antidotes, setAntidotes] = useState<AntidoteEntry[]>(ANTIDOTE_ENTRIES);
  const [shodhanam, setShodhanam] = useState<ShodhanamEntry[]>(SHODHANAM_ENTRIES);
  const [notes, setNotes] = useState<ReaderNote[]>([]);

  // Codex Reader Deep Linking Target State
  const [codexTarget, setCodexTarget] = useState<CodexNavigationTarget | null>(null);

  // Modal & Drawer States
  const [isSubmitModalOpen, setIsSubmitModalOpen] = useState(false);
  const [isArchitectureModalOpen, setIsArchitectureModalOpen] = useState(false);
  const [isSavedDrawerOpen, setIsSavedDrawerOpen] = useState(false);
  const [isDosageConverterOpen, setIsDosageConverterOpen] = useState(false);

  const [modalDefaultAilmentId, setModalDefaultAilmentId] = useState<string | undefined>();
  const [modalDefaultAilmentName, setModalDefaultAilmentName] = useState<string | undefined>();
  const [modalDefaultHerb, setModalDefaultHerb] = useState<string | undefined>();

  // Saved Remedies State with localStorage Persistence
  const [savedRemedies, setSavedRemedies] = useState<SavedRemedyItem[]>(() => {
    try {
      const stored = localStorage.getItem('mulika_saved_shelf');
      const parsed = stored ? JSON.parse(stored) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  // Free-text questions can contain health information. Keep continuity in memory.
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  useEffect(() => {
    try { localStorage.removeItem('mulika_recent_searches'); } catch {}
  }, []);

  // Parse URL hash on mount and hashchange for direct deep linking
  const parseUrlHash = () => {
    try {
      const hash = window.location.hash.replace('#', '');
      if (!hash) { setActiveTab('home'); return; }

      const [tab, queryString] = hash.split('?');
      if (tab === 'codex' || tab === 'compare') {
        const params = new URLSearchParams(queryString || '');
        const compareHerb = params.get('compare') || params.get('herb') || undefined;
        const isCompareMode = tab === 'compare' || !!compareHerb || params.get('view') === 'compare';
        const book = params.get('book') || params.get('source') || 'mulika';
        const page = parseInt(params.get('page') || '3', 10);
        const entryId = params.get('entry') || undefined;

        setCodexTarget({
          bookId: book,
          page: isNaN(page) ? 3 : page,
          entryId,
          returnTab: params.get('return') || 'search',
          initialViewMode: isCompareMode ? 'compare' : undefined,
          initialCompareHerb: compareHerb
        });
        setActiveTab('codex');
      } else if ((tab === 'demo' && DemoLab) || (tab === 'ops' && Operations) || (tab === 'professional' && ProfessionalConsole) || ['recipes', 'home', 'make', 'buy', 'consult', 'index', 'az', 'taxonomy', 'search', 'herbs', 'ailments', 'glossary', 'community', 'sources'].includes(tab)) {
        setActiveTab(tab);
      }
    } catch (e) {
      console.warn('Could not parse URL hash:', e);
    }
  };

  useEffect(() => {
    parseUrlHash();
    window.addEventListener('hashchange', parseUrlHash);
    window.addEventListener('popstate', parseUrlHash);
    return () => { window.removeEventListener('hashchange', parseUrlHash); window.removeEventListener('popstate', parseUrlHash); };
  }, []);

  // Sync hash whenever tab or codexTarget changes
  const updateUrlHash = (tab: string, target?: CodexNavigationTarget | null) => {
    try {
      if (tab === 'codex' && target) {
        if (target.initialViewMode === 'compare') {
          const queryPart = target.initialCompareHerb ? `compare=${encodeURIComponent(target.initialCompareHerb)}` : 'view=compare';
          window.history.pushState(null, '', `#codex?${queryPart}&return=${encodeURIComponent(target.returnTab || 'search')}`);
        } else {
          const queryPart = `book=${encodeURIComponent(target.bookId)}&page=${target.page}${target.entryId ? `&entry=${encodeURIComponent(target.entryId)}` : ''}`;
          window.history.pushState(null, '', `#codex?${queryPart}&return=${encodeURIComponent(target.returnTab || 'search')}`);
        }
      } else {
        window.history.pushState(null, '', `#${tab}`);
      }
    } catch {
      // safe fallback
    }
  };

  // Express can supply updated records. Static builds already have the catalogue.
  useEffect(() => {
    if (usesStaticCorpus) return;
    // 1. Fetch entries
    fetch('/api/entries')
      .then(res => res.json())
      .then(data => Array.isArray(data) && data.length > 0 && setEntries(data))
      .catch(() => setEntries(MANUSCRIPT_ENTRIES));

    // 2. Fetch herbs
    fetch('/api/herbs')
      .then(res => res.json())
      .then(data => Array.isArray(data) && data.length > 0 && setHerbs(data))
      .catch(() => setHerbs(HERB_MONOGRAPHS));

    // 3. Fetch ailments
    fetch('/api/ailments')
      .then(res => res.json())
      .then(data => Array.isArray(data) && data.length > 0 && setAilments(data))
      .catch(() => setAilments(AILMENT_DIRECTORIES));

    // 4. Fetch user remedies
    fetch('/api/user-remedies')
      .then(res => res.json())
      .then(data => Array.isArray(data) && data.length > 0 && setUserRemedies(data))
      .catch(() => setUserRemedies(INITIAL_USER_REMEDIES));

    // 5. Fetch glossary
    fetch('/api/glossary')
      .then(res => res.json())
      .then(data => {
        if (data.terms) setGlossaryTerms(data.terms);
        if (data.measurements) setMeasurements(data.measurements);
        if (data.antidotes) setAntidotes(data.antidotes);
        if (data.shodhanam) setShodhanam(data.shodhanam);
      })
      .catch(() => {});

    // 6. Fetch community notes
    fetch('/api/community')
      .then(res => res.json())
      .then(data => Array.isArray(data) && setNotes(data))
      .catch(() => {});


  }, []);

  const handleSearch = async (searchQuery: string, followup = false) => {
    if (!searchQuery.trim()) return;
    const retrievalQuery = followup ? resolveFollowup(searchQuery,submittedTopic) : searchQuery.trim();
    const topic = searchTerms(retrievalQuery).join(' ') || retrievalQuery;
    setSubmittedTopic(topic);
    setJourneyContext(null);
    setSubmittedQuery(searchQuery.trim());
    setLoading(true);
    setActiveTab('search');
    updateUrlHash('search');

    // Store the resolved topic for follow-ups so a recent search works on its own.
    const recentQuery = followup ? retrievalQuery : searchQuery.trim();
    setRecentSearches(prev => {
      const filtered = prev.filter(q => q.toLowerCase() !== recentQuery.toLowerCase());
      const updated = [recentQuery, ...filtered].slice(0, 6);
      return updated;
    });

    searchController.current?.abort();
    const controller = new AbortController();
    searchController.current = controller;
    setSearchError(null);
    setSearchResult(null);
    setSubmittedContext({ ...searchContext });
    setQuery(searchQuery);
    try {
      const result = await searchLibrary(retrievalQuery, bookFilter, categoryFilter, { signal: controller.signal, staticHost: usesStaticCorpus });
      if (!controller.signal.aborted) {
        setSearchResult(result);
        setSearchTurns(turns => [...turns.slice(-5),{question:searchQuery.trim(),topic,result,context:{...searchContext},book:bookFilter,category:categoryFilter}]);
      }
    } catch (err) {
      if (!controller.signal.aborted) setSearchError('We couldn’t reach the Mulika library. Please try again.');
    } finally {
      if (!controller.signal.aborted) setLoading(false);
    }
  };

  // Save recipe to shelf toggle
  const handleSaveRecipe = (entry: AyurvedicEntry) => {
    setSavedRemedies((prev) => {
      const exists = prev.some(item => item.id === entry.id);
      let updated: SavedRemedyItem[];
      if (exists) {
        updated = prev.filter(item => item.id !== entry.id);
      } else {
        const newItem: SavedRemedyItem = {
          id: entry.id,
          savedAt: Date.now(),
          entry,
          notes: ''
        };
        updated = [newItem, ...prev];
      }
      try {
        localStorage.setItem('mulika_saved_shelf', JSON.stringify(updated));
      } catch {}
      return updated;
    });
  };

  const isRecipeSaved = (entryId: string): boolean => {
    return savedRemedies.some(item => item.id === entryId);
  };

  const handleDeleteSavedRemedy = (id: string) => {
    setSavedRemedies((prev) => {
      const updated = prev.filter(item => item.id !== id);
      try {
        localStorage.setItem('mulika_saved_shelf', JSON.stringify(updated));
      } catch {}
      return updated;
    });
  };

  const handleClearAllSaved = () => {
    setSavedRemedies([]);
    try {
      localStorage.removeItem('mulika_saved_shelf');
    } catch {}
  };

  const handleClearRecentSearches = () => {
    setRecentSearches([]);
    try {
      localStorage.removeItem('mulika_recent_searches');
    } catch {}
  };

  const handleTabChange = (tabId: string) => {
    if (tabId === 'compare') {
      const target: CodexNavigationTarget = { bookId: 'mulika', page: 3, returnTab: activeTab, initialViewMode: 'compare' };
      setCodexTarget(target); setActiveTab('codex'); updateUrlHash('codex', target);
    } else {
      if (tabId === 'codex') setCodexTarget(null);
      setActiveTab(tabId); updateUrlHash(tabId);
    }
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  // Navigates directly into Codex Reader pointing to a specific book and folio page
  const handleNavigateToSource = (bookId: string, page: number, entryId?: string) => {
    const target: CodexNavigationTarget = {
      bookId,
      page,
      entryId,
      returnTab: activeTab === 'codex' ? 'search' : activeTab
    };
    setCodexTarget(target);
    setActiveTab('codex');
    updateUrlHash('codex', target);
    setIsSavedDrawerOpen(false);
  };

  // Navigates directly into Codex Comparative Matrix for a given herb
  const handleNavigateToCompare = (herbName: string) => {
    const target: CodexNavigationTarget = {
      bookId: 'mulika',
      page: 3,
      returnTab: activeTab,
      initialViewMode: 'compare',
      initialCompareHerb: herbName
    };
    setCodexTarget(target);
    setActiveTab('codex');
    updateUrlHash('codex', target);
  };

  // Handles return navigation from Codex Reader back to previous view
  const handleReturnToSearch = () => {
    const returnTo = codexTarget?.returnTab || 'search';
    setActiveTab(returnTo);
    updateUrlHash(returnTo);
  };

  // Modals & User Actions
  const handleOpenSubmitModal = (ailmentId?: string, ailmentName?: string, herb?: string) => {
    setModalDefaultAilmentId(ailmentId);
    setModalDefaultAilmentName(ailmentName);
    setModalDefaultHerb(herb);
    setIsSubmitModalOpen(true);
  };

  const handleUserRemedyCreated = (newRemedy: UserSubmittedRemedy) => {
    setUserRemedies(prev => [newRemedy, ...prev]);
  };

  const handleVoteUserRemedy = async (remedyId: string) => {
    try {
      const result = await request<{ upvotes: number }>(`/api/user-remedies/${remedyId}/vote`, { method: 'POST' });
      setUserRemedies(prev => prev.map(r => r.id === remedyId ? { ...r, upvotes: result.upvotes } : r));
    } catch { setActionError('Your vote could not be saved. Please try again.'); }
  };

  const handleAddNote = async (newNote: { author: string; herb: string; ailment: string; message: string; book_reference?: string }) => {
    const result = await request<{ note: ReaderNote }>('/api/community', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(newNote) });
    setNotes(prev => [result.note, ...prev]);
  };
  const handleVoteNote = async (noteId: string) => {
    try {
      const result = await request<{ upvotes: number }>(`/api/community/${noteId}/vote`, { method: 'POST' });
      setNotes(prev => prev.map(n => n.id === noteId ? { ...n, upvotes: result.upvotes } : n));
    } catch { setActionError('Your vote could not be saved. Please try again.'); }
  };
  const selectedQuery = searchResult ? (submittedTopic && searchTerms(submittedQuery).join(' ') !== submittedTopic ? `${submittedQuery} — ${submittedTopic}` : submittedQuery) : query;
  const openJourney = (journey: Journey, entity: DiscoveryEntity, ingredient?: string) => {
    setJourneyContext({entity, query: activeTab === 'search' ? selectedQuery : entity.label, demographics: {...submittedContext}, returnTab: activeTab, ingredient});
    handleTabChange(journey);
  };
  const currentJourneyContext: JourneyContext = journeyContext || {entity:{kind:'query',id:selectedQuery,label:selectedQuery || 'Start with your question',recordIds:(searchResult?.manuscript_matches || searchResult?.topManuscriptMatches || []).map(entry=>entry.id)},query:selectedQuery,demographics:submittedContext,returnTab:'search'};
  const demoEntry = DemoLab ? entries.find(entry=>entry.id===demoRecord) : undefined;
  const herbOptions = herbs.map(h => h.name);
  return (
    <ExperienceContext.Provider value={{open:openJourney}}><div className="min-h-screen bg-[var(--canvas)] text-[var(--ink)] flex flex-col font-sans selection:bg-[#D4AF37] selection:text-[#0B130E]">
      <Navbar
        activeTab={activeTab === 'codex' && codexTarget?.initialViewMode === 'compare' ? 'compare' : activeTab}
        setActiveTab={handleTabChange}
        totalEntriesCount={entries.length}
        onOpenArchitectureModal={() => setIsArchitectureModalOpen(true)}
        onOpenSubmitModal={() => handleOpenSubmitModal()}
        savedCount={savedRemedies.length}
        onOpenSavedRemedies={() => setIsSavedDrawerOpen(true)}
        onOpenConverter={() => setIsDosageConverterOpen(true)}
      />

      {staging && <aside className="demo-banner staging-notice" aria-label="Staging preview">
        <strong>MULIKA 2.0 — STAGING PREVIEW</strong>
        <p>Sample stock and bookings. No payments or fulfillment. Use fictional health details only.</p>
        <nav className="button-row" aria-label="Staging journeys">
          <a href="#demo">Demo marketplace and basket</a><a href="#demo?area=consult">Demo consultations</a>
          {internalTools && <><a href="#professional">Professional Console</a><a href="#ops">Operations Console</a></>}
        </nav>
      </aside>}
      <Suspense fallback={<p role="status">Opening library…</p>}>
      <main id="main-content" tabIndex={-1} className="flex-1 pb-24 lg:pb-16">
        {!['home','search','make','buy','consult','recipes','demo','ops','professional'].includes(activeTab) && <BotanicalBanner page={activeTab === 'codex' && codexTarget?.initialViewMode === 'compare' ? 'compare' : activeTab} compact={activeTab === 'search' || activeTab === 'codex'}/>}
        {actionError && <div role="alert" className="error-state">{actionError}<button onClick={() => setActionError(null)}>Dismiss</button></div>}
        {activeTab === 'home' && <BotanicalHome navigate={handleTabChange} onSearch={handleSearch} herbs={herbs} onHerb={id => { setSelectedHerbId(id); handleTabChange('herbs'); }} onCustomize={() => { setSearchContext(context => ({...context, enabled:true})); handleTabChange('search'); }}/>}
        {activeTab === 'consult' && DemoLab && <div className="experience-page"><a className="primary-button" href="#demo?area=consult">Explore fictional practitioners</a></div>}
        {['make','buy','consult'].includes(activeTab) && <ExperiencePage saved={isRecipeSaved} save={handleSaveRecipe} onRelated={entry=>setJourneyContext({...currentJourneyContext,entity:{kind:"formulation",id:entry.id,label:entry.herb,recordIds:[entry.id]}})} demo={DemoLab ? id=>{setDemoRecord(id);handleTabChange("demo");}:undefined} key={activeTab+currentJourneyContext.entity.id} journey={activeTab as Journey} context={currentJourneyContext} entries={entries} herbs={herbs} back={() => handleTabChange(currentJourneyContext.returnTab)} source={entry => handleNavigateToSource(entry.source_id,entry.page,entry.id)} herb={id => {setIngredientReturn(true);setSelectedHerbId(id);handleTabChange('herbs');}} move={(journey,ingredient) => {setJourneyContext({...currentJourneyContext,ingredient});handleTabChange(journey);}}/>}
        {activeTab === 'herbs' && ingredientReturn && <div className="experience-page"><button onClick={() => {
          setIngredientReturn(false);
          handleTabChange('make');
        }}>Back to preparation</button></div>}
        {(activeTab === 'recipes' || journeyContext?.returnTab === 'recipes') && <div hidden={activeTab !== 'recipes'}><PreparationLibrary entries={entries} herbs={herbs} saved={isRecipeSaved} onSave={handleSaveRecipe} onOpen={entry =>
          openJourney('make', {kind:'formulation', id:entry.id, label:entry.herb, recordIds:[entry.id]})
        }/></div>}
        {activeTab === 'demo' && DemoLab && <Suspense fallback={<p role="status">Opening demo…</p>}><DemoLab onHerb={id=>{setSelectedHerbId(id);handleTabChange("herbs");}} recipe={demoEntry ? recipeRecord(demoEntry,herbs):undefined} onReturn={demoRecord ? ()=>handleTabChange("make"):undefined}/></Suspense>}
        {activeTab === 'professional' && ProfessionalConsole && <Suspense fallback={<p role="status">Opening workspace…</p>}><ProfessionalConsole/></Suspense>}
        {activeTab === 'ops' && Operations && <Suspense fallback={<p role="status">Opening console…</p>}><Operations entries={entries}/></Suspense>}
        {activeTab === 'index' && <CodexIndex navigate={handleTabChange} entriesCount={entries.length} herbsCount={herbs.length}/>}
        {activeTab === 'search' && (
          <div className="space-y-6">
            <SearchHero
              context={searchContext}
              setContext={setSearchContext}
              compact={!!searchResult || loading || !!searchError}
              query={query}
              setQuery={setQuery}
              onSearch={(q) => handleSearch(q)}
              loading={loading}
              bookFilter={bookFilter}
              setBookFilter={setBookFilter}
              categoryFilter={categoryFilter}
              setCategoryFilter={setCategoryFilter}
              recentSearches={recentSearches}
              onClearRecentSearches={handleClearRecentSearches}
              onOpenSavedRemedies={() => setIsSavedDrawerOpen(true)}
              savedCount={savedRemedies.length}
              onOpenConverter={() => setIsDosageConverterOpen(true)}
            />
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <p className="sr-only" role="status" aria-atomic="true">{loading ? 'Searching Mulika’s sources.' : searchResult ? searchResult.is_abstention ? 'Search complete. No sufficiently direct manuscript match.' : `Search complete. ${(searchResult.manuscript_matches || searchResult.topManuscriptMatches || []).length} source records for ${submittedQuery}.` : ''}</p>
              {searchError && <div className="error-state" role="alert"><h2>We couldn’t reach the Mulika library.</h2><p>No answer has been generated. {searchError}</p><button className="primary-button" onClick={() => handleSearch(query)}>Retry search</button></div>}
              {!searchResult && !loading && !searchError && <DiscoveryPaths navigate={handleTabChange} search={handleSearch} savedCount={savedRemedies.length} openSaved={() => setIsSavedDrawerOpen(true)}/>}
              {searchTurns.length>1 && <nav className="conversation-history" aria-label="Questions in this session"><span>Your questions</span>{searchTurns.map((turn,index)=><button key={index} aria-current={turn.question===submittedQuery && turn.topic===submittedTopic ? 'step' : undefined} onClick={()=>{searchController.current?.abort();setLoading(false);setSearchError(null);setJourneyContext(null);setQuery(turn.question);setSubmittedQuery(turn.question);setSubmittedTopic(turn.topic);setSearchResult(turn.result);setSubmittedContext(turn.context);setSearchContext(turn.context);setBookFilter(turn.book);setCategoryFilter(turn.category);}}>{turn.question}</button>)}</nav>}
              {searchResult && <SearchContextSummary value={submittedContext}/>}
              <SearchResultsView
                context={submittedContext}
                key={submittedQuery}
                onOpenHerb={id=>{setSelectedHerbId(id);handleTabChange("herbs");}}
                query={submittedQuery}
                topic={submittedTopic}
                onFollowup={question=>void handleSearch(question,true)}
                herbs={herbs}
                entries={entries}
                searchResult={searchResult}
                loading={loading}
                onSelectHerb={(herbName) => {
                  setQuery(herbName);
                  handleSearch(herbName);
                }}
                onSearch={(q) => {
                  setQuery(q);
                  handleSearch(q);
                }}
                onOpenSubmitModal={(condition) => {
                  handleOpenSubmitModal(undefined, condition, undefined);
                }}
                onVoteUserRemedy={undefined}
                onNavigateToSource={handleNavigateToSource}
                onNavigateToCompare={handleNavigateToCompare}
                onSaveRecipe={handleSaveRecipe}
                isRecipeSaved={isRecipeSaved}
                onOpenConverter={() => setIsDosageConverterOpen(true)}
              />
            </div>
          </div>
        )}

        {activeTab === 'codex' && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <Suspense fallback={<p role="status" className="loading-state">Opening the manuscript reader…</p>}><ManuscriptReader
              key={codexTarget?.initialViewMode === 'compare' ? 'comparison' : 'reader'}
              entries={entries}
              onSelectHerb={(herbName) => {
                setQuery(herbName);
                handleSearch(herbName);
              }}
              targetBookId={codexTarget?.bookId}
              targetPage={codexTarget?.page}
              targetEntryId={codexTarget?.entryId}
              initialViewMode={codexTarget?.initialViewMode === 'compare' ? 'compare' : undefined}
              initialCompareHerb={codexTarget?.initialCompareHerb}
              returnTab={codexTarget?.returnTab}
              onReturnToSearch={handleReturnToSearch}
              onNavigatePage={(bookId, page, entryId) => {
                const updated: CodexNavigationTarget = {
                  bookId,
                  page,
                  entryId,
                  returnTab: codexTarget?.returnTab || 'search'
                };
                setCodexTarget(updated);
                updateUrlHash('codex', updated);
              }}
            /></Suspense>
          </div>
        )}

        {['herbs','az','taxonomy'].includes(activeTab) && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <HerbEncyclopedia
              key={activeTab}
              catalogueMode={activeTab === 'az' || activeTab === 'taxonomy' ? activeTab : undefined}
              onBrowseMode={handleTabChange}
              initialHerbId={selectedHerbId}
              onNavigateToSource={handleNavigateToSource}
              onNavigateToCompare={handleNavigateToCompare}
              herbs={herbs}
              entries={entries}
              userRemedies={userRemedies}
              onSelectHerbForSearch={(herbQuery) => {
                setQuery(herbQuery);
                handleSearch(herbQuery);
              }}
              onSelectAilment={(ailmentId) => {
                  setSelectedAilmentId(ailmentId);
                setActiveTab('ailments');
                updateUrlHash('ailments');
              }}
              onVoteUserRemedy={undefined}
            />
          </div>
        )}

        {activeTab === 'ailments' && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <AilmentDirectory
              initialAilmentId={selectedAilmentId}
              ailments={ailments}
              herbs={herbs}
              manuscriptEntries={entries}
              userRemedies={userRemedies}
              onSelectHerb={(herbId) => {
                setSelectedHerbId(herbId);
                setActiveTab('herbs');
                updateUrlHash('herbs');
              }}
              onOpenSubmitModal={handleOpenSubmitModal}
              onVoteUserRemedy={undefined}
              onNavigateToCodex={handleNavigateToSource}
              onSaveRecipe={handleSaveRecipe}
              isRecipeSaved={isRecipeSaved}
            />
          </div>
        )}

        {activeTab === 'glossary' && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <GlossaryAndTools
              terms={glossaryTerms}
              measurements={measurements}
              antidotes={antidotes}
              shodhanam={shodhanam}
            />
          </div>
        )}

        {activeTab === 'community' && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <CommunityForum
              notes={notes}
              userRemedies={userRemedies}
              onAddNote={handleAddNote}
              onVoteNote={handleVoteNote}
              onVoteUserRemedy={undefined}
              onOpenSubmitRemedyModal={() => handleOpenSubmitModal()}
              herbOptions={herbOptions}
            />
          </div>
        )}

        {activeTab === 'sources' && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <SourcesSection
              onOpenArchitectureModal={() => setIsArchitectureModalOpen(true)}
              onNavigateToCodex={() => {
                setActiveTab('codex');
                updateUrlHash('codex');
              }}
              onNavigateToSource={handleNavigateToSource}
            />
          </div>
        )}
      </main>
      </Suspense>

      {/* Saved Remedies Drawer */}
      <SavedRemediesDrawer
        isOpen={isSavedDrawerOpen}
        onClose={() => setIsSavedDrawerOpen(false)}
        savedRemedies={savedRemedies}
        onRemoveRemedy={handleDeleteSavedRemedy}
        onClearAll={handleClearAllSaved}
        onConsultRemedy={(q) => {
          setQuery(q);
          handleSearch(q);
          setIsSavedDrawerOpen(false);
        }}
        onOpenFolio={handleNavigateToSource}
      />

      {/* Classical Measurement Unit Converter Modal */}
      <DosageConverterModal
        isOpen={isDosageConverterOpen}
        onClose={() => setIsDosageConverterOpen(false)}
      />

      {/* Submit Remedy Modal */}
      <SubmitRemedyModal
        isOpen={isSubmitModalOpen}
        onClose={() => setIsSubmitModalOpen(false)}
        defaultAilmentId={modalDefaultAilmentId}
        defaultAilmentName={modalDefaultAilmentName}
        defaultHerb={modalDefaultHerb}
        onSuccess={handleUserRemedyCreated}
      />

      {/* Technical Architecture & API Diagnostics Modal */}
      <SystemArchitectureModal
        isOpen={isArchitectureModalOpen}
        onClose={() => setIsArchitectureModalOpen(false)}
      />
    </div></ExperienceContext.Provider>
  );
}

export default App;
