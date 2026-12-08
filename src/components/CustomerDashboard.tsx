import { useCallback, useEffect, useState } from 'react'
import { Activity, ArrowRight, CreditCard, Globe2, LogOut, RefreshCw, ShieldCheck, Smartphone, UserRound, Wallet } from 'lucide-react'
import { supabase } from '../lib/supabase'

type Profile = { user_id:string; full_name:string|null; phone_number:string|null }
type Order = { id:string; order_ref:string; status:string; amount_ngn:number|string; fulfilment_method:'api'|'manual'; created_at:string; activation_code?:string|null; qr_code_url?:string|null; iccid?:string|null; mobile_esim_plans?:{destination:string;data_allowance:string;validity_days:number;plan_type:string}|{destination:string;data_allowance:string;validity_days:number;plan_type:string}[]|null }
type Tx = { id:string; transaction_ref:string; transaction_type:string; amount_ngn:number|string; status:string; created_at:string; description?:string|null }
type Plan = { id:string; destination:string; region:string|null; data_allowance:string; validity_days:number; price_ngn:number|string; plan_type:string; fulfilment_method:'api'|'manual' }
type Props = { onBrowse:()=>void; onBack:()=>void }
const money=(n:number,currency='NGN')=>new Intl.NumberFormat('en-NG',{style:'currency',currency,maximumFractionDigits:currency==='NGN'?0:2}).format(Number(n)||0)
const date=(v?:string)=>v?new Date(v).toLocaleDateString():'—'

export default function CustomerDashboard({onBrowse,onBack}:Props){
 const [profile,setProfile]=useState<Profile|null>(null)
 const [balance,setBalance]=useState(0)
 const [orders,setOrders]=useState<Order[]>([])
 const [plans,setPlans]=useState<Plan[]>([])
 const [transactions,setTransactions]=useState<Tx[]>([])
 const [section,setSection]=useState<'home'|'shop'|'esims'|'orders'|'activity'|'wallet'|'profile'>('home')
 const [loading,setLoading]=useState(true)
 const [error,setError]=useState('')
 const load=useCallback(async()=>{
  setLoading(true);setError('')
  try{
   const {data:{session},error:sessionError}=await supabase.auth.getSession()
   if(sessionError)throw sessionError
   if(!session){onBack();return}
   const userId=session.user.id
   const [p,w,o,c,t]=await Promise.all([
    supabase.from('mobile_profiles').select('user_id,full_name,phone_number').eq('user_id',userId).maybeSingle(),
    supabase.from('mobile_wallets').select('balance_ngn').eq('user_id',userId).maybeSingle(),
    supabase.from('mobile_orders').select('id,order_ref,status,amount_ngn,fulfilment_method,created_at,activation_code,qr_code_url,iccid,mobile_esim_plans(destination,data_allowance,validity_days,plan_type)').eq('user_id',userId).order('created_at',{ascending:false}).limit(50),
    supabase.from('mobile_esim_plans').select('id,destination,region,data_allowance,validity_days,price_ngn,plan_type,fulfilment_method').eq('is_active',true).order('created_at',{ascending:false}).limit(100),
    supabase.from('mobile_transactions').select('id,transaction_ref,transaction_type,amount_ngn,status,created_at,description').eq('user_id',userId).order('created_at',{ascending:false}).limit(50),
   ])
   if(p.error)throw p.error
   if(!p.data){await supabase.auth.signOut();throw new Error('Your Mobile profile was not found. Please register a Mobile account.')}
   setProfile(p.data as Profile);setBalance(Number(w.data?.balance_ngn||0));setOrders((o.data||[]) as Order[]);setPlans((c.data||[]) as Plan[]);setTransactions((t.data||[]) as Tx[])
   if(w.error||o.error||c.error||t.error)setError('Some Mobile account information could not be loaded. Refresh to try again.')
  }catch(err){setError(err instanceof Error?err.message:'Could not load your Mobile dashboard.')}
  finally{setLoading(false)}
 },[onBack])
 useEffect(()=>{void load()},[load])
 const logout=async()=>{await supabase.auth.signOut();onBack()}
 const firstName=profile?.full_name?.trim().split(/\s+/)[0]||'there'
 const nav=[{id:'home',label:'Overview',icon:Wallet},{id:'shop',label:'Explore eSIMs',icon:Globe2},{id:'esims',label:'My eSIMs',icon:Smartphone},{id:'orders',label:'Orders',icon:CreditCard},{id:'activity',label:'Activity',icon:Activity},{id:'wallet',label:'Wallet',icon:Wallet},{id:'profile',label:'Profile',icon:UserRound}] as const
 const activeEsims=orders.filter(o=>o.status==='active'||o.status==='completed')
 const openSection=(id:typeof section)=>setSection(id)
 return <div className="customer-app">
  <header className="dash-header"><button className="brand dash-brand" onClick={onBrowse}><span className="brand-mark"><Globe2 size={18}/></span><span>MJ HUB <b>Mobile</b></span></button><div className="dash-head-actions"><span className="signed-in-pill"><span/> Mobile account</span><button className="icon-button" onClick={load} aria-label="Refresh"><RefreshCw size={17}/></button><button className="icon-button" onClick={logout} aria-label="Sign out"><LogOut size={17}/></button></div></header>
  <div className="dash-layout"><aside className="dash-sidebar"><div className="dash-user"><div className="user-avatar">{firstName.slice(0,1).toUpperCase()}</div><div><b>{profile?.full_name||'Mobile customer'}</b><small>MJ HUB Mobile account</small></div></div><nav>{nav.map(item=>{const Icon=item.icon;return <button key={item.id} className={section===item.id?'dash-nav active':'dash-nav'} onClick={()=>openSection(item.id)}><Icon size={17}/>{item.label}</button>})}</nav><div className="dash-sidebar-foot"><ShieldCheck size={15}/> Separate Mobile account</div></aside>
   <main className="dash-main">{error&&<div className="dash-warning">{error}</div>}
    {loading?<div className="dash-loading"><span className="loader"/> Loading your Mobile account…</div>:<>
     {section==='home'&&<><div className="dash-welcome"><div><div className="eyebrow">YOUR MOBILE SPACE</div><h1>Good to see you, {firstName}.</h1><p>Your eSIMs, orders and Mobile wallet in one place.</p></div><button className="primary-button" onClick={()=>setSection('shop')}>Explore eSIMs <ArrowRight size={16}/></button></div>
      <div className="wallet-grid"><div className="wallet-card main-wallet"><div className="wallet-label"><Wallet size={17}/> Mobile NGN wallet</div><strong>{money(balance)}</strong><small>Separate MJ HUB Mobile balance</small><span className="wallet-disabled">Wallet funding will be enabled after payment integration.</span></div><div className="wallet-card"><div className="wallet-label"><Smartphone size={17}/> Active eSIMs</div><strong>{activeEsims.length}</strong><small>Purchased through Mobile</small><button className="subtle-link" onClick={()=>setSection('esims')}>View eSIMs <ArrowRight size={15}/></button></div></div>
      <div className="dash-section-title"><div><h2>Recent orders</h2><p>Purchases made through MJ HUB Mobile only</p></div><button className="subtle-link" onClick={()=>setSection('orders')}>View all <ArrowRight size={15}/></button></div>
      <div className="dash-list">{orders.length?orders.slice(0,5).map(o=><OrderRow key={o.id} order={o}/>):<div className="dash-empty"><Globe2 size={24}/><b>No Mobile orders yet</b><span>Orders placed through this Mobile account will appear here.</span><button onClick={()=>setSection('shop')}>Explore eSIMs</button></div>}</div>
     </>}
     {section==='shop'&&<><div className="dash-welcome"><div><div className="eyebrow">MOBILE CONNECTIVITY</div><h1>Explore eSIMs</h1><p>Live Mobile catalogue. No MJ HUB catalogue data is reused.</p></div></div>{plans.length?plans.map(p=><div className="dash-row" key={p.id}><div className="row-icon"><Globe2 size={18}/></div><div className="row-copy"><b>{p.destination}</b><small>{p.data_allowance} · {p.validity_days} days · {p.fulfilment_method==='manual'?'Admin-assisted':'Automatic'}</small></div><span className="row-amount">{money(Number(p.price_ngn))}</span></div>):<div className="dash-empty"><Globe2 size={24}/><b>Mobile catalogue is not connected yet</b><span>Live plans will appear here after supplier catalogue integration.</span></div>}</>}
     {section==='esims'&&<><div className="dash-welcome"><div><div className="eyebrow">YOUR CONNECTIONS</div><h1>My eSIMs</h1><p>Activation details for eSIMs purchased through Mobile.</p></div></div><div className="dash-list">{activeEsims.length?activeEsims.map(o=><OrderRow key={o.id} order={o}/>):<div className="dash-empty"><Smartphone size={24}/><b>No active Mobile eSIMs</b><span>Existing MJ HUB eSIM history is not imported.</span></div>}</div></>}
     {section==='orders'&&<><div className="dash-welcome"><div><div className="eyebrow">PURCHASE HISTORY</div><h1>My orders</h1><p>Only orders created in MJ HUB Mobile are shown.</p></div></div><div className="dash-list">{orders.length?orders.map(o=><OrderRow key={o.id} order={o}/>):<div className="dash-empty">No Mobile orders found.</div>}</div></>}
     {section==='activity'&&<><div className="dash-welcome"><div><div className="eyebrow">WALLET HISTORY</div><h1>Activity</h1><p>Transactions recorded in your Mobile account.</p></div></div><div className="dash-list">{transactions.length?transactions.map(t=><div className="dash-row" key={t.id}><div className="row-icon"><Activity size={17}/></div><div className="row-copy"><b>{t.description||t.transaction_type}</b><small>{date(t.created_at)} · {t.transaction_ref}</small></div><div className="row-right"><span className="status">{t.status}</span><b>{money(Number(t.amount_ngn))}</b></div></div>):<div className="dash-empty">No Mobile transactions found.</div>}</div></>}
     {section==='wallet'&&<><div className="dash-welcome"><div><div className="eyebrow">PAYMENTS</div><h1>Mobile wallet</h1><p>This balance is separate from your MJ HUB wallet.</p></div></div><div className="wallet-card main-wallet"><div className="wallet-label"><Wallet size={17}/> NGN wallet</div><strong>{money(balance)}</strong><small>MJ HUB Mobile only</small><span className="wallet-disabled">Funding and checkout are not enabled yet.</span></div></>}
     {section==='profile'&&<><div className="dash-welcome"><div><div className="eyebrow">ACCOUNT DETAILS</div><h1>Your profile</h1><p>Details saved on your separate Mobile account.</p></div></div><div className="profile-detail-card">{[['Full name',profile?.full_name],['Phone number',profile?.phone_number],['User ID',profile?.user_id]].map(([label,value])=><div key={String(label)}><small>{label}</small><b>{value||'—'}</b></div>)}</div><div className="profile-foot">This profile is stored in the dedicated MJ HUB Mobile Supabase project.</div></>}
    </>}
   </main></div><footer className="dash-footer"><span>MJ HUB Mobile</span><span>Independent customer account and order history</span></footer>
 </div>
}
function OrderRow({order}:{order:Order}){
 const plan=Array.isArray(order.mobile_esim_plans)?order.mobile_esim_plans[0]:order.mobile_esim_plans
 return <div className="dash-row tall"><div className="row-icon"><Smartphone size={18}/></div><div className="row-copy"><b>{plan?.destination||'eSIM order'}</b><small>{order.order_ref} · {date(order.created_at)}</small><small>{order.fulfilment_method==='manual'?'Admin-assisted delivery':'Automatic provisioning'}{order.iccid?' · '+order.iccid:''}</small>{order.activation_code&&<small>Activation: {order.activation_code}</small>}</div><div className="row-right"><span className="status">{order.status}</span><b>{money(Number(order.amount_ngn))}</b></div></div>
}
