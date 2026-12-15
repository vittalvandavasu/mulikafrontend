import {useState} from 'react';
import {addRecommendation,changeAppointment,draftAuthorization,openSlots,removeSlot,services,setSlot,useProfessional} from './professionalStore';
import {slotLabel} from './ProfessionalDemo';

export default function ProfessionalConsole(){
  const data=useProfessional();
  const [service,setService]=useState(services[0].id);
  const [message,setMessage]=useState('');
  return <section className="experience-page demo-lab">
    <p className="demo-banner">Professional Console · development only</p>
    <header><h1>Practitioner workspace</h1><p>Fictional schedules and appointments</p></header>
    <nav className="button-row" aria-label="Knowledge tools"><a href="#herbs">Herbs and research</a><a href="#sources">Manuscripts and evidence</a><a href="#recipes">Preparations</a></nav>
    <div className="demo-shop">
      <section className="demo-card demo-card-body">
        <h2>Manage availability</h2>
        <label className="demo-field">Service<select value={service} onChange={e=>setService(e.target.value)}>{services.map(item=>
          <option key={item.id} value={item.id}>{data.profiles.find(person=>person.id===item.practitionerId)?.name} · {item.format}</option>)}</select></label>
        <form onSubmit={event=>{
          event.preventDefault();
          const form=new FormData(event.currentTarget);
          const startsAt=new Date(String(form.get('time'))+':00+05:30');
          const success=Number.isFinite(startsAt.getTime()) && setSlot({id:crypto.randomUUID(),serviceId:service,startsAt:startsAt.toISOString()});
          setMessage(success?'Sample slot added.':'Choose a future time without an overlapping slot.');
        }}><label className="demo-field">New slot (India time)<input required type="datetime-local" name="time"/></label>
          <button className="primary-button">Add sample slot</button>
        </form>
        {openSlots(service).map(slot=><div className="demo-basket-line" key={slot.id}><span>{slotLabel(slot.startsAt)}</span><button onClick={()=>removeSlot(slot.id)}>Remove available slot</button></div>)}
        <p role="status">{message}</p>
      </section>
      <section className="demo-card demo-card-body">
        <h2>Appointments</h2>
        <p>{data.appointments.filter(item=>item.status==='confirmed').length} upcoming sample appointments</p>
        {data.appointments.filter(item=>item.serviceId===service).map(item=><article className="demo-basket-line" key={item.id}>
          <h3>{item.status}</h3><p>{slotLabel(data.slots.find(slot=>slot.id===item.slotId)!.startsAt)}</p>
          <p>{item.consent?item.sampleTopic:'No context shared'}</p>
          {item.status==='confirmed' && <div className="button-row">
            <button onClick={()=>changeAppointment(item.id,'completed')}>Complete sample visit</button>
            <button onClick={()=>changeAppointment(item.id,'cancelled')}>Cancel sample visit</button>
          </div>}
          {item.status==='completed' && <div className="button-row">
            <button onClick={()=>addRecommendation(item.id,'education','herb-library')}>Share herb library</button>
            <button onClick={()=>addRecommendation(item.id,'follow-up','professional-directory')}>Suggest follow-up</button>
            <button onClick={()=>addRecommendation(item.id,'eligible-product','ginger')}>Share demo catalog item</button>
            <button onClick={()=>draftAuthorization(item.id)}>Draft formulation authorization</button>
          </div>}
          {data.recommendations.filter(value=>value.appointmentId===item.id).map(value=><p key={value.id}>Shared: {value.kind} · {value.referenceId}</p>)}
          {data.authorizations.filter(value=>value.recipientId===item.id).map(value=><p key={value.id}>Draft {value.formulationId} · partner approval pending · expires {slotLabel(value.expiresAt)}</p>)}
        </article>)}
        {!data.appointments.some(item=>item.serviceId===service) && <p>No appointments for this service.</p>}
      </section>
    </div>
  </section>;
}
