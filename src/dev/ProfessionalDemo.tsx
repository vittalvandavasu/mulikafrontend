import {addRecommendedPack} from './professionalCommerce';
import {useLocalCommerce} from './localCommerce';
import {useEffect,useState} from 'react';
import type {SlotHold} from '../lib/professional';
import {changeAppointment,confirmDemo,holdSlot,openSlots,releaseHold,rescheduleDemo,services,useProfessional} from './professionalStore';

export const slotLabel=(time:string)=>new Intl.DateTimeFormat('en-IN',{dateStyle:'medium',timeStyle:'short',timeZone:'Asia/Kolkata'}).format(new Date(time))+' IST';

export function ProfessionalDemo(){
  const data=useProfessional();
  const {products}=useLocalCommerce();
  const [view,setView]=useState<'directory'|'appointments'>('directory');
  const [filter,setFilter]=useState('');
  const [serviceId,setService]=useState('');
  const [slotId,setSlot]=useState('');
  const [hold,setHold]=useState<SlotHold>();
  const [topic,setTopic]=useState('');
  const [consent,setConsent]=useState(false);
  const [message,setMessage]=useState('');
  const [availableOnly,setAvailableOnly]=useState(false);
  const [reviewFilter,setReviewFilter]=useState('');
  const [feeLimit,setFeeLimit]=useState('');
  const [format,setFormat]=useState('');
  const service=services.find(item=>item.id===serviceId);
  const profile=data.profiles.find(item=>item.id===service?.practitionerId);
  const slot=data.slots.find(item=>item.id===slotId);
  useEffect(()=>{
    if(!hold)return;
    const timer=setTimeout(()=>{setHold(undefined);setSlot('');setMessage('Sample hold expired. Choose a new time.');},Math.max(0,hold.expiresAt-Date.now()));
    return ()=>{clearTimeout(timer);releaseHold(hold.id);};
  },[hold]);
  function reset(){
    setHold(undefined);setSlot('');setTopic('');setConsent(false);setMessage('');
  }
  function confirm(){
    if(!hold)return;
    const result=confirmDemo(hold.id,hold.id,topic,consent?{purpose:'share-synthetic-context',grantedAt:new Date().toISOString()}:undefined);
    if(!result){setMessage('The sample appointment could not be confirmed.');return;}
    reset();setView('appointments');setMessage('Demo appointment confirmed by the local simulator. No real appointment was booked.');
  }
  return <>
    <header><h1>Mulika Professional</h1><p>Fictional practitioner profiles and sample appointments</p></header>
    <nav className="demo-switcher" aria-label="Professional demo">
      <button aria-pressed={view==='directory'} onClick={()=>{reset();setView('directory');}}>Find a practitioner</button>
      <button aria-pressed={view==='appointments'} onClick={()=>{reset();setView('appointments');}}>My consultations</button>
    </nav>
    {message && <p role="status">{message}</p>}
    {view==='appointments' ? <div className="demo-card demo-card-body">
      <h2>My demo consultations</h2>
      {!data.appointments.length && <p>No sample appointments yet.</p>}
      {data.appointments.map(item=>{
        const bookedService=services.find(value=>value.id===item.serviceId);
        const person=data.profiles.find(value=>value.id===bookedService?.practitionerId);
        const time=data.slots.find(value=>value.id===item.slotId);
        return <article className="demo-basket-line" key={item.id}>
          <h3>{person?.name}</h3><p>{bookedService?.format} · {time && slotLabel(time.startsAt)} · {item.status}</p>
          {item.status==='confirmed' && <><p>Review your questions before the appointment. A waiting room requires an approved communication provider.</p>
            <label className="demo-field">Reschedule demo appointment<select value="" onChange={e=>{
              if(e.target.value)setMessage(rescheduleDemo(item.id,e.target.value)?'Sample appointment moved.':'That time is no longer available.');
            }}><option value="">Choose a different sample time</option>{openSlots(item.serviceId).map(option=><option key={option.id} value={option.id}>{slotLabel(option.startsAt)}</option>)}</select></label>
            <button onClick={()=>changeAppointment(item.id,'cancelled')}>Cancel demo appointment</button></>}
          {data.recommendations.filter(value=>value.appointmentId===item.id).map(value=><div className="demo-review" key={value.id}>
            <p>Sample recommendation · {person?.name}</p><p>{value.limitations}</p>
            {value.kind==='education' && <a href="#herbs">Explore the herb library</a>}
            {value.kind==='follow-up' && <button onClick={()=>setView('directory')}>Explore follow-up times</button>}
            {value.kind==='eligible-product' && <><p>Optional sample product: {products.find(product=>product.id===value.referenceId)?.name || 'Unavailable'}</p>
              {products.find(product=>product.id===value.referenceId)?.variants.map(pack=><button key={pack.skuId} onClick={()=>
                setMessage(addRecommendedPack(item.id,value.id,pack.skuId)?'Added to demo basket.':'This sample pack is unavailable or restricted.')
              }>Add recommended {pack.packLabel} pack</button>)}
            </>}
          </div>)}
          {data.authorizations.filter(value=>value.recipientId===item.id).map(value=><details key={value.id}>
            <summary>Review sample preparation request</summary>
            <p>Formulation: {value.formulationId} · Authorization: {value.status}</p>
            <p>Expiry: {slotLabel(value.expiresAt)} · Approved partner: pending</p>
            <p>Quote and fulfillment unavailable while authorization and partner approval are pending.</p>
          </details>)}
        </article>;
      })}
    </div> : <div className="demo-shop">
      <div>
        <label className="demo-field">Search by name, location, language or practice area
          <input type="search" value={filter} onChange={e=>setFilter(e.target.value)}/>
        </label>
        <label className="demo-field">Format<select value={format} onChange={e=>setFormat(e.target.value)}><option value="">All formats</option><option>video</option><option>audio</option><option>clinic</option></select></label>
        <label className="demo-field">Sample credential review<select value={reviewFilter} onChange={e=>setReviewFilter(e.target.value)}><option value="">All statuses</option><option>submitted</option><option>pending</option><option>approved</option><option>rejected</option></select></label>
        <label className="demo-field">Maximum sample fee (INR)<input type="number" min={0} value={feeLimit} onChange={e=>setFeeLimit(e.target.value)}/></label>
        <label><input type="checkbox" checked={availableOnly} onChange={e=>setAvailableOnly(e.target.checked)}/> Sample availability only</label>
        <div className="demo-catalogue">{data.profiles.filter(person=>[person.name,person.location,...person.languages,...person.practiceAreas].join(' ').toLowerCase().includes(filter.trim().toLowerCase()) &&
          (!reviewFilter||person.verification.status===reviewFilter) &&
          services.some(item=>item.practitionerId===person.id&&(!format||item.format===format)&&(!feeLimit||(item.feeMinor??Infinity)<=Number(feeLimit)*100)&&(!availableOnly||openSlots(item.id).length))).map(person=>
          <article className="demo-card demo-card-body" key={person.id}>
            <h2>{person.name}</h2><p>{person.location} · {person.languages.join(', ')}</p><p>{person.overview}</p>
            <p>Demo credential review: {person.verification.status}. Registration is unverified.</p>
            <details><summary>Credentials and practice areas</summary>
              {person.credentials.map(item=><p key={item.id}>{item.qualification} · Issuer and registration not supplied</p>)}
              <p>{person.practiceAreas.join(', ')}</p>
            </details>
            {services.filter(item=>item.practitionerId===person.id&&(!format||item.format===format)&&(!feeLimit||(item.feeMinor??Infinity)<=Number(feeLimit)*100)&&(!availableOnly||openSlots(item.id).length)).map(item=>
              <button className="more-records" key={item.id} aria-pressed={item.id===serviceId} onClick={()=>{reset();setService(item.id);}}>
                {item.format} · {item.durationMinutes} min · ₹{(item.feeMinor||0)/100} demo
              </button>)}
          </article>)}</div>
      </div>
      <section className="demo-card demo-card-body" aria-label="Appointment selection">
        <h2>{profile ? 'Choose a sample time':'Select a consultation format'}</h2>
        {profile && <p>{profile.name} · {service?.format}</p>}
        {service && !hold && <>
          {openSlots(service.id).length===0 && <p>No sample slots available for this service.</p>}
          <fieldset className="demo-slots"><legend>Sample times</legend>{openSlots(service.id).map(item=><label key={item.id}>
            <input type="radio" name="professional-slot" checked={slotId===item.id} onChange={()=>setSlot(item.id)}/>{slotLabel(item.startsAt)}
          </label>)}</fieldset>
          <button className="primary-button" disabled={!slotId} onClick={()=>{
            const next=holdSlot(slotId);
            if(next)setHold(next);else setMessage('This time is no longer available.');
          }}>Hold sample slot</button>
        </>}
        {hold && <><p role="status">Held for 3 minutes · {slot && slotLabel(slot.startsAt)}</p>
          <label className="demo-field">Optional sample topic<select value={topic} onChange={e=>{setTopic(e.target.value);setConsent(false);}}>
            <option value="">None</option><option>Explore an herb profile</option><option>Discuss a historical record</option>
          </select></label>
          {topic && <label><input type="checkbox" checked={consent} onChange={e=>setConsent(e.target.checked)}/> Share this synthetic topic with the demo workspace</label>}
          <section className="demo-review"><h3>Review demo booking</h3><p>{profile?.name} · {service?.format} · {slot && slotLabel(slot.startsAt)}</p>
            <p>{topic || 'No context shared'} · ₹{(service?.feeMinor||0)/100} sample fee</p>
            <button className="primary-button" disabled={!!topic&&!consent} onClick={confirm}>Confirm demo appointment</button>
            <button onClick={reset}>Release hold</button>
          </section>
        </>}
      </section>
    </div>}
  </>;
}
