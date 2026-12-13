import type {ReaderNote, UserSubmittedRemedy} from '../types';

export function CommunityForum({notes=[],userRemedies=[]}: {
  notes?: ReaderNote[]; userRemedies?: UserSubmittedRemedy[];
  [key:string]:unknown;
}) {
  return <section className="experience-page">
    <h1>Community archive</h1>
    <p>Read-only contributions. Content and author credentials are unverified. Posting and voting require accounts and moderation.</p>
    <ul>{notes.map(note=><li key={note.id}><strong>{note.herb}</strong><p>{note.ailment} · Community note, unverified</p></li>)}
      {userRemedies.map(item=><li key={item.id}><strong>{item.title || item.herb_common}</strong><p>{item.ailment} · Community record, unverified</p></li>)}</ul>
  </section>;
}
