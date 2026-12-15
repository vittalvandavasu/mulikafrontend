import { searchBundledCorpus } from './src/services/api.ts';
import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { MANUSCRIPT_ENTRIES } from './src/data/manuscripts.ts';
import { HERB_MONOGRAPHS } from './src/data/herbs.ts';
import { AILMENT_DIRECTORIES } from './src/data/ailments.ts';
import { GLOSSARY_TERMS, MEASUREMENT_UNITS, ANTIDOTE_ENTRIES, SHODHANAM_ENTRIES } from './src/data/glossary.ts';
import { INITIAL_USER_REMEDIES } from './src/data/userRemedies.ts';
import { 
  ReaderNote, 
  UserSubmittedRemedy, 
  ThreeStateStatus, 
  SourceReferenceDetail,
  EvidenceLevel, 
  SourceVerificationStatus, 
  BotanicalConfidence 
} from './src/types.ts';
import { adaptToProvenanceRecord } from './src/lib/provenanceAdapter.ts';

// In-memory store for user submitted remedies
let userRemediesStore: UserSubmittedRemedy[] = [...INITIAL_USER_REMEDIES];

// Shared reader notes in-memory store initialized with seed notes
let readerNotesStore: ReaderNote[] = [
  {
    id: 'note-1',
    author: 'Vaidya K. Sastry',
    herb: 'Kanda (Elephant Foot Yam)',
    ailment: 'Piles (Moola Vyadhi)',
    message: 'The advice from Page 32 on cooking Kanda in buttermilk and sesame oil is extremely potent. In traditional practice, we insist on boiling with tamarind water first to prevent the throat-itch from oxalate crystals. Patients report quick relief from painful defecation.',
    timestamp: Date.now() - 86400000 * 3,
    tags: ['Clinical Experience', 'Preparation Tip'],
    upvotes: 14,
    book_reference: 'Ayurveda Mulika Prayogavali, Pg 32'
  },
  {
    id: 'note-2',
    author: 'Dr. Ananya Reddy',
    herb: 'Jatamansi',
    ailment: 'Headache & Stress',
    message: 'We frequently use Jatamansi paste for patients with tension-type headaches and sleeplessness from Vaidya Rahasya Chitkalu (Page 29). The aroma itself exerts a fast calming central effect due to sesquiterpenoids.',
    timestamp: Date.now() - 86400000 * 2,
    tags: ['Aromatherapy', 'Migraine'],
    upvotes: 9,
    book_reference: 'Vaidya Rahasya Chitkalu, Pg 29'
  },
  {
    id: 'note-3',
    author: 'Ramesh K.',
    herb: 'Ginger (Allam / Shunthi)',
    ailment: 'Cold & Cough',
    message: 'My grandmother has used the exact recipe from Mulika page 9 (fresh ginger juice with honey twice daily) for generations whenever winter congestion strikes. Works much faster than standard lozenges.',
    timestamp: Date.now() - 86400000 * 1,
    tags: ['Household Tradition', 'Winter Care'],
    upvotes: 11,
    book_reference: 'Ayurveda Mulika Prayogavali, Pg 9'
  }
];

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;

  app.use(express.json());

  // API Route: Health check
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', time: new Date().toISOString(), entries_count: MANUSCRIPT_ENTRIES.length });
  });

  // API Route: Get all entries (Decorated with canonical Phase 1 provenance)
  app.get('/api/entries', (req, res) => {
    const { category, book, herb } = req.query;
    let results = MANUSCRIPT_ENTRIES.map(adaptToProvenanceRecord);
    if (category && typeof category === 'string') {
      results = results.filter(e => e.category.toLowerCase() === category.toLowerCase());
    }
    if (book && typeof book === 'string') {
      results = results.filter(e => e.source_id === book || e.source_short.toLowerCase().includes(book.toLowerCase()));
    }
    if (herb && typeof herb === 'string') {
      results = results.filter(e => e.herb.toLowerCase().includes(herb.toLowerCase()));
    }
    res.json(results);
  });

  // API Route: Get herbs monographs
  app.get('/api/herbs', (req, res) => {
    res.json(HERB_MONOGRAPHS);
  });

  // API Route: Get ailments directory
  app.get('/api/ailments', (req, res) => {
    res.json(AILMENT_DIRECTORIES);
  });

  // API Route: Get glossary and reference tables
  app.get('/api/glossary', (req, res) => {
    res.json({
      terms: GLOSSARY_TERMS,
      measurements: MEASUREMENT_UNITS,
      antidotes: ANTIDOTE_ENTRIES,
      shodhanam: SHODHANAM_ENTRIES
    });
  });

  // API Route: User Submitted Remedies (GET)
  app.get('/api/user-remedies', (req, res) => {
    const { ailment, herb } = req.query;
    let list = [...userRemediesStore];
    if (ailment && typeof ailment === 'string' && ailment !== 'ALL') {
      list = list.filter(r => r.ailment_id === ailment || r.ailment_name.toLowerCase().includes(ailment.toLowerCase()));
    }
    if (herb && typeof herb === 'string' && herb !== 'ALL') {
      list = list.filter(r => r.herb_names.some(h => h.toLowerCase().includes(herb.toLowerCase())));
    }
    res.json(list.sort((a, b) => b.upvotes - a.upvotes || Number(b.timestamp) - Number(a.timestamp)));
  });

  // API Route: User Submitted Remedies (POST)


  // API Route: User Remedy Upvote (POST)


  // API Route: Community Notes (GET)
  app.get('/api/community', (req, res) => {
    const { herb, ailment } = req.query;
    let list = [...readerNotesStore];
    if (herb && typeof herb === 'string' && herb !== 'ALL') {
      list = list.filter(n => n.herb.toLowerCase().includes(herb.toLowerCase()));
    }
    if (ailment && typeof ailment === 'string') {
      list = list.filter(n => n.ailment.toLowerCase().includes(ailment.toLowerCase()));
    }
    res.json(list.sort((a, b) => Number(b.timestamp) - Number(a.timestamp)));
  });

  // API Route: Community Notes (POST)


  // API Route: Community Note Upvote (POST)


  // --- 7-STAGE DETERMINISTIC SEARCH & CITATION-GROUNDED SYNTHESIS PIPELINE ---
  app.post(['/api/user-remedies','/api/user-remedies/:id/vote','/api/community','/api/community/:id/vote'], (_req,res) => {
    res.status(403).json({error:'Community writes are unavailable until account and moderation services are active.'});
  });

  app.post('/api/search', (req,res)=>{
    const {query,bookFilter,categoryFilter}=req.body || {};
    if(typeof query!=='string' || !query.trim() || query.length>1000) {
      return res.status(400).json({error:'Enter a question of 1–1000 characters.'});
    }
    return res.json(searchBundledCorpus(query.trim(), typeof bookFilter==='string'?bookFilter:'ALL',
      typeof categoryFilter==='string'?categoryFilter:'ALL'));
  });

  // Vite middleware for development vs static serve for production
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Mulika Ayurvedic Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch(err => {
  console.error('Failed to start server:', err);
});
