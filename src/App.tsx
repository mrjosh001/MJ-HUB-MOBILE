import { useMemo, useState } from 'react'
import { ArrowRight, Check, ChevronDown, Globe2, Menu, Plane, Search, ShieldCheck, Signal, Smartphone, X, Zap } from 'lucide-react'

type Plan = {
  id: number
  country: string
  code: string
  flag: string
  region: string
  data: string
  validity: string
  price: number
  kind: 'Travel data' | 'Voice + SMS'
  network: string
  delivery: 'Automatic activation' | 'Manual activation'
  description: string
}

const plans: Plan[] = [
  { id: 1, country: 'United States', code: 'US', flag: '🇺🇸', region: 'North America', data: '5 GB', validity: '30 days', price: 8500, kind: 'Travel data', network: '4G / 5G', delivery: 'Automatic activation', description: 'Reliable data for maps, messages, browsing and travel essentials across the United States.' },
  { id: 2, country: 'United Kingdom', code: 'GB', flag: '🇬🇧', region: 'Europe', data: '10 GB', validity: '30 days', price: 12500, kind: 'Travel data', network: '4G / 5G', delivery: 'Automatic activation', description: 'Stay online throughout your UK trip with a simple digital eSIM.' },
  { id: 3, country: 'Canada', code: 'CA', flag: '🇨🇦', region: 'North America', data: '3 GB', validity: '15 days', price: 6500, kind: 'Travel data', network: '4G / LTE', delivery: 'Automatic activation', description: 'A practical data plan for a short stay in Canada.' },
  { id: 4, country: 'United Arab Emirates', code: 'AE', flag: '🇦🇪', region: 'Middle East', data: '5 GB', validity: '7 days', price: 9500, kind: 'Travel data', network: '4G / 5G', delivery: 'Automatic activation', description: 'Get connected when you land in the UAE. Check device compatibility before purchase.' },
  { id: 5, country: 'France', code: 'FR', flag: '🇫🇷', region: 'Europe', data: '10 GB', validity: '30 days', price: 11500, kind: 'Travel data', network: '4G / 5G', delivery: 'Automatic activation', description: 'Mobile data for exploring France and keeping your travel plans moving.' },
  { id: 6, country: 'Nigeria', code: 'NG', flag: '🇳🇬', region: 'Africa', data: 'Plan dependent', validity: 'Plan dependent', price: 15000, kind: 'Voice + SMS', network: 'Plan dependent', delivery: 'Manual activation', description: 'Voice, SMS and data options where supported. An MJ HUB admin confirms the exact plan and activation details before delivery.' },
]

const formatPrice = (amount: number) => `₦${amount.toLocaleString('en-NG')}`

function App() {
  const [category, setCategory] = useState('All plans')
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState<Plan | null>(null)
  const [mobileMenu, setMobileMenu] = useState(false)
  const [region, setRegion] = useState('All destinations')

  const visiblePlans = useMemo(() => plans.filter((plan) => {
    const matchesCategory = category === 'All plans' || plan.kind === category
    const matchesRegion = region === 'All destinations' || plan.region === region
    const matchesSearch = `${plan.country} ${plan.region} ${plan.kind}`.toLowerCase().includes(search.toLowerCase())
    return matchesCategory && matchesRegion && matchesSearch
  }), [category, region, search])

  const scrollToPlans = () => document.getElementById('plans')?.scrollIntoView({ behavior: 'smooth' })

  return (
    <div className="app-shell">
      <div className="demo-strip"><span className="pulse-dot" /> Preview environment · Sample catalogue only</div>
      <header className="site-header">
        <a className="brand" href="#" aria-label="MJ HUB Mobile home">
          <span className="brand-mark"><Signal size={20} strokeWidth={2.7} /></span>
          <span>MJ HUB <b>Mobile</b></span>
        </a>
        <nav className={mobileMenu ? 'nav-links open' : 'nav-links'}>
          <a href="#plans" onClick={() => setMobileMenu(false)}>Explore eSIMs</a>
          <a href="#how-it-works" onClick={() => setMobileMenu(false)}>How it works</a>
          <a href="#support" onClick={() => setMobileMenu(false)}>Support</a>
        </nav>
        <div className="header-actions">
          <button className="login-link" onClick={() => alert('Customer accounts will be connected in a later build.')}>Sign in</button>
          <button className="header-cta" onClick={scrollToPlans}>Find an eSIM <ArrowRight size={16} /></button>
        </div>
        <button className="menu-toggle" aria-label="Toggle menu" onClick={() => setMobileMenu(!mobileMenu)}>{mobileMenu ? <X /> : <Menu />}</button>
      </header>

      <main>
        <section className="hero">
          <div className="hero-copy">
            <div className="eyebrow"><Globe2 size={15} /> YOUR CONNECTION, WITHOUT BORDERS</div>
            <h1>Land anywhere.<br /><span>Stay connected.</span></h1>
            <p className="hero-description">Travel data and mobile connectivity, made simple. Find the right eSIM for your next destination and get connected without hunting for a local SIM.</p>
            <div className="hero-buttons">
              <button className="primary-button" onClick={scrollToPlans}>Explore eSIM plans <ArrowRight size={17} /></button>
              <a className="text-button" href="#how-it-works">How it works <span>↗</span></a>
            </div>
            <div className="hero-proof">
              <div className="proof-icon"><ShieldCheck size={18} /></div>
              <div><strong>Digital-first connectivity</strong><small>No physical SIM. No shop queues.</small></div>
            </div>
          </div>
          <div className="hero-art" aria-label="Travel connectivity illustration">
            <div className="orbit orbit-one" /><div className="orbit orbit-two" />
            <div className="globe"><div className="globe-grid" /><span className="globe-pin pin-one">✦</span><span className="globe-pin pin-two">✦</span></div>
            <div className="floating-card card-top"><span className="mini-flag">🇬🇧</span><div><b>London, UK</b><small>You're connected</small></div><span className="online-dot" /></div>
            <div className="floating-card card-bottom"><span className="signal-box"><Signal size={18} /></span><div><b>Ready when you are</b><small>Digital connectivity</small></div><Check size={18} className="check-green" /></div>
            <div className="art-caption">ONE WORLD. MORE CONNECTIONS.</div>
          </div>
        </section>

        <section className="benefit-row">
          <div><Zap size={19} /><span><b>Digital delivery</b><small>Skip the physical SIM</small></span></div>
          <div><Globe2 size={19} /><span><b>Travel-ready plans</b><small>Choose your destination</small></span></div>
          <div><ShieldCheck size={19} /><span><b>Clear plan details</b><small>Know what you're buying</small></span></div>
        </section>

        <section className="catalog-section" id="plans">
          <div className="section-heading">
            <div><div className="eyebrow">FIND YOUR CONNECTION</div><h2>Where are you headed?</h2><p>Explore the sample catalogue by destination or plan type.</p></div>
            <div className="catalog-count"><strong>{visiblePlans.length.toString().padStart(2, '0')}</strong><span>sample plans</span></div>
          </div>
          <div className="catalog-tools">
            <div className="search-box"><Search size={18} /><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search a country or region..." aria-label="Search destinations" />{search && <button aria-label="Clear search" onClick={() => setSearch('')}><X size={16} /></button>}</div>
            <div className="region-select"><Globe2 size={16} /><select value={region} onChange={(e) => setRegion(e.target.value)} aria-label="Filter by region"><option>All destinations</option><option>North America</option><option>Europe</option><option>Middle East</option><option>Africa</option></select><ChevronDown size={15} /></div>
          </div>
          <div className="filter-tabs" role="group" aria-label="Plan type">
            {['All plans', 'Travel data', 'Voice + SMS'].map((item) => <button key={item} className={category === item ? 'filter-tab active' : 'filter-tab'} onClick={() => setCategory(item)}>{item}</button>)}
          </div>
          {visiblePlans.length ? <div className="plan-grid">
            {visiblePlans.map((plan) => <article className="plan-card" key={plan.id}>
              <div className="plan-card-top"><span className="flag">{plan.flag}</span><span className={plan.delivery === 'Automatic activation' ? 'delivery-tag auto' : 'delivery-tag manual'}>{plan.delivery === 'Automatic activation' ? 'Auto delivery' : 'Admin assisted'}</span></div>
              <div className="plan-country">{plan.country}</div><div className="plan-region">{plan.region} · {plan.kind}</div>
              <div className="plan-specs"><div><strong>{plan.data}</strong><small>Data</small></div><div><strong>{plan.validity}</strong><small>Validity</small></div><div><strong>{plan.network}</strong><small>Network</small></div></div>
              <div className="plan-card-bottom"><div><small>From</small><strong>{formatPrice(plan.price)}</strong></div><button aria-label={`View ${plan.country} plan`} onClick={() => setSelected(plan)}><ArrowRight size={19} /></button></div>
            </article>)}
          </div> : <div className="empty-state"><Globe2 size={28} /><h3>No matching plans</h3><p>Try another destination or clear your filters.</p><button onClick={() => { setSearch(''); setRegion('All destinations'); setCategory('All plans') }}>Clear filters</button></div>}
          <p className="catalog-note"><span>ⓘ</span> These are illustrative demo plans and prices, not live offers. Availability, supported networks and final pricing must be confirmed before launch.</p>
        </section>

        <section className="fulfilment-section" id="how-it-works">
          <div className="fulfilment-intro"><div className="eyebrow">A CLEAR PROCESS</div><h2>Two ways to get connected.</h2><p>Different eSIM products can have different fulfilment paths. We'll make the process clear before you order.</p></div>
          <div className="fulfilment-cards">
            <article className="fulfilment-card"><div className="fulfilment-icon blue"><Zap size={21} /></div><span className="fulfilment-label">TRAVEL DATA</span><h3>Automatic activation</h3><p>Eligible travel data plans are provisioned through a supplier integration. Your activation details are delivered after successful provisioning.</p><div className="mini-steps"><span><i>01</i> Choose a plan</span><span><i>02</i> Complete payment</span><span><i>03</i> Receive activation details</span></div></article>
            <article className="fulfilment-card"><div className="fulfilment-icon violet"><Smartphone size={21} /></div><span className="fulfilment-label">VOICE + SMS</span><h3>Admin-assisted delivery</h3><p>Where a plan requires manual sourcing, an MJ HUB admin reviews the order and provides the activation details.</p><div className="mini-steps"><span><i>01</i> Choose a plan</span><span><i>02</i> Admin processes order</span><span><i>03</i> Receive activation details</span></div><div className="delivery-time">Estimated processing: 10–30 minutes after launch workflow is connected.</div></article>
          </div>
        </section>

        <section className="how-section">
          <div className="eyebrow">GET STARTED IN 3 STEPS</div><h2>Simple from start to signal.</h2>
          <div className="steps-grid"><div className="step"><span>01</span><h3>Check compatibility</h3><p>Make sure your phone supports eSIM and is carrier-unlocked.</p></div><div className="step"><span>02</span><h3>Choose your plan</h3><p>Compare destination, data allowance, validity and plan features.</p></div><div className="step"><span>03</span><h3>Activate and connect</h3><p>Follow the activation instructions supplied with your confirmed order.</p></div></div>
        </section>

        <section className="support-banner" id="support"><div className="support-orb"><Globe2 size={30} /></div><div><div className="eyebrow">NEED A HAND?</div><h2>Let's get you connected.</h2><p>Our support team will help you understand plan details and activation requirements.</p></div><a href="mailto:support@mjhub.store" className="support-button">Contact support <ArrowRight size={17} /></a></section>
      </main>
      <footer className="site-footer"><a className="brand footer-brand" href="#"><span className="brand-mark"><Signal size={18} /></span><span>MJ HUB <b>Mobile</b></span></a><span>© {new Date().getFullYear()} MJ HUB Mobile. All rights reserved.</span><span className="footer-note">Independent eSIM marketplace concept</span></footer>

      {selected && <div className="modal-backdrop" role="presentation" onMouseDown={(e) => { if (e.target === e.currentTarget) setSelected(null) }}><section className="plan-modal" role="dialog" aria-modal="true" aria-labelledby="modal-title"><button className="modal-close" onClick={() => setSelected(null)} aria-label="Close details"><X /></button><div className="modal-flag">{selected.flag}</div><div className="eyebrow">PLAN OVERVIEW</div><h2 id="modal-title">{selected.country}</h2><p className="modal-description">{selected.description}</p><div className="modal-specs"><div><small>Data</small><strong>{selected.data}</strong></div><div><small>Validity</small><strong>{selected.validity}</strong></div><div><small>Network</small><strong>{selected.network}</strong></div></div><div className="modal-delivery"><ShieldCheck size={19} /><div><b>{selected.delivery}</b><small>{selected.delivery === 'Automatic activation' ? 'Supplier integration required before live orders can be accepted.' : 'An admin must confirm and deliver the activation details.'}</small></div></div><div className="modal-price"><span>Demo price</span><strong>{formatPrice(selected.price)}</strong></div><button className="primary-button modal-action" onClick={() => alert('Checkout is not enabled in this preview. No payment or order has been created.')}>Checkout unavailable in preview</button><p className="modal-disclaimer">Demo only. No payment will be taken and no eSIM will be issued.</p></section></div>}
    </div>
  )
}

export default App