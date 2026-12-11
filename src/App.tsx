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
 if(!sessionReady)return <div className="app-loading"><span className="loader"/> Loading your mobile account…</div>
 if(view==='dashboard'&&hasSession)return <CustomerDashboard onBrowse={()=>navigate('home')} onBack={()=>navigate('home')}/>
 if(view==='login'||view==='register'||view==='forgot'||view==='reset')return <AuthPanel key={view} initialMode={view} onBack={()=>navigate('home')} onSignedIn={()=>navigate('dashboard')}/>
 return <div className="app-shell">
  <header className="site-header">
   <a className="brand" href="#"><span className="brand-mark"><Signal size={20}/></span><span>MJ HUB <b>Mobile</b></span></a>
   <nav className={mobileMenu?'nav-links open':'nav-links'}><a href="#networks" onClick={()=>setMobileMenu(false)}>Networks</a><a href="#how-it-works" onClick={()=>setMobileMenu(false)}>How it works</a><a href="#travel-esim" onClick={()=>setMobileMenu(false)}>Travel eSIM</a><a href="#support">Support</a></nav>
   <div className="header-actions"><button className="login-link" onClick={()=>navigate('login')}>Sign in</button><button className="header-cta" onClick={()=>navigate('register')}>Create Mobile account <ArrowRight size={16}/></button></div>
   <button className="menu-toggle" onClick={()=>setMobileMenu(!mobileMenu)} aria-label="Toggle menu">{mobileMenu?<X/>:<Menu/>}</button>
  </header>
  <main>
   <section className="hero"><div className="hero-copy"><div className="eyebrow"><Globe2 size={15}/> WIRELESS WITHOUT THE RUNAROUND</div><h1>Your mobile.<br/><span>Your choice.</span></h1><p className="hero-description">Choose an MVNO eSIM for the USA or UK. Pick your network, find the right service and manage your mobile account in one place. Travel data eSIMs are available separately.</p><div className="hero-buttons"><button className="primary-button" onClick={scrollPlans}>Browse networks <ArrowRight size={17}/></button><button className="text-button" onClick={()=>navigate('register')}>Create a Mobile account ↗</button></div><div className="hero-proof"><div className="proof-icon"><ShieldCheck size={18}/></div><div><strong>Your mobile service, in one place</strong><small>Choose a network, manage your eSIMs and stay in control.</small></div></div></div>
    <div className="hero-art"><div className="network-showcase"><div className="network-showcase-head"><span>MOBILE NETWORKS</span><span>USA / UK</span></div><div className="network-showcase-title">Choose your network.</div><div className="network-country"><span>🇺🇸</span><div><b>United States</b><small>4 network options</small></div><span className="network-country-arrow">↗</span></div><div className="network-logos"><span>AT&amp;T</span><span>T-Mobile</span><span>Lyca Mobile</span><span>Boost</span></div><div className="network-country"><span>🇬🇧</span><div><b>United Kingdom</b><small>1 network option</small></div><span className="network-country-arrow">↗</span></div><div className="network-uk">Lyca Mobile UK</div><div className="network-showcase-foot"><span>MORE NETWORKS COMING SOON</span><span>01 / 02</span></div></div><div className="art-note"><span className="art-note-icon"><ShieldCheck size={16}/></span><span><b>Pick your network.</b><small>USA and UK MVNO options.</small></span></div></div>
   </section>
   <section className="benefit-row"><div><Zap size={19}/><span><b>USA and UK networks</b><small>Multiple network choices</small></span></div><div><Globe2 size={19}/><span><b>eSIM connectivity</b><small>No physical SIM card</small></span></div><div><ShieldCheck size={19}/><span><b>Travel eSIMs too</b><small>For trips beyond home</small></span></div></section>
   <section className="catalog-section" id="networks"><div className="section-heading"><div><div className="eyebrow">CURRENT NETWORK LINEUP</div><h2>Find your network.</h2><p>Five network options across two markets. Choose a country to see what is available.</p></div><div className="catalog-count"><strong>{visible.length.toString().padStart(2,'0')}</strong><span>network options</span></div></div>
    <div className="catalog-tools"><div className="search-box"><Search size={18}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search a country or network..." aria-label="Search networks"/></div><div className="region-select"><Globe2 size={16}/><select value={region} onChange={e=>setRegion(e.target.value)} aria-label="Filter country"><option>All countries</option><option value="USA">United States</option><option value="UK">United Kingdom</option></select><ChevronDown size={15}/></div></div>
    <div className="filter-tabs">{['All networks','USA','UK'].map(item=><button key={item} className={category===item?'filter-tab active':'filter-tab'} onClick={()=>setCategory(item)}>{item==='USA'?'United States':item==='UK'?'United Kingdom':item}</button>)}</div>
    <div className="plan-grid">{visible.map(offer=><article className="plan-card network-card" key={offer.id}><div className="plan-card-top"><span className="flag">{offer.flag}</span><span className="delivery-tag auto">{offer.badge}</span></div><div className="plan-country">{offer.network}</div><div className="plan-region">{offer.country} · {offer.kind}</div><p className="network-description">{offer.description}</p><div className="network-card-bottom"><span>eSIM network</span><button onClick={()=>setSelected(offer)} aria-label={'View '+offer.network}><ArrowRight size={19}/></button></div></article>)}</div>
    <p className="catalog-note">Network options shown reflect the current product lineup. Specific plan features and availability will be displayed with each offer.</p><div className="coming-soon"><span className="coming-soon-dot"/> More countries and network options are coming soon.</div>
   </section>
   <section className="travel-esim-section" id="travel-esim"><div className="travel-esim-copy"><div className="eyebrow">JUST ADDED</div><h2>Travel eSIMs, too.</h2><p>Travel data eSIMs are now available. An additional option when you need connectivity outside your regular USA or UK mobile service.</p><span className="travel-esim-tag"><Globe2 size={15}/> Travel eSIMs</span></div><div className="travel-esim-side"><span className="travel-esim-icon"><Globe2 size={25}/></span><div><b>Travel connectivity alongside your mobile service.</b><small>More destinations will be introduced as travel eSIM coverage expands.</small></div></div></section>
   <section className="fulfilment-section" id="how-it-works"><div className="fulfilment-intro"><div className="eyebrow">A CLEAR PROCESS</div><h2>Two ways to get connected.</h2><p>Choose the kind of mobile service you need. We’ll show the activation steps before you place an order.</p></div><div className="fulfilment-cards"><article className="fulfilment-card"><div className="fulfilment-icon blue"><Zap size={21}/></div><span className="fulfilment-label">TRAVEL DATA</span><h3>Automatic activation</h3><p>Once your travel eSIM is ready, your installation details will be available with your order.</p></article><article className="fulfilment-card"><div className="fulfilment-icon violet"><Smartphone size={21}/></div><span className="fulfilment-label">VOICE + SMS</span><h3>Guided setup</h3><p>For selected voice and text plans, our team will confirm your activation details and guide you through setup.</p></article></div></section>
   <section className="how-section"><div className="eyebrow">GET STARTED IN 3 STEPS</div><h2>Simple from start to signal.</h2><div className="steps-grid"><div className="step"><span>01</span><h3>Check compatibility</h3><p>Make sure your phone supports eSIM and is carrier-unlocked.</p></div><div className="step"><span>02</span><h3>Choose your plan</h3><p>Compare destination, data allowance, validity and plan features.</p></div><div className="step"><span>03</span><h3>Activate and connect</h3><p>Follow the activation instructions supplied with your confirmed order.</p></div></div></section>
   <section className="support-banner" id="support"><div className="support-orb"><Globe2 size={30}/></div><div><div className="eyebrow">NEED A HAND?</div><h2>Let's get you connected.</h2><p>Our support team will help you understand plan details and activation requirements.</p></div><a href="mailto:support@mjhub.store" className="support-button">Contact support <ArrowRight size={17}/></a></section>
  </main>
  <footer className="site-footer"><a className="brand footer-brand" href="#"><span className="brand-mark"><Signal size={18}/></span><span>MJ HUB <b>Mobile</b></span></a><span>© {new Date().getFullYear()} Mobile. All rights reserved.</span><span className="footer-note">Mobile connectivity</span></footer>
  {selected&&<div className="modal-backdrop" role="presentation" onMouseDown={e=>{if(e.target===e.currentTarget)setSelected(null)}}><section className="plan-modal" role="dialog" aria-modal="true"><button className="modal-close" onClick={()=>setSelected(null)} aria-label="Close details"><X/></button><div className="modal-flag">{selected.flag}</div><div className="eyebrow">NETWORK OVERVIEW</div><h2>{selected.network}</h2><p className="modal-description">{selected.description} This is part of the current {selected.country} eSIM lineup.</p>
          {selected.network==='T-Mobile'&&<section className="tmo-plan-card" aria-label="Real T-Mobile one-month plan">
            <div className="tmo-plan-top"><div><span className="tmo-plan-kicker">AVAILABLE PLAN</span><h3>Real T-Mobile · 1 Month</h3></div><span className="tmo-plan-pill">5G</span></div>
            <div className="tmo-plan-price-row"><div><strong>₦65,000</strong><small>One-time customer price</small></div><div className="tmo-plan-reference"><b>$15/month + tax</b><small>Plan rate before local pricing</small></div></div>
            <div className="tmo-plan-data"><strong>5GB</strong><span>5G data per month · capped</span></div>
            <ul className="tmo-plan-features"><li>Unlimited talk and text</li><li>Valid for 30 days</li><li>Refillable</li></ul>
            <p className="tmo-plan-disclosure">Emergency calling notice: Before calling 911, customers using a phone number from outside North America should set their T-Mobile number as the default phone number. If a non-North American number is used, the 911 operator may not receive that number or be able to call back if the call disconnects.</p>
          </section>}<div className="modal-specs"><div><small>Country</small><strong>{selected.country}</strong></div><div><small>Product</small><strong>{selected.kind}</strong></div><div><small>Network</small><strong>{selected.network}</strong></div></div><button className="primary-button modal-action" onClick={()=>navigate('register')}>Create Mobile account to continue</button><p className="modal-disclaimer">Product details and purchase options will appear here when ordering is enabled.</p></section></div>}
 </div>
}
