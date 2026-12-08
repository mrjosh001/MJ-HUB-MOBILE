import { useEffect, useMemo, useState } from 'react'
import { ArrowRight, ChevronDown, Globe2, Menu, Search, ShieldCheck, Signal, Smartphone, X, Zap } from 'lucide-react'
import AuthPanel from './components/AuthPanel'
import CustomerDashboard from './components/CustomerDashboard'
import { isSupabaseConfigured, supabase } from './lib/supabase'

type View = 'home'|'login'|'register'|'forgot'|'reset'|'dashboard'
type NetworkOffer = { id:number;country:string;flag:string;region:string;network:string;description:string;kind:string;badge:string }
const offers:NetworkOffer[]=[
{id:1,country:'United States',flag:'🇺🇸',region:'USA',network:'AT&T',description:'US mobile connectivity on the AT&T network.',kind:'MVNO',badge:'USA network'},
{id:2,country:'United States',flag:'🇺🇸',region:'USA',network:'T-Mobile',description:'US mobile connectivity on the T-Mobile network.',kind:'MVNO',badge:'USA network'},
{id:3,country:'United States',flag:'🇺🇸',region:'USA',network:'Lyca Mobile US',description:'Lyca Mobile service for the United States.',kind:'MVNO',badge:'USA network'},
{id:4,country:'United States',flag:'🇺🇸',region:'USA',network:'Boost by T-Mobile',description:'Boost connectivity on the T-Mobile network.',kind:'MVNO',badge:'USA network'},
{id:5,country:'United Kingdom',flag:'🇬🇧',region:'UK',network:'Lyca Mobile UK',description:'Lyca Mobile service for the United Kingdom.',kind:'MVNO',badge:'UK network'}
]
const routeFromHash=():View=>{const route=window.location.hash.replace('#/','').split('?')[0];return (['login','register','forgot','reset','dashboard'].includes(route)?route:'home') as View}
const formatPrice=(n:number)=>n?'₦'+n.toLocaleString('en-NG'):'Pricing pending'

export default function App(){
 const [view,setView]=useState<View>(routeFromHash)
 const [sessionReady,setSessionReady]=useState(false)
 const [hasSession,setHasSession]=useState(false)
 const [passwordRecovery,setPasswordRecovery]=useState(false)
 const [category,setCategory]=useState('All networks')
 const [search,setSearch]=useState('')
 const [region,setRegion]=useState('All countries')
 const [selected,setSelected]=useState<NetworkOffer|null>(null)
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
 const visible=useMemo(()=>offers.filter(p=>(category==='All networks'||(category==='USA'&&p.region==='USA')||(category==='UK'&&p.region==='UK'))&&(region==='All countries'||p.region===region)&&(p.country+' '+p.region+' '+p.network).toLowerCase().includes(search.toLowerCase())),[category,region,search])
 const scrollPlans=()=>document.getElementById('networks')?.scrollIntoView({behavior:'smooth'})
 if(!sessionReady)return <div className="app-loading"><span className="loader"/> Opening MJ HUB Mobile…</div>
 if(view==='dashboard'&&hasSession)return <CustomerDashboard onBrowse={()=>navigate('home')} onBack={()=>navigate('home')}/>
 if(view==='login'||view==='register'||view==='forgot'||view==='reset')return <AuthPanel key={view} initialMode={view} onBack={()=>navigate('home')} onSignedIn={()=>navigate('dashboard')}/>
 return <div className="app-shell">
  <div className="demo-strip"><span className="pulse-dot"/> Preview environment · Product catalogue preview</div>
  <header className="site-header">
   <a className="brand" href="#"><span className="brand-mark"><Signal size={20}/></span><span>MJ HUB <b>Mobile</b></span></a>
   <nav className={mobileMenu?'nav-links open':'nav-links'}><a href="#plans" onClick={()=>setMobileMenu(false)}>Explore eSIMs</a><a href="#how-it-works" onClick={()=>setMobileMenu(false)}>How it works</a><a href="#support">Support</a></nav>
   <div className="header-actions"><button className="login-link" onClick={()=>navigate('login')}>Sign in</button><button className="header-cta" onClick={()=>navigate('register')}>Create Mobile account <ArrowRight size={16}/></button></div>
   <button className="menu-toggle" onClick={()=>setMobileMenu(!mobileMenu)} aria-label="Toggle menu">{mobileMenu?<X/>:<Menu/>}</button>
  </header>
  <main>
   <section className="hero"><div className="hero-copy"><div className="eyebrow"><Globe2 size={15}/> YOUR MOBILE NETWORK, YOUR WAY</div><h1>Mobile service.<br/><span>Made simple.</span></h1><p className="hero-description">Your destination for USA and UK MVNO eSIMs. Choose from the networks we currently offer, with more mobile options coming soon. Travel data eSIMs are also available for trips abroad.</p><div className="hero-buttons"><button className="primary-button" onClick={scrollPlans}>Explore eSIM plans <ArrowRight size={17}/></button><button className="text-button" onClick={()=>navigate('register')}>Create a Mobile account ↗</button></div><div className="hero-proof"><div className="proof-icon"><ShieldCheck size={18}/></div><div><strong>Your own MJ HUB Mobile account</strong><small>Separate login · Separate wallet · Separate eSIM history</small></div></div></div>
    <div className="hero-art"><div className="network-showcase"><div className="network-showcase-head"><span>MJ HUB MOBILE</span><span>NETWORK SELECT</span></div><div className="network-showcase-title">Choose your network.</div><div className="network-country"><span>🇺🇸</span><div><b>United States</b><small>4 network options</small></div><span className="network-country-arrow">↗</span></div><div className="network-logos"><span>AT&amp;T</span><span>T-Mobile</span><span>Lyca Mobile</span><span>Boost</span></div><div className="network-country"><span>🇬🇧</span><div><b>United Kingdom</b><small>1 network option</small></div><span className="network-country-arrow">↗</span></div><div className="network-uk">Lyca Mobile UK</div><div className="network-showcase-foot"><span>MORE NETWORKS COMING SOON</span><span>01 / 02</span></div></div><div className="art-note"><span className="art-note-icon"><ShieldCheck size={16}/></span><span><b>More choice. One place.</b><small>Explore the networks currently available.</small></span></div></div>
   </section>
   <section className="benefit-row"><div><Zap size={19}/><span><b>Digital delivery</b><small>Skip the physical SIM</small></span></div><div><Globe2 size={19}/><span><b>Travel-ready plans</b><small>Choose your destination</small></span></div><div><ShieldCheck size={19}/><span><b>Clear plan details</b><small>Know what you're buying</small></span></div></section>
   <section className="catalog-section" id="networks"><div className="section-heading"><div><div className="eyebrow">CURRENT NETWORK LINEUP</div><h2>Choose your mobile network.</h2><p>Start with our current USA and UK MVNO eSIM options. More networks and countries will be added.</p></div><div className="catalog-count"><strong>{visible.length.toString().padStart(2,'0')}</strong><span>network options</span></div></div>
    <div className="catalog-tools"><div className="search-box"><Search size={18}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search a country or network..." aria-label="Search networks"/></div><div className="region-select"><Globe2 size={16}/><select value={region} onChange={e=>setRegion(e.target.value)} aria-label="Filter country"><option>All countries</option><option value="USA">United States</option><option value="UK">United Kingdom</option></select><ChevronDown size={15}/></div></div>
    <div className="filter-tabs">{['All networks','USA','UK'].map(item=><button key={item} className={category===item?'filter-tab active':'filter-tab'} onClick={()=>setCategory(item)}>{item==='USA'?'United States':item==='UK'?'United Kingdom':item}</button>)}</div>
    <div className="plan-grid">{visible.map(offer=><article className="plan-card network-card" key={offer.id}><div className="plan-card-top"><span className="flag">{offer.flag}</span><span className="delivery-tag auto">{offer.badge}</span></div><div className="plan-country">{offer.network}</div><div className="plan-region">{offer.country} · {offer.kind}</div><p className="network-description">{offer.description}</p><div className="network-card-bottom"><span>eSIM network</span><button onClick={()=>setSelected(offer)} aria-label={'View '+offer.network}><ArrowRight size={19}/></button></div></article>)}</div>
    <p className="catalog-note">Network options shown reflect the current product lineup. Specific plan features and availability will be displayed with each offer.</p><div className="coming-soon"><span className="coming-soon-dot"/> More countries and network options are coming soon.</div>
   </section>
   <section className="travel-esim-section" id="travel-esim"><div className="travel-esim-copy"><div className="eyebrow">JUST ADDED</div><h2>Travel eSIMs, too.</h2><p>Travel data eSIMs are now part of MJ HUB Mobile. An additional option when you need connectivity outside your regular USA or UK mobile service.</p><span className="travel-esim-tag"><Globe2 size={15}/> Travel eSIMs</span></div><div className="travel-esim-side"><span className="travel-esim-icon"><Globe2 size={25}/></span><div><b>Travel connectivity alongside your mobile service.</b><small>More destinations will be introduced as travel eSIM coverage expands.</small></div></div></section>
   <section className="fulfilment-section" id="how-it-works"><div className="fulfilment-intro"><div className="eyebrow">A CLEAR PROCESS</div><h2>Two ways to get connected.</h2><p>Different eSIM products can have different fulfilment paths. We'll make the process clear before you order.</p></div><div className="fulfilment-cards"><article className="fulfilment-card"><div className="fulfilment-icon blue"><Zap size={21}/></div><span className="fulfilment-label">TRAVEL DATA</span><h3>Automatic activation</h3><p>Eligible travel data plans are provisioned through a supplier integration. Activation details are delivered after successful provisioning.</p></article><article className="fulfilment-card"><div className="fulfilment-icon violet"><Smartphone size={21}/></div><span className="fulfilment-label">VOICE + SMS</span><h3>Admin-assisted delivery</h3><p>Where a plan requires manual sourcing, an MJ HUB Mobile admin reviews the order and provides activation details.</p></article></div></section>
   <section className="how-section"><div className="eyebrow">GET STARTED IN 3 STEPS</div><h2>Simple from start to signal.</h2><div className="steps-grid"><div className="step"><span>01</span><h3>Check compatibility</h3><p>Make sure your phone supports eSIM and is carrier-unlocked.</p></div><div className="step"><span>02</span><h3>Choose your plan</h3><p>Compare destination, data allowance, validity and plan features.</p></div><div className="step"><span>03</span><h3>Activate and connect</h3><p>Follow the activation instructions supplied with your confirmed order.</p></div></div></section>
   <section className="support-banner" id="support"><div className="support-orb"><Globe2 size={30}/></div><div><div className="eyebrow">NEED A HAND?</div><h2>Let's get you connected.</h2><p>Our support team will help you understand plan details and activation requirements.</p></div><a href="mailto:support@mjhub.store" className="support-button">Contact support <ArrowRight size={17}/></a></section>
  </main>
  <footer className="site-footer"><a className="brand footer-brand" href="#"><span className="brand-mark"><Signal size={18}/></span><span>MJ HUB <b>Mobile</b></span></a><span>© {new Date().getFullYear()} MJ HUB Mobile. All rights reserved.</span><span className="footer-note">Separate eSIM marketplace</span></footer>
  {selected&&<div className="modal-backdrop" role="presentation" onMouseDown={e=>{if(e.target===e.currentTarget)setSelected(null)}}><section className="plan-modal" role="dialog" aria-modal="true"><button className="modal-close" onClick={()=>setSelected(null)} aria-label="Close details"><X/></button><div className="modal-flag">{selected.flag}</div><div className="eyebrow">PLAN OVERVIEW</div><h2>{selected.country}</h2><p className="modal-description">Illustrative demo offer only. Supplier coverage, supported networks and final price must be confirmed before launch.</p><div className="modal-specs"><div><small>Data</small><strong>{selected.data}</strong></div><div><small>Validity</small><strong>{selected.validity}</strong></div><div><small>Network</small><strong>{selected.network}</strong></div></div><div className="modal-price"><span>Illustrative price</span><strong>{formatPrice(selected.price)}</strong></div><button className="primary-button modal-action" onClick={()=>navigate('register')}>Create Mobile account to continue</button><p className="modal-disclaimer">No payment or order is created in this preview.</p></section></div>}
 </div>
}
