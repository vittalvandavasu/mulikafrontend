import {useEffect,useState} from 'react';
import type {Recipe} from '../lib/knowledge';
import {Marketplace} from '../dev/Marketplace';

import {ProfessionalDemo} from '../dev/ProfessionalDemo';

export default function DemoLab({recipe,onReturn,onHerb}:{recipe?:Recipe;onReturn?:()=>void;onHerb:(id:string)=>void}) {
  const [area,setArea] = useState<'shop'|'consult'>(()=>window.location.hash.endsWith('?area=consult')?'consult':'shop');
  useEffect(()=>{
    function syncArea(){setArea(window.location.hash.endsWith('?area=consult')?'consult':'shop');}
    window.addEventListener('hashchange',syncArea);
    return ()=>window.removeEventListener('hashchange',syncArea);
  },[]);
  return <section className="experience-page demo-lab">
    <p className="demo-banner">Development sandbox <span>Sample data · no transactions</span></p>
    {onReturn && <button className="experience-back" onClick={onReturn}>Back to preparation</button>}
    <nav className="demo-switcher" aria-label="Sandbox journeys">
      <button aria-pressed={area==='shop'} onClick={()=>setArea('shop')}>Shop</button>
      <button aria-pressed={area==='consult'} onClick={()=>setArea('consult')}>Consultation</button>
    </nav>
    {area==='shop' ? <Marketplace recipe={recipe} onHerb={onHerb}/> : <ProfessionalDemo/>}
  </section>;
}
