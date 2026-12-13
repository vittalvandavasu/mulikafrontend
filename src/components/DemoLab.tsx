import type { Recipe, IngredientProductMapping, PreparedFormulation } from '../lib/knowledge';
import {useEffect, useRef, useState} from 'react';

const items = [
  {id:'ginger', name:'Ginger', category:'Ingredients', image:'/images/ginger-koehler.jpg', packs:[{size:'50 g', price:65},{size:'100 g',price:120}]},
  {id:'leaf', name:'Sample dried leaf', category:'Ingredients', image:'/images/garden-mobile.webp', packs:[{size:'25 g',price:55},{size:'50 g',price:100}]},
  {id:'infusion', name:'Sample prepared infusion', category:'Prepared items', image:'/images/infusion-mobile.webp', packs:[]},
];
const rupees = (value:number) => new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:0}).format(value);
const slots = ['10:30 am','2:00 pm','4:30 pm'];

const mappings: IngredientProductMapping[] = [
  {ingredientId:'mulika-p9-1:ingredient:0',productId:'ginger',skuIds:['ginger-0','ginger-1'],authorization:'demo-only'},
];
const preparedSample: PreparedFormulation = {
  productId:'infusion', classification:'practitioner-authorized', ingredients:[],
  availability:'unavailable', authorization:'required',
};
export default function DemoLab({recipe,onReturn}:{recipe?:Recipe;onReturn?:()=>void}) {
  const [area,setArea] = useState<'shop'|'consult'>('shop');
  const [category,setCategory] = useState('All');
  const [query,setQuery] = useState('');
  const [packByItem,setPackByItem] = useState<Record<string,number>>({});
  const [basket,setBasket] = useState<Record<string,number>>({});
  const [review,setReview] = useState(false);
  const [pin,setPin] = useState('');
  const [pinChecked,setPinChecked] = useState(false);
  const [format,setFormat] = useState('Video');
  const [slot,setSlot] = useState('');
  const [context,setContext] = useState('');
  const [booking,setBooking] = useState(false);
  const reviewHeading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    reviewHeading.current?.focus();
  }, [area, review, booking]);
  const lines = items.flatMap(item => item.packs.map((pack,index) => ({
    key:item.id+'-'+index, name:item.name, ...pack,
    quantity:basket[item.id+'-'+index] || 0,
  }))).filter(line=>line.quantity>0);
  const total = lines.reduce((sum,line)=>sum+line.quantity*line.price,0);

  function change(key:string,delta:number) {
    setBasket(current=>({...current,[key]:Math.max(0,(current[key]||0)+delta)}));
    setReview(false);
  }

  return <section className="experience-page demo-lab">
    <p className="demo-banner">Development sandbox <span>Sample data · no transactions</span></p>
    {onReturn && <button className="experience-back" onClick={onReturn}>Back to preparation</button>}
    <nav className="demo-switcher" aria-label="Sandbox journeys">
      <button aria-pressed={area==='shop'} onClick={()=>setArea('shop')}>Shop</button>
      <button aria-pressed={area==='consult'} onClick={()=>setArea('consult')}>Consultation</button>
    </nav>
    {area==='shop' ? <>
      <header><h1>Build a demo basket</h1><p>Explore sample ingredients and compare pack sizes.</p></header>
      <div className="demo-shop">
        <div>
          <label className="demo-field">Find an ingredient<input type="search" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Try ginger"/></label>
          <div className="demo-switcher" aria-label="Product categories">{['All','Ingredients','Prepared items'].map(name=>
            <button key={name} aria-pressed={category===name} onClick={()=>setCategory(name)}>{name}</button>)}</div>
          <div className="demo-catalogue">
            {items.filter(item=>(category==='All'||category===item.category)&&item.name.toLowerCase().includes(query.trim().toLowerCase())).map(item=>{
              const selected=packByItem[item.id]||0;
              const pack=item.packs[selected];
              return <article className="demo-card" key={item.id}>
                <img src={item.image} alt="" loading="lazy"/>
                <div className="demo-card-body">
                  <span className="demo-category">{item.category}</span><h2>{item.name}</h2>
                  <details><summary>Product details</summary><p>{pack ? 'Illustrative pack sizes and prices. This fixture has no supplier or live inventory.' : 'This example shows the restriction state for a prepared product. Eligibility and fulfillment require provider review.'}</p></details>
                  {pack ? <>
                    <label className="demo-field">Pack size<select value={selected} onChange={e=>setPackByItem({...packByItem,[item.id]:Number(e.target.value)})}>
                      {item.packs.map((option,index)=><option key={option.size} value={index}>{option.size} · {rupees(option.price)}</option>)}
                    </select></label>
                    <button className="primary-button" onClick={()=>change(item.id+'-'+selected,1)}>Add to demo basket</button>
                  </> : <dl className="prepared-sample">
                    <dt>Classification</dt><dd>Practitioner-authorized example</dd>
                    <dt>Availability</dt><dd>{preparedSample.availability}</dd>
                    <dt>Authorization</dt><dd>{preparedSample.authorization}</dd>
                    <dt>Ingredients, batch and partner</dt><dd>Not supplied</dd>
                    <dt>Preparation date, expiry and storage</dt><dd>Not supplied</dd>
                    <dt>Fulfillment</dt><dd>Unavailable</dd>
                  </dl>}
                </div>
              </article>;
            })}
          </div>
          {!items.some(item=>(category==='All'||category===item.category)&&item.name.toLowerCase().includes(query.trim().toLowerCase())) && <p role="status">No sample items match this filter.</p>}
          {recipe && <section className="demo-card demo-card-body">
            <h2>Ingredients from this record</h2>
            <p>Demo packs are commercial sizes. The record supplies no basket quantity.</p>
            {recipe.ingredients.map(ingredient=>{
              const mapping=recipe.eligibility!=='restricted' && ingredient.herbId==='ginger'
                ? mappings.find(link=>link.ingredientId===ingredient.id) : undefined;
              return <div key={ingredient.id} className="demo-basket-line">
                <strong>{ingredient.label}</strong>
                {mapping ? mapping.skuIds.map(sku=>{
                  const pack=items[0].packs[Number(sku.split('-').at(-1))];
                  return <button key={sku} onClick={()=>change(sku,1)}>Add {pack.size} demo pack · {rupees(pack.price)}</button>;
                }) : <span>No eligible demo mapping</span>}
              </div>;
            })}
          </section>}
          {!recipe && <details className="demo-card demo-card-body">
            <summary>Try an ingredient list</summary><p>A sample list with exact pack mappings. Review quantities in the basket. This list contains no preparation or dosage guidance.</p>
            <button onClick={()=>{change('ginger-0',1);change('leaf-0',1);}}>Add 2 sample ingredients</button>
          </details>}
        </div>
        <aside className="demo-card demo-card-body" aria-label="Demo basket">
          <h2>Your demo basket</h2>
          {lines.length===0 && <p>Choose a pack to start.</p>}
          {lines.map(line=><div className="demo-basket-line" key={line.key}>
            <strong>{line.name}</strong><span>{line.size} · {rupees(line.price)}</span>
            <div className="demo-quantity"><button aria-label={'Remove one '+line.name+' '+line.size} onClick={()=>change(line.key,-1)}>−</button>
              <span>{line.quantity}</span><button aria-label={'Add one '+line.name+' '+line.size} onClick={()=>change(line.key,1)}>+</button></div>
          </div>)}
          <p className="demo-total" role="status">Subtotal <strong>{rupees(total)}</strong></p>
          <form onSubmit={e=>{e.preventDefault();setPinChecked(true);}}>
            <label className="demo-field">Delivery PIN <input inputMode="numeric" pattern="[1-9][0-9]{5}" maxLength={6} required value={pin} onChange={e=>{setPin(e.target.value);setPinChecked(false);setReview(false);}} placeholder="Six digits"/></label>
            <button>Check demo PIN</button>
            {pinChecked && <p role="status">PIN format accepted. Serviceability requires a delivery provider.</p>}
          </form>
          <button className="primary-button" disabled={!lines.length} onClick={()=>setReview(true)}>Review demo basket</button>
          {review && <section className="demo-review" aria-label="Order review"><h3 ref={reviewHeading} tabIndex={-1}>Demo order review</h3><p>{lines.length} pack selections · {rupees(total)}</p><p>Delivery, payment and order placement are unavailable.</p></section>}
        </aside>
      </div>
    </> : <>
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
