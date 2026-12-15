import {PractitionerVerification} from './PractitionerVerification';
import {useState} from 'react';
import type {FormEvent} from 'react';
import type {AyurvedicEntry} from '../types';
import type {CatalogueProduct,Category} from '../lib/commerce';
import {canTransition,stockFor} from '../lib/commerce';
import {updateCommerce,useLocalCommerce} from './localCommerce';

const sections=['Overview','Catalog','Inventory','Orders','Content review','Practitioner verification'] as const;
const categories:Category[]=['Fresh herbs','Dried herbs','Roots and bark','Seeds','Spices','Powders','Oils','Herbal infusions','Preparation kits','Reviewed formulations','Authorized preparations'];
export default function Operations({entries}:{entries:AyurvedicEntry[]}) {
  const data=useLocalCommerce();
  const [tab,setTab]=useState<typeof sections[number]>('Overview');
  const [editId,setEditId]=useState('');
  const [error,setError]=useState('');
  const editing=data.products.find(item=>item.id===editId);

  function saveProduct(event:FormEvent<HTMLFormElement>){
    event.preventDefault();
    const form=new FormData(event.currentTarget);
    const id=editing?.id||crypto.randomUUID();
    const name=String(form.get('name')).trim();
    const pack=String(form.get('pack')||'').trim();
    const price=Math.round(Number(form.get('price'))*100);
    const category=String(form.get('category')) as Category;
    const image=String(form.get('image')||'');
    const attribution=String(form.get('attribution')||'').trim();
    if(!name||!categories.includes(category)||(pack&&(!Number.isSafeInteger(price)||price<1))||(image&&!attribution)){
      setError('Enter a name, valid pack price and attribution for any image.');return;
    }
    const variant=pack ? [{productId:id,skuId:editing?.variants[0]?.skuId||id+'-1',packLabel:pack,priceMinor:price,currency:'INR' as const}] : [];
    const herbId=form.has('map')?'ginger':editing?.herbId;
    const product:CatalogueProduct={id,name,category,supplierId:'demo-supplier',visible:form.has('visible'),
      eligibility:editing?.formulation || category==='Authorized preparations'?'restricted':form.has('eligible')?'eligible':'unreviewed',
      variants:pack?[...variant,...(editing?.variants.slice(1)||[])]:editing?.variants||[],
      images:image?[{src:image,attribution}]:editing?.images||[],herbId,formulation:editing?.formulation};
    updateCommerce(current=>({...current,products:editing?current.products.map(item=>item.id===id?product:item):[...current.products,product],
      mappings:form.has('map') && product.eligibility==='eligible' && product.variants.length ? [
        ...current.mappings.filter(item=>item.productId!==id),
        {ingredientId:'sample-ginger',productId:id,skuIds:product.variants.map(item=>item.skuId),authorization:'demo-only'},
      ] : current.mappings.filter(item=>item.productId!==id)}));
    setEditId(id);setError('');
  }

  return <section className="experience-page demo-lab ops-console">
    <p className="demo-banner">Mulika Operations Console <span>Development fixtures only</span></p>
    <header><h1>Operations</h1><p>Manage local sample data. Consumer demo changes appear when you return to the marketplace.</p></header>
    <nav className="demo-switcher" aria-label="Operations modules">{sections.map(section=>
      <button key={section} aria-pressed={tab===section} onClick={()=>{setTab(section);setError('');}}>{section}</button>)}</nav>
    <div className="demo-card demo-card-body ops-content">
      <h2>{tab}</h2>
      {tab==='Overview' && <dl className="ops-overview">
        <div><dt>Catalog</dt><dd>{data.products.length} products</dd></div>
        <div><dt>Inventory</dt><dd>{data.stock.reduce((sum,line)=>sum+line.quantity,0)} demo packs</dd></div>
        <div><dt>Order queue</dt><dd>{data.orders.length} demo orders</dd></div>
        <div><dt>Preparation requests</dt><dd>0 provider requests</dd></div>
        <div><dt>Content review</dt><dd>{data.reviews.length} audit entries</dd></div>
        <div><dt>Integration</dt><dd>Local development provider</dd></div>
      </dl>}
      {tab==='Catalog' && <>
        <label className="demo-field">Product to edit<select value={editId} onChange={e=>setEditId(e.target.value)}>
          <option value="">New sample product</option>{data.products.map(item=><option value={item.id} key={item.id}>{item.name}</option>)}
        </select></label>
        <form key={editId} className="ops-form" onSubmit={saveProduct}>
          <label className="demo-field">Product name<input name="name" required maxLength={80} defaultValue={editing?.name}/></label>
          <label className="demo-field">Category<select name="category" defaultValue={editing?.category}>{categories.map(c=><option key={c}>{c}</option>)}</select></label>
          <label className="demo-field">First pack size<input name="pack" required defaultValue={editing?.variants[0]?.packLabel}/></label>
          <label className="demo-field">First pack price (INR)<input name="price" required type="number" min="1" max="100000" step="0.01" defaultValue={editing?.variants[0] ? editing.variants[0].priceMinor/100:undefined}/></label>
          <label className="demo-field">Illustrative image<select name="image" defaultValue={editing?.images[0]?.src||''}><option value="">Keep current / none</option><option value="/images/ginger-koehler.jpg">Ginger botanical plate</option><option value="/images/infusion-mobile.webp">Preparation scene</option></select></label>
          <label className="demo-field">Attribution<input name="attribution" maxLength={180} defaultValue={editing?.images[0]?.attribution}/></label>
          <label><input type="checkbox" name="visible" defaultChecked={editing?.visible??true}/> Visible in demo</label>
          <label><input type="checkbox" name="eligible" disabled={!!editing?.formulation} defaultChecked={editing?.eligibility==='eligible'}/> Eligible sample product</label>
          <label><input type="checkbox" name="map" defaultChecked={data.mappings.some(item=>item.productId===editing?.id)}/> Approve sample ginger mapping</label>
          <button className="primary-button">Save sample product</button>
        </form>
        {editing && <form key={'variant'+editId} className="ops-form" onSubmit={event=>{
          event.preventDefault();const form=new FormData(event.currentTarget);
          const packLabel=String(form.get('pack')).trim(),priceMinor=Math.round(Number(form.get('price'))*100);
          if(!packLabel||!Number.isSafeInteger(priceMinor)||priceMinor<1)return;
          const variant={productId:editing.id,skuId:crypto.randomUUID(),packLabel,priceMinor,currency:'INR' as const};
          updateCommerce(current=>({...current,products:current.products.map(item=>item.id===editing.id?{...item,variants:[...item.variants,variant]}:item),
            mappings:current.mappings.map(item=>item.productId===editing.id?{...item,skuIds:[...item.skuIds,variant.skuId]}:item)}));
          event.currentTarget.reset();
        }}>
          <label className="demo-field">Additional pack size<input name="pack" required/></label>
          <label className="demo-field">Additional pack price (INR)<input name="price" type="number" min="1" max="100000" step="0.01" required/></label>
          <button className="primary-button">Add variant</button>
          <p>{editing.variants.map(item=>item.packLabel).join(' · ')}</p>
        </form>}
        {error && <p role="alert">{error}</p>}
      </>}
      {tab==='Inventory' && <>
        <p>Sample Hyderabad hub. Zero stock removes pack availability.</p>
        {data.products.flatMap(product=>product.variants.map(variant=><form key={variant.skuId} className="ops-form" onSubmit={event=>{
          event.preventDefault();const quantity=Number(new FormData(event.currentTarget).get('stock'));
          if(!Number.isSafeInteger(quantity)||quantity<0)return;
          updateCommerce(current=>({...current,stock:[...current.stock.filter(item=>item.skuId!==variant.skuId||item.locationId!=='demo-hub'),
            {skuId:variant.skuId,locationId:'demo-hub',quantity}]}));
        }}>
          <label className="demo-field">{product.name} · {variant.packLabel}<input name="stock" type="number" min="0" max="100000" required defaultValue={stockFor(data,variant.skuId,'demo-hub')}/></label>
          <p>Batch and expiry: {data.batches.find(item=>item.skuId===variant.skuId)?.expiry || 'Not supplied'}</p>
          <button className="primary-button">Save stock</button>
        </form>))}
      </>}
      {tab==='Orders' && <>
        {data.orders.length===0 && <p>No demo order drafts. Review a basket in the sandbox to create one.</p>}
        {data.orders.map(order=><article className="demo-basket-line" key={order.id}>
          <h3>{order.id}</h3><p>{order.status} · {order.items.length} pack lines</p>
          <p>Payment: unavailable · Fulfillment: not started</p>
          <ul>{order.items.map(item=><li key={item.skuId}>{item.skuId} · {item.quantity} packs</li>)}</ul>
          {canTransition(order.status,'cancelled') && <button onClick={()=>updateCommerce(current=>({...current,
            orders:current.orders.map(item=>item.id===order.id?{...item,status:'cancelled'}:item)}))}>Cancel demo order</button>}
        </article>)}
      </>}
      {tab==='Practitioner verification' && <PractitionerVerification/>}
      {tab==='Content review' && <>
        <p>Record separate review dimensions. This audit does not change canonical records or authorize ordering.</p>
        <form className="ops-form" onSubmit={event=>{
          event.preventDefault();const form=new FormData(event.currentTarget);
          const recordId=String(form.get('record'));
          if(!entries.some(entry=>entry.id===recordId))return;
          updateCommerce(current=>({...current,reviews:[{recordId,dimension:form.get('dimension') as 'editorial'|'identity'|'safety'|'commercial',
            status:form.get('status') as 'pending'|'restricted',at:new Date().toISOString()},...current.reviews]}));
        }}>
          <label className="demo-field">Manuscript record<select name="record">{entries.map(entry=><option value={entry.id} key={entry.id}>{entry.herb} · {entry.source_short} p. {entry.page}</option>)}</select></label>
          <label className="demo-field">Review dimension<select name="dimension">{['editorial','identity','safety','commercial'].map(value=><option key={value}>{value}</option>)}</select></label>
          <label className="demo-field">Status<select name="status"><option>pending</option><option>restricted</option></select></label>
          <button className="primary-button">Record demo review</button>
        </form>
        <h3>Sample operator audit</h3><ul>{data.reviews.map((review,index)=><li key={index}>{review.recordId} · {review.dimension} · {review.status} · {new Date(review.at).toLocaleString()}</li>)}</ul>
      </>}
    </div>
    <p><a href="#demo">Open consumer sandbox</a></p>
  </section>;
}
