import { useCallback, useEffect, useState } from 'react'
import { Activity, ArrowRight, CreditCard, Globe2, LogOut, RefreshCw, ShieldCheck, Smartphone, UserRound, Wallet } from 'lucide-react'
import { supabase } from '../lib/supabase'

type Profile = { id:string; full_name:string|null; username:string|null; email:string|null; customer_id:string|null; balance:number|null; balance_usd:number|null; phone_number?:string|null; is_banned?:boolean }
type Row = { id?:string|number; order_id?:string; order_ref?:string; product_name?:string; product_type?:string; plan_name?:string; carrier?:string; amount?:number|string; amount_ngn?:number|string; status?:string; created_at?:string; description?:string; activated_at?:string|null; phone_number?:string|null; data_label?:string|null; plan_days?:number|null }
type Tx = { id:string|number; title?:string; type?:string; amount?:string; status?:string; created_at?:string }
type Props = { onBrowse:()=>void; onBack:()=>void }
const money=(n:number,currency='NGN')=>new Intl.NumberFormat('en-NG',{style:'currency',currency,maximumFractionDigits:currency==='NGN'?0:2}).format(Number(n)||0)
const date=(v?:string)=>v?new Date(v).toLocaleDateString():'—'

export default function CustomerDashboard({onBrowse,onBack}:Props){
 const [profile,setProfile]=useState<Profile|null>(null)
 const [orders,setOrders]=useState<Row[]>([])
 const [esims,setEsims]=useState<Row[]>([])
 const [transactions,setTransactions]=useState<Tx[]>([])
 const [section,setSection]=useState<'home'|'esims'|'orders'|'activity'|'profile'>('home')
 const [loading,setLoading]=useState(true)
 const [error,setError]=useState('')
 const load=useCallback(async()=>{
  setLoading(true);setError('')
  try{
   const {data:{session},error:sessionError}=await supabase.auth.getSession()
   if(sessionError)throw sessionError
   if(!session){onBack();return}
   const userId=session.user.id
   const [p,o,e,t]=await Promise.all([
    supabase.from('profiles').select('id,full_name,username,email,customer_id,balance,balance_usd,phone_number,is_banned').eq('id',userId).maybeSingle(),
    supabase.from('orders_customer').select('id,order_id,product_name,product_type,amount,status,created_at,description').eq('user_id',userId).order('created_at',{ascending:false}).limit(30),
    supabase.from('esim_orders_customer').select('id,order_ref,plan_name,carrier,amount_ngn,status,created_at,activated_at,phone_number,data_label,plan_days').eq('user_id',userId).order('created_at',{ascending:false}).limit(30),
    supabase.from('transactions').select('id,title,type,amount,status,created_at').eq('user_id',userId).order('created_at',{ascending:false}).limit(30),
   ])
   if(p.error)throw p.error
   if(p.data?.is_banned){await supabase.auth.signOut();onBack();return}
   setProfile(p.data as Profile|null);setOrders((o.data||[]) as Row[]);setEsims((e.data||[]) as Row[]);setTransactions((t.data||[]) as Tx[])
   if(o.error||e.error||t.error)setError('Some history could not be loaded. Your profile and wallet are available.')
  }catch(err){setError(err instanceof Error?err.message:'Could not load your dashboard.')}
  finally{setLoading(false)}
 },[onBack])
 useEffect(()=>{void load()},[load])
 const logout=async()=>{await supabase.auth.signOut();onBack()}
 const firstName=profile?.full_name?.trim().split(/\s+/)[0]||'there'
 const nav=[{id:'home',label:'Overview',icon:Wallet},{id:'esims',label:'My eSIMs',icon:Smartphone},{id:'orders',label:'Orders',icon:CreditCard},{id:'activity',label:'Activity',icon:Activity},{id:'profile',label:'Profile',icon:UserRound}] as const
 return <div className="customer-app">
  <header className="dash-header"><button className="brand dash-brand" onClick={onBrowse}><span className="brand-mark"><Globe2 size={18}/></span><span>MJ HUB <b>Mobile</b></span></button><div className="dash-head-actions"><span className="signed-in-pill"><span/> Secure session</span><button className="icon-button" onClick={load} aria-label="Refresh"><RefreshCw size={17}/></button><button className="icon-button" onClick={logout} aria-label="Sign out"><LogOut size={17}/></button></div></header>
  <div className="dash-layout"><aside className="dash-sidebar"><div className="dash-user"><div className="user-avatar">{firstName.slice(0,1).toUpperCase()}</div><div><b>{profile?.full_name||'MJ HUB customer'}</b><small>{profile?.email||'Loading account…'}</small></div></div><nav>{nav.map(item=>{const Icon=item.icon;return <button key={item.id} className={section===item.id?'dash-nav active':'dash-nav'} onClick={()=>setSection(item.id)}><Icon size={17}/>{item.label}</button>})}</nav><div className="dash-sidebar-foot"><ShieldCheck size={15}/> Existing MJ HUB account</div></aside>
   <main className="dash-main">{error&&<div className="dash-warning">{error}</div>}
    {loading?<div className="dash-loading"><span className="loader"/> Loading your MJ HUB account…</div>:<>
     {section==='home'&&<><div className="dash-welcome"><div><div className="eyebrow">YOUR MOBILE ACCOUNT</div><h1>Good to see you, {firstName}.</h1><p>Your existing MJ HUB account and wallet, in one place.</p></div><button className="primary-button" onClick={onBrowse}>Explore eSIMs <ArrowRight size={16}/></button></div>
      <div className="wallet-grid"><div className="wallet-card main-wallet"><div className="wallet-label"><Wallet size={17}/> NGN wallet</div><strong>{money(profile?.balance||0)}</strong><small>Existing MJ HUB balance</small><a href="https://www.mjhub.store/deposit.html">Add money <ArrowRight size={15}/></a></div><div className="wallet-card"><div className="wallet-label"><CreditCard size={17}/> USD wallet</div><strong>{money(profile?.balance_usd||0,'USD')}</strong><small>Existing MJ HUB USD balance</small><a href="https://www.mjhub.store/deposit.html">Manage wallet <ArrowRight size={15}/></a></div></div>
      <div className="dash-section-title"><div><h2>Your eSIMs</h2><p>Recent eSIM orders on your MJ HUB account</p></div><button className="subtle-link" onClick={()=>setSection('esims')}>View all <ArrowRight size={15}/></button></div>
      <div className="dash-list">{esims.length?esims.slice(0,3).map((x,i)=><div className="dash-row" key={x.id||i}><div className="row-icon"><Smartphone size={18}/></div><div className="row-copy"><b>{x.plan_name||'eSIM order'}</b><small>{x.carrier||'Carrier pending'} · {date(x.created_at)}</small></div><span className="status">{x.status||'Pending'}</span></div>):<div className="dash-empty"><Globe2 size={24}/><b>No eSIM orders yet</b><span>Your eSIM purchases will appear here.</span><button onClick={onBrowse}>Browse eSIMs</button></div>}</div>
      <div className="dash-section-title"><div><h2>Recent activity</h2><p>Latest wallet and purchase transactions</p></div><button className="subtle-link" onClick={()=>setSection('activity')}>View all <ArrowRight size={15}/></button></div>
      <div className="dash-list">{transactions.slice(0,4).length?transactions.slice(0,4).map((x,i)=><div className="dash-row" key={x.id||i}><div className="row-icon"><Activity size={17}/></div><div className="row-copy"><b>{x.title||x.type||'Account activity'}</b><small>{date(x.created_at)}</small></div><span className="row-amount">{x.amount||''}</span></div>):<div className="dash-empty compact">No recent activity found.</div>}</div>
     </>}
     {section==='esims'&&<><div className="dash-welcome"><div><div className="eyebrow">MOBILE CONNECTIVITY</div><h1>My eSIMs</h1><p>Track eSIM orders and activation status linked to your account.</p></div><button className="primary-button" onClick={onBrowse}>Browse plans <ArrowRight size={16}/></button></div><div className="dash-list">{esims.length?esims.map((x,i)=><div className="dash-row tall" key={x.id||i}><div className="row-icon"><Smartphone size={18}/></div><div className="row-copy"><b>{x.plan_name||'eSIM order'}</b><small>Ref: {x.order_ref||'—'} · {x.carrier||'Carrier pending'} · {date(x.created_at)}</small><small>{x.data_label||''}{x.plan_days?' · '+x.plan_days+' days':''}{x.phone_number?' · '+x.phone_number:''}</small></div><span className="status">{x.status||'Pending'}</span></div>):<div className="dash-empty">No eSIM orders found.</div>}</div></>}
     {section==='orders'&&<><div className="dash-welcome"><div><div className="eyebrow">PURCHASE HISTORY</div><h1>My orders</h1><p>Orders placed using your existing MJ HUB account.</p></div></div><div className="dash-list">{orders.length?orders.map((x,i)=><div className="dash-row tall" key={x.id||i}><div className="row-icon"><CreditCard size={18}/></div><div className="row-copy"><b>{x.product_name||'Order'}</b><small>{x.order_id||'—'} · {x.product_type||'Product'} · {date(x.created_at)}</small><small>{x.description||''}</small></div><div className="row-right"><span className="status">{x.status||'Pending'}</span><b>{money(Number(x.amount)||0)}</b></div></div>):<div className="dash-empty">No orders found on this account.</div>}</div></>}
     {section==='activity'&&<><div className="dash-welcome"><div><div className="eyebrow">WALLET HISTORY</div><h1>Activity</h1><p>Your latest account transactions.</p></div></div><div className="dash-list">{transactions.length?transactions.map((x,i)=><div className="dash-row" key={x.id||i}><div className="row-icon"><Activity size={18}/></div><div className="row-copy"><b>{x.title||x.type||'Transaction'}</b><small>{date(x.created_at)} · {x.type||'Activity'}</small></div><div className="row-right"><span className="status">{x.status||'Completed'}</span><b>{x.amount||''}</b></div></div>):<div className="dash-empty">No transactions found.</div>}</div></>}
     {section==='profile'&&<><div className="dash-welcome"><div><div className="eyebrow">ACCOUNT DETAILS</div><h1>Your profile</h1><p>Identity details linked to your existing MJ HUB account.</p></div></div><div className="profile-detail-card">{[['Full name',profile?.full_name],['Username',profile?.username],['Email',profile?.email],['Phone',profile?.phone_number],['Customer ID',profile?.customer_id],['Account ID',profile?.id]].map(([label,value])=><div key={String(label)}><small>{label}</small><b>{value||'—'}</b></div>)}</div><div className="profile-foot">For profile changes and account security, use your existing MJ HUB settings. <a href="https://www.mjhub.store/dashboard.html#profile">Open settings <ArrowRight size={14}/></a></div></>}
    </>}
   </main></div><footer className="dash-footer"><span>MJ HUB Mobile</span><span>Connected to your existing MJ HUB account</span></footer>
 </div>
}
