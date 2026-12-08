import { useEffect, useMemo, useState } from 'react'
import { ArrowRight, Check, ChevronDown, Globe2, Menu, Search, ShieldCheck, Signal, Smartphone, X, Zap } from 'lucide-react'
import AuthPanel from './components/AuthPanel'
import CustomerDashboard from './components/CustomerDashboard'
import { isSupabaseConfigured, supabase } from './lib/supabase'

type View = 'home'|'login'|'register'|'forgot'|'reset'|'dashboard'
type Plan = { id:number;country:string;flag:string;region:string;data:string;validity:string;price:number;kind:string;network:string;delivery:string }
const plans:Plan[]=[
{id:1,country:'United States',flag:'🇺🇸',region:'North America',data:'5 GB',validity:'30 days',price:8500,kind:'Travel data',network:'4G / 5G',delivery:'Auto delivery'},
{id:2,country:'United Kingdom',flag:'🇬🇧',region:'Europe',data:'10 GB',validity:'30 days',price:12500,kind:'Travel data',network:'4G / 5G',delivery:'Auto delivery'},
{id:3,country:'Canada',flag:'🇨🇦',region:'North America',data:'3 GB',validity:'15 days',price:6500,kind:'Travel data',network:'4G / LTE',delivery:'Auto delivery'},
{id:4,country:'United Arab Emirates',flag:'🇦🇪',region:'Middle East',data:'5 GB',validity:'7 days',price:9500,kind:'Travel data',network:'4G / 5G',delivery:'Auto delivery'},
{id:5,country:'France',flag:'🇫🇷',region:'Europe',data:'10 GB',validity:'30 days',price:11500,kind:'Travel data',network:'4G / 5G',delivery:'Auto delivery'},
{id:6,country:'Nigeria',flag:'🇳🇬',region:'Africa',data:'Plan dependent',validity:'Plan dependent',price:0,kind:'Voice + SMS',network:'Plan dependent',delivery:'Admin assisted'}
]
const routeFromHash=():View=>{const route=window.location.hash.replace('#/','').split('?')[0];return (['login','register','forgot','reset','dashboard'].includes(route)?route:'home') as View}
const formatPrice=(n:number)=>n?'₦'+n.toLocaleString('en-NG'):'Pricing pending'

export default function App(){
 const [view,setView]=useState<View>(routeFromHash)
 const [sessionReady,setSessionReady]=useState(false)
 const [hasSession,setHasSession]=useState(false)
 const [passwordRecovery,setPasswordRecovery]=useState(false)
 const [category,setCategory]=useState('All plans')
 const [search,setSearch]=useState('')
 const [region,setRegion]=useState('All destinations')
 const [selected,setSelected]=useState<Plan|null>(null)
 const [mobileMenu,setMobileMenu]=useState(false)
 useEffect(()=>{
  const sync=()=>setView(routeFromHash())
  window.addEventListener('hashchange',sync)
  if(!isSupabaseConfigured){setSessionReady(true);return()=>window.removeEventListener('hashchange',sync)}
  supabase.auth.getSession().then(({data})=>{setHasSession(Boolean(data.session));setSessionReady(true)})
  const {data:{subscription}}=supabase.auth.onAuthStateChange((event,session)=>{setHasSession(Boolean(session));setSessionReady(true);if(event==='PASSWORD_RECOVERY'){setPasswordRecovery(true);setView('reset')}else if(event==='SIGNED_IN'){setPasswordRecovery(false)}})
  return()=>{window.removeEventListener('hashchange',sync);subscription.unsubscribe()}
 },[])
 useEffect(()=>{if(sessionReady&&hasSession&&!passwordRecovery&&view!=='dashboard'){window.location.hash='/dashboard';setView('dashboard')}},[sessionReady,hasSession,passwordRecovery,view])
 const navigate=(next:View)=>{window.location.hash=next==='home'?'':'/'+next;setView(next);window.scrollTo({top:0,behavior:'smooth'})}
 const visible=useMemo(()=>plans.filter(p=>(category==='All plans'||p.kind===category)&&(region==='All destinations'||p.region===region)&&(p.country+' '+p.region+' '+p.kind).toLowerCase().includes(search.toLowerCase())),[category,region,search])
 const scrollPlans=()=>document.getElementById('plans')?.scrollIntoView({behavior:'smooth'})
 if(!sessionReady)return <div className="app-loading"><span className="loader"/> Opening MJ HUB Mobile…</div>
 if(view==='dashboard'&&hasSession)return <CustomerDashboard onBrowse={()=>navigate('home')} onBack={()=>navigate('home')}/>
 if(view==='login'||view==='register'||view==='forgot'||view==='reset')return <AuthPanel key={view} initialMode={view} onBack={()=>navigate('home')} onSignedIn={()=>navigate('dashboard')}/>
 return <div className="app-shell">
  <div className="demo-strip"><span className="pulse-dot"/> Preview environment · Sample catalogue only</div>
  <header className="site-header">
   <a className="brand" href="#"><span className="brand-mark"><Signal size={20}/></span><span>MJ HUB <b>Mobile</b></span></a>
   <nav className={mobileMenu?'nav-links open':'nav-links'}><a href="#plans" onClick={()=>setMobileMenu(false)}>Explore eSIMs</a><a href="#how-it-works" onClick={()=>setMobileMenu(false)}>How it works</a><a href="#support">Support</a></nav>
   <div className="header-actions"><button className="login-link" onClick={()=>navigate('login')}>Sign in</button><button className="header-cta" onClick={()=>navigate('register')}>Create Mobile account <ArrowRight size={16}/></button></div>
   <button className="menu-toggle" onClick={()=>setMobileMenu(!mobileMenu)} aria-label="Toggle menu">{mobileMenu?<X/>:<Menu/>}</button>
  </header>
  <main>
   <section className="hero"><div className="hero-copy"><div className="eyebrow"><Globe2 size={15}/> YOUR CONNECTION, WITHOUT BORDERS</div><h1>Land anywhere.<br/><span>Stay connected.</span></h1><p className="hero-description">Travel data and mobile connectivity, made simple. Find the right eSIM for your next destination and get connected without hunting for a local SIM.</p><div className="hero-buttons"><button className="primary-button" onClick={scrollPlans}>Explore eSIM plans <ArrowRight size={17}/></button><button className="text-button" onClick={()=>navigate('register')}>Create a Mobile account ↗</button></div><div className="hero-proof"><div className="proof-icon"><ShieldCheck size={18}/></div><div><strong>Your own MJ HUB Mobile account</strong><small>Separate login · Separate wallet · Separate eSIM history</small></div></div></div>
    <div className="hero-art"><div className="travel-pass"><div className="pass-topline"><span className="pass-brand"><span className="pass-brand-mark"><Signal size={15}/></span> MJ HUB <b>mobile</b></span><span className="pass-type">TRAVEL ESIM</span></div><div className="pass-route"><div><span className="pass-code">FROM</span><strong>JFK</strong><small>New York</small></div><div className="route-line"><span/><ArrowRight size={17}/></div><div className="route-destination"><span className="pass-code">TO</span><strong>LHR</strong><small>London</small></div></div><div className="pass-country"><span className="pass-flag">🇬🇧</span><div><strong>United Kingdom</strong><small>Stay connected when you land</small></div><span className="pass-status"><i/> DIGITAL SIM</span></div><div className="pass-divider"><span/><span/></div><div className="pass-details"><div><small>YOUR PLAN</small><strong>Travel data</strong></div><div><small>DELIVERY</small><strong>Digital activation</strong></div><div><small>SETUP</small><strong>In a few steps</strong></div></div><div className="pass-bottom"><span>NO PHYSICAL SIM REQUIRED</span><span>01 / 03</span></div></div><div className="art-note"><span className="art-note-icon"><ShieldCheck size={16}/></span><span><b>Your trip. Your connection.</b><small>Choose a plan that fits your destination.</small></span></div></div>
   </section>
   <section className="benefit-row"><div><Zap size={19}/><span><b>Digital delivery</b><small>Skip the physical SIM</small></span></div><div><Globe2 size={19}/><span><b>Travel-ready plans</b><small>Choose your destination</small></span></div><div><ShieldCheck size={19}/><span><b>Clear plan details</b><small>Know what you're buying</small></span></div></section>
   <section className="catalog-section" id="plans"><div className="section-heading"><div><div className="eyebrow">FIND YOUR CONNECTION</div><h2>Where are you headed?</h2><p>Explore sample destinations by plan type. Live availability and final prices will be added after supplier integration.</p></div><div className="catalog-count"><strong>{visible.length.toString().padStart(2,'0')}</strong><span>sample plans</span></div></div>
    <div className="catalog-tools"><div className="search-box"><Search size={18}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search a country or region..." aria-label="Search destinations"/></div><div className="region-select"><Globe2 size={16}/><select value={region} onChange={e=>setRegion(e.target.value)} aria-label="Filter region"><option>All destinations</option><option>North America</option><option>Europe</option><option>Middle East</option><option>Africa</option></select><ChevronDown size={15}/></div></div>
    <div className="filter-tabs">{['All plans','Travel data','Voice + SMS'].map(item=><button key={item} className={category===item?'filter-tab active':'filter-tab'} onClick={()=>setCategory(item)}>{item}</button>)}</div>
    <div className="plan-grid">{visible.map(plan=><article className="plan-card" key={plan.id}><div className="plan-card-top"><span className="flag">{plan.flag}</span><span className="delivery-tag auto">{plan.delivery}</span></div><div className="plan-country">{plan.country}</div><div className="plan-region">{plan.region} · {plan.kind}</div><div className="plan-specs"><div><strong>{plan.data}</strong><small>Data</small></div><div><strong>{plan.validity}</strong><small>Validity</small></div><div><strong>{plan.network}</strong><small>Network</small></div></div><div className="plan-card-bottom"><div><small>Illustrative price</small><strong>{formatPrice(plan.price)}</strong></div><button onClick={()=>setSelected(plan)} aria-label={'View '+plan.country}><ArrowRight size={19}/></button></div></article>)}</div>
    <p className="catalog-note">ⓘ Illustrative demo content only. These are not live supplier offers or confirmed prices.</p>
   </section>
   <section className="fulfilment-section" id="how-it-works"><div className="fulfilment-intro"><div className="eyebrow">A CLEAR PROCESS</div><h2>Two ways to get connected.</h2><p>Different eSIM products can have different fulfilment paths. We'll make the process clear before you order.</p></div><div className="fulfilment-cards"><article className="fulfilment-card"><div className="fulfilment-icon blue"><Zap size={21}/></div><span className="fulfilment-label">TRAVEL DATA</span><h3>Automatic activation</h3><p>Eligible travel data plans are provisioned through a supplier integration. Activation details are delivered after successful provisioning.</p></article><article className="fulfilment-card"><div className="fulfilment-icon violet"><Smartphone size={21}/></div><span className="fulfilment-label">VOICE + SMS</span><h3>Admin-assisted delivery</h3><p>Where a plan requires manual sourcing, an MJ HUB Mobile admin reviews the order and provides activation details.</p></article></div></section>
   <section className="how-section"><div className="eyebrow">GET STARTED IN 3 STEPS</div><h2>Simple from start to signal.</h2><div className="steps-grid"><div className="step"><span>01</span><h3>Check compatibility</h3><p>Make sure your phone supports eSIM and is carrier-unlocked.</p></div><div className="step"><span>02</span><h3>Choose your plan</h3><p>Compare destination, data allowance, validity and plan features.</p></div><div className="step"><span>03</span><h3>Activate and connect</h3><p>Follow the activation instructions supplied with your confirmed order.</p></div></div></section>
   <section className="support-banner" id="support"><div className="support-orb"><Globe2 size={30}/></div><div><div className="eyebrow">NEED A HAND?</div><h2>Let's get you connected.</h2><p>Our support team will help you understand plan details and activation requirements.</p></div><a href="mailto:support@mjhub.store" className="support-button">Contact support <ArrowRight size={17}/></a></section>
  </main>
  <footer className="site-footer"><a className="brand footer-brand" href="#"><span className="brand-mark"><Signal size={18}/></span><span>MJ HUB <b>Mobile</b></span></a><span>© {new Date().getFullYear()} MJ HUB Mobile. All rights reserved.</span><span className="footer-note">Separate eSIM marketplace</span></footer>
  {selected&&<div className="modal-backdrop" role="presentation" onMouseDown={e=>{if(e.target===e.currentTarget)setSelected(null)}}><section className="plan-modal" role="dialog" aria-modal="true"><button className="modal-close" onClick={()=>setSelected(null)} aria-label="Close details"><X/></button><div className="modal-flag">{selected.flag}</div><div className="eyebrow">PLAN OVERVIEW</div><h2>{selected.country}</h2><p className="modal-description">Illustrative demo offer only. Supplier coverage, supported networks and final price must be confirmed before launch.</p><div className="modal-specs"><div><small>Data</small><strong>{selected.data}</strong></div><div><small>Validity</small><strong>{selected.validity}</strong></div><div><small>Network</small><strong>{selected.network}</strong></div></div><div className="modal-price"><span>Illustrative price</span><strong>{formatPrice(selected.price)}</strong></div><button className="primary-button modal-action" onClick={()=>navigate('register')}>Create Mobile account to continue</button><p className="modal-disclaimer">No payment or order is created in this preview.</p></section></div>}
 </div>
}
