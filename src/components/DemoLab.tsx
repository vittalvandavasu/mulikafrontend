import {useEffect,useRef,useState} from 'react';
import type {Recipe} from '../lib/knowledge';
import {Marketplace} from '../dev/Marketplace';

const slots = ['10:30 am','2:00 pm','4:30 pm'];

export default function DemoLab({recipe,onReturn,onHerb}:{recipe?:Recipe;onReturn?:()=>void;onHerb:(id:string)=>void}) {
  const [area,setArea] = useState<'shop'|'consult'>('shop');
  const [format,setFormat] = useState('Video');
  const [slot,setSlot] = useState('');
  const [context,setContext] = useState('');
  const [booking,setBooking] = useState(false);
  const reviewHeading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    reviewHeading.current?.focus();
  }, [booking]);

  return <section className="experience-page demo-lab">
    <p className="demo-banner">Development sandbox <span>Sample data · no transactions</span></p>
    {onReturn && <button className="experience-back" onClick={onReturn}>Back to preparation</button>}
    <nav className="demo-switcher" aria-label="Sandbox journeys">
      <button aria-pressed={area==='shop'} onClick={()=>setArea('shop')}>Shop</button>
      <button aria-pressed={area==='consult'} onClick={()=>setArea('consult')}>Consultation</button>
    </nav>
    {area==='shop' ? <Marketplace recipe={recipe} onHerb={onHerb}/> : <>
      <header><h1>Plan a demo consultation</h1><p>Choose a format and sample time, then review your selection.</p></header>
      <div className="demo-shop">
        <article className="demo-card demo-card-body demo-practitioner">
          <span className="demo-category">Sample profile</span><h2>Ayurvedic physician</h2>
          <p>Credentials and registration will appear here after provider verification.</p>
          <p>Formats in this demo: video and clinic.</p>
        </article>
        <form className="demo-card demo-card-body" onSubmit={e=>{e.preventDefault();setBooking(true);}}>
          <label className="demo-field">Consultation format<select value={format} onChange={e=>{setFormat(e.target.value);setSlot('');setBooking(false);}}><option>Video</option><option>Clinic</option></select></label>
          <fieldset className="demo-slots"><legend>Sample times</legend>{slots.map(time=><label key={time}>
            <input type="radio" name="sample-slot" checked={slot===time} onChange={()=>{setSlot(time);setBooking(false);}}/>{time}
          </label>)}</fieldset>
          <details><summary>Optional discussion topic</summary><label className="demo-field">Topic<select value={context} onChange={e=>{setContext(e.target.value);setBooking(false);}}><option value="">Choose a sample topic</option><option>Discuss a preparation</option><option>Ask about an ingredient</option></select></label><p>Use sample context only. This selection stays in this page.</p></details>
          <button className="primary-button" disabled={!slot}>Review demo appointment</button>
          {booking && <section className="demo-review" aria-label="Appointment review"><h3 ref={reviewHeading} tabIndex={-1}>Demo booking review</h3><p>{format} · {slot}{context && ' · '+context}</p><p>No appointment has been made.</p></section>}
        </form>
      </div>
    </>}
  </section>;
}
