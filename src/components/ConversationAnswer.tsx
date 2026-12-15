import React, { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { AyurvedicEntry, SearchResult, ThreeStateStatus } from '../types';
import { englishHerbName } from '../lib/herbNames';

export function ConversationAnswer({query,result,onSource,onSearch,onExplore}:{query:string;result:SearchResult;onSource?:(book:string,page:number,id?:string)=>void;onSearch?:(question:string)=>void;onExplore?:()=>void}) {
  const [followup,setFollowup] = useState('');
  const supported = result.status !== ThreeStateStatus.UNKNOWN && !!result.status && !result.is_abstention;
  const entries = supported ? result.manuscript_matches || result.topManuscriptMatches || [] : [];
  const safetyQuestion = /\b(safe|safety|risk|risks|side effects)\b/i.test(query);
  const ingredientQuestion = /\b(ingredient|ingredients|prepare|preparation|make)\b/i.test(query);
  const describe = (entry:AyurvedicEntry) => ingredientQuestion ? (entry.ingredients_structured?.length ? `Recorded ingredients: ${entry.ingredients_structured.join(', ')}.` : 'This record does not list structured ingredients. Open its source to see the original wording.') : safetyQuestion ? 'Contemporary safety review is pending. Reviewed guidance on interactions, pregnancy, children and existing conditions is unavailable.' : `The source records ${entry.preparation_type || 'a traditional preparation'} in connection with ${entry.ailment}.`;
  return <section className="conversation-answer" aria-label="Mulika answer">
    <h2>{supported && entries.length ? safetyQuestion ? 'Let’s separate the record from personal safety.' : ingredientQuestion ? 'Recorded ingredients' : 'From the manuscripts' : 'Let’s look a little wider.'}</h2>
    <p>{supported && entries.length ? `Here’s the closest source match. It describes historical practice.` : 'We couldn’t verify a manuscript match. Try a different herb or search the published literature below.'}</p>
    {entries.length>0 && <ol>{entries.slice(0,1).map(entry=><li key={entry.id}><strong>{englishHerbName(entry)}</strong><p>{describe(entry)}</p><button onClick={()=>onSource?.(entry.source_id,entry.page,entry.id)}>{entry.source_short} · p. {entry.page}<ArrowRight size={14}/></button></li>)}</ol>}

    {entries.length > 0 && onExplore && <button className="answer-record-link" onClick={onExplore}>Explore {entries.length === 1 ? 'this preparation' : `all ${entries.length} preparations`} <ArrowRight size={15}/></button>}
    {onSearch && <><div className="followup-chips" aria-label="Suggested follow-up questions"><button onClick={()=>document.getElementById('research-topic')?.focus()}>Explore published research<ArrowRight size={14}/></button>{(entries.length ? ['What about safety?','Which ingredients are recorded?'] : []).map(question=><button key={question} onClick={()=>onSearch(question)}>{question}<ArrowRight size={14}/></button>)}</div><form className="followup-form" onSubmit={event=>{event.preventDefault();if(followup.trim()) onSearch(followup.trim());}}><label htmlFor="followup-question">Ask a follow-up</label><div><input id="followup-question" value={followup} onChange={event=>setFollowup(event.target.value)} placeholder="Ask about this topic, or name a different herb…" maxLength={500}/><button className="primary-button" disabled={!followup.trim()} aria-label="Send follow-up"><ArrowRight size={18}/></button></div></form></>}
  </section>;
}
