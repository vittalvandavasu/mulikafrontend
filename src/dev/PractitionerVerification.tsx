import {reviewCredential,useProfessional} from './professionalStore';
import type {VerificationStatus} from '../lib/professional';

export function PractitionerVerification(){
  const {profiles,audit}=useProfessional();
  return <section aria-label="Practitioner credential review">
    <p>Sample credential queue. Decisions are simulations and never grant public verification.</p>
    {profiles.map(person=><form className="ops-form" key={person.id} onSubmit={event=>{
      event.preventDefault();const status=new FormData(event.currentTarget).get('status') as VerificationStatus;
      reviewCredential(person.id,status);
    }}>
      <div><h3>{person.name}</h3>{person.credentials.map(item=><p key={item.id}>{item.qualification}</p>)}
        <p>Issuer, registration and verification source: not supplied</p><p>Demo decision: {person.verification.status}</p>
      </div>
      <label className="demo-field">Review decision<select name="status" defaultValue={person.verification.status}>
        <option>submitted</option><option>pending</option><option>approved</option><option>rejected</option>
      </select></label>
      <button className="primary-button">Record sample decision</button>
    </form>)}
    <h3>Review history</h3>
    <ul>{audit.map((item,index)=><li key={index}>{item.profileId} · {item.status} · {item.reviewerId} · {new Date(item.at).toLocaleString()}</li>)}</ul>
  </section>;
}
