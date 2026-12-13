import {createDemoOrder,developmentProvider} from './developmentProvider';
import {useEffect,useRef,useState} from 'react';
import type {Recipe} from '../lib/knowledge';
import {lookupPin,mappedVariants,sellable,stockFor,validateBasket} from '../lib/commerce';
import type {CheckoutSession,FulfillmentMethod,OrderItem} from '../lib/commerce';
import {demoAddress,demoRecipe,demoZone,updateCommerce,useLocalCommerce} from './localCommerce';

const money=(minor:number)=>new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR'}).format(minor/100);
const pinLabels={invalid:'Enter a valid six-digit PIN.',unknown:'PIN format valid. Serviceability unknown.',unserviceable:'Outside the sample service area.',serviceable:'Serviceable in the demo · Sample Hyderabad hub'};

export function Marketplace({recipe,onHerb}:{recipe?:Recipe;onHerb:(id:string)=>void}) {
  const data=useLocalCommerce();
  const [query,setQuery]=useState('');
  const [category,setCategory]=useState('');
  const [available,setAvailable]=useState(false);
  const [selected,setSelected]=useState<Record<string,string>>({});
  const [pin,setPin]=useState('');
  const [checkedPin,setCheckedPin]=useState<string>();
  const [address,setAddress]=useState('');
  const [method,setMethod]=useState<FulfillmentMethod>('delivery');
  const [session,setSession]=useState<CheckoutSession>();
  const [orderId,setOrderId]=useState('');
  const [reviewKey,setReviewKey]=useState('');
  const [feedback,setFeedback]=useState('');
  const reviewHeading=useRef<HTMLHeadingElement>(null);
  const pinResult=checkedPin!==undefined ? lookupPin(checkedPin,[demoZone],['110001']) : undefined;
  const cartCheck=validateBasket(data.cart,data,demoZone.locationId);
  const subtotal=data.cart.reduce((sum,line)=>sum+line.unitPriceMinor*line.quantity,0);
  const key=JSON.stringify([data.cart,data.stock,data.products,checkedPin,address,method]);
  const reviewed=reviewKey===key;
  useEffect(()=>{if(reviewed) reviewHeading.current?.focus();},[reviewed]);
  async function review() {
    const result=await developmentProvider.quote({cart:data.cart,pin:checkedPin||'',addressId:address,method});
    if('value' in result){setSession(result.value);setReviewKey(key);}
    else setFeedback('Could not validate this basket: '+result.issue);
  }
  function saveDemoOrder() {
    if(!session || !reviewed) return;
    const result=createDemoOrder(session.id);
    if('value' in result){setOrderId(result.value.id);setReviewKey('');}
    else setFeedback('Demo draft unavailable: '+result.issue);
  }

  const products=data.products.filter(product=>product.visible);
  const categories=[...new Set(products.map(product=>product.category))];
  const inStock=(sku:string)=>stockFor(data,sku,demoZone.locationId);
  const visible=products.filter(product=>product.name.toLowerCase().includes(query.trim().toLowerCase()) &&
    (!category||product.category===category) && (!available||(sellable(product)&&product.variants.some(v=>inStock(v.skuId)>0))));
  const ingredientList=recipe || demoRecipe;

  function change(skuId:string,delta:number){
    updateCommerce(current=>{
      const variant=current.products.flatMap(p=>p.variants).find(item=>item.skuId===skuId);
      const product=current.products.find(item=>item.id===variant?.productId);
      const line=current.cart.find(item=>item.skuId===skuId);
      const quantity=(line?.quantity||0)+delta;
      if(delta>0 && (!variant || !product || !sellable(product) || quantity>stockFor(current,skuId,demoZone.locationId) ||
        (line && line.unitPriceMinor!==variant.priceMinor))) return current;
      const next:OrderItem[] = current.cart.filter(item=>item.skuId!==skuId);
      if(variant && quantity>0) next.push({skuId,quantity,unitPriceMinor:line?.unitPriceMinor??variant.priceMinor});
      return {...current,cart:next};
    });
    setFeedback(delta>0?'Basket updated if the selected pack is available.':'Basket quantity updated.');
    setReviewKey('');
  }

  return <>
    <header><h1>Mulika demo marketplace</h1><p>Browse sample packs and review your basket.</p><button className="more-records" onClick={()=>document.getElementById("demo-basket")?.focus()}>View basket ({data.cart.reduce((sum,line)=>sum+line.quantity,0)})</button></header>
    <div className="demo-shop">
      <div>
        <div className="market-filters">
          <label className="demo-field">Find a product<input type="search" value={query} onChange={e=>setQuery(e.target.value)}/></label>
          <label className="demo-field">Category<select value={category} onChange={e=>setCategory(e.target.value)}><option value="">All categories</option>{categories.map(value=><option key={value}>{value}</option>)}</select></label>
          <label><input type="checkbox" checked={available} onChange={e=>setAvailable(e.target.checked)}/> Available demo packs only</label>
        </div>
        <p role="status">{feedback}</p>
        <div className="demo-catalogue">{visible.map(product=>{
          const pack=product.variants.find(item=>item.skuId===selected[product.id]) || product.variants[0];
          const supplier=data.suppliers.find(item=>item.id===product.supplierId);
          const canAdd=pack && sellable(product) && inStock(pack.skuId)>(data.cart.find(line=>line.skuId===pack.skuId)?.quantity||0);
          return <article className="demo-card" key={product.id}>
            {product.images[0] && <figure><img src={product.images[0].src} alt="" loading="lazy"/><figcaption>Illustration · sample listing</figcaption></figure>}
            <div className="demo-card-body">
              <small>{product.category}</small><h2>{product.name}</h2><p>{supplier?.label || 'Supplier unavailable'}</p>
              {pack && <label className="demo-field">Pack size<select value={pack.skuId} onChange={e=>setSelected({...selected,[product.id]:e.target.value})}>
                {product.variants.map(item=><option value={item.skuId} key={item.skuId}>{item.packLabel} · {money(item.priceMinor)}</option>)}
              </select></label>}
              <p>{!sellable(product)?'Ordering restricted':pack && inStock(pack.skuId)>0?'In demo stock':'Unavailable'}</p>
              {pack && <button className="primary-button" disabled={!canAdd} onClick={()=>change(pack.skuId,1)}>Add to demo basket</button>}
              <details><summary>Product details</summary>
                <dl className="prepared-sample">
                  <dt>Classification</dt><dd>{product.formulation?.classification || product.category}</dd>
                  <dt>Fulfillment</dt><dd>{sellable(product)?'Sample Hyderabad hub · delivery or pickup':'Unavailable'}</dd>
                  <dt>Batch, expiry and storage</dt><dd>{data.batches.find(batch=>batch.skuId===pack?.skuId)?.expiry || 'Not supplied'}</dd>
                  <dt>Quality source</dt><dd>Not supplied</dd>
                  <dt>Authorization</dt><dd>{product.formulation?.authorization==='required'?'Practitioner authorization required':'No additional demo authorization'}</dd>
                </dl>
                {product.images.map(pic=><p key={pic.src}>{pic.attribution}</p>)}
                {product.herbId && <button onClick={()=>onHerb(product.herbId!)}>Open ingredient profile</button>}
                {mappedVariants(demoRecipe,'sample-ginger',data,'development-demo').some(v=>v.productId===product.id) &&
                  <a href="#demo-ingredient-list" onClick={e=>{e.preventDefault();document.getElementById('demo-ingredient-list')?.focus();}}>View sample ingredient list</a>}
              </details>
            </div>
          </article>;
        })}</div>
        {!visible.length && <p>No demo products match these filters.</p>}
        <section className="demo-card demo-card-body" id="demo-ingredient-list" tabIndex={-1}>
          <h2>{recipe?'Ingredients from this record':'Reviewed sample ingredient list'}</h2>
          <p>Pack sizes are sold quantities. Select only the ingredients you need.</p>
          {ingredientList.ingredients.map(item=>{
            const options=mappedVariants(ingredientList,item.id,data,'development-demo');
            return <div key={item.id} className="demo-basket-line"><strong>{item.label}</strong>
              {!options.length && <p>No eligible demo mapping</p>}
              {options.map(pack=><button key={pack.skuId} disabled={inStock(pack.skuId)<=(data.cart.find(line=>line.skuId===pack.skuId)?.quantity||0)} onClick={()=>change(pack.skuId,1)}>Add {pack.packLabel} demo pack · {money(pack.priceMinor)}</button>)}
            </div>;
          })}
        </section>
      </div>
      <aside className="demo-card demo-card-body" aria-label="Demo basket" id="demo-basket" tabIndex={-1}>
        <h2>Your demo basket</h2><p>Sample Hyderabad hub</p>
        {!data.cart.length && <p>Choose a pack to start.</p>}
        {data.cart.map(line=>{
          const product=data.products.find(item=>item.variants.some(v=>v.skuId===line.skuId));
          const pack=product?.variants.find(item=>item.skuId===line.skuId);
          const label=[product?.name,pack?.packLabel].filter(Boolean).join(' ') || line.skuId;
          return <div className="demo-basket-line" key={line.skuId}><strong>{label}</strong><span>{money(line.unitPriceMinor)} per pack</span>
            <div className="demo-quantity"><button aria-label={'Remove one '+label} onClick={()=>change(line.skuId,-1)}>−</button><span>{line.quantity}</span><button aria-label={'Add one '+label} disabled={!product||!sellable(product)||line.quantity>=inStock(line.skuId)||pack?.priceMinor!==line.unitPriceMinor} onClick={()=>change(line.skuId,1)}>+</button></div>
            <button onClick={()=>change(line.skuId,-line.quantity)}>Remove item</button></div>;
        })}
        <p className="demo-total">Basket estimate <strong>{money(subtotal)}</strong></p>
        {'issue' in cartCheck && data.cart.length>0 && <p role="alert">{cartCheck.issue==='price-changed'?'Price changed. Remove the old line and select the current pack.':cartCheck.issue==='stock-changed'?'Stock changed. Reduce the quantity or remove the item.':'A basket item is no longer eligible.'}</p>}
        <form onSubmit={e=>{e.preventDefault();setCheckedPin(pin);setAddress('');}}>
          <label className="demo-field">Delivery PIN<input inputMode="numeric" value={pin} onChange={e=>{setPin(e.target.value);setCheckedPin(undefined);setAddress('');}} maxLength={6}/></label>
          <button>Check demo PIN</button><small className="pin-examples">Samples: 500001 serviceable · 110001 outside area</small>
        </form>
        {pinResult && <p role="status">{pinLabels[pinResult.status]}</p>}
        {pinResult?.status==='serviceable' && <>
          <label className="demo-field">Sample address<select value={address} onChange={e=>setAddress(e.target.value)}><option value="">Select address</option><option value={demoAddress.id}>{demoAddress.label}</option></select></label>
          <label className="demo-field">Fulfillment<select value={method} onChange={e=>setMethod(e.target.value as FulfillmentMethod)}>{pinResult.zone.methods.map(value=><option key={value}>{value}</option>)}</select></label>
        </>}
        <button className="primary-button" disabled={pinResult?.status!=='serviceable'||!address||!('totalMinor' in cartCheck)} onClick={()=>void review()}>Review demo basket</button>
        {orderId && <p role="status">Sample order saved for operations review. Payment is unavailable.</p>}
        {reviewed && 'totalMinor' in cartCheck && <section className="demo-review"><h3 tabIndex={-1} ref={reviewHeading}>Demo order review</h3>
          <p>{demoAddress.label} · {method}</p><p>Validated demo total: {money(session?.totalMinor || 0)}</p><p>UPI and card require a payment provider. No payment will be submitted.</p><button onClick={saveDemoOrder}>Save demo order draft</button></section>}
      </aside>
    </div>
  </>;
}
