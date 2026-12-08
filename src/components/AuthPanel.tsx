import { useEffect, useState } from 'react'
import { ArrowLeft, ArrowRight, Eye, EyeOff, LockKeyhole, Mail, ShieldCheck, UserRound } from 'lucide-react'
import { isSupabaseConfigured, supabase } from '../lib/supabase'
import Turnstile from './Turnstile'

type Mode = 'login' | 'register' | 'forgot' | 'reset'
type Props = { initialMode?: Mode; onBack: () => void; onSignedIn: () => void }
const strongPassword = (value: string) => value.length >= 8 && /[A-Z]/.test(value) && /[a-z]/.test(value) && /\d/.test(value)

export default function AuthPanel({ initialMode = 'login', onBack, onSignedIn }: Props) {
  const [mode, setMode] = useState<Mode>(initialMode)
  const [fullName, setFullName] = useState('')
  const [phone, setPhone] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [captcha, setCaptcha] = useState('')
  const [captchaKey, setCaptchaKey] = useState(0)
  const [showPassword, setShowPassword] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  useEffect(() => {
    const { data: listener } = supabase.auth.onAuthStateChange(event => {
      if (event === 'PASSWORD_RECOVERY') setMode('reset')
    })
    return () => listener.subscription.unsubscribe()
  }, [])

  const resetCaptcha = () => { setCaptcha(''); setCaptchaKey(v => v + 1) }
  const run = async (event: React.FormEvent) => {
    event.preventDefault()
    setError(''); setMessage('')
    if (!isSupabaseConfigured) {
      setError('MJ HUB Mobile authentication is not configured yet. Its dedicated Supabase project must be connected first.')
      return
    }
    if (import.meta.env.VITE_TURNSTILE_SITE_KEY && !captcha) {
      setError('Complete the security check before continuing.')
      return
    }
    setBusy(true)
    try {
      const captchaOptions = captcha ? { captchaToken: captcha } : undefined
      if (mode === 'login') {
        const { data, error: authError } = await supabase.auth.signInWithPassword({
          email: email.trim().toLowerCase(), password,
          ...(captchaOptions ? { options: captchaOptions } : {}),
        })
        if (authError) throw authError
        const { data: profile, error: profileError } = await supabase
          .from('mobile_profiles').select('user_id').eq('user_id', data.user.id).maybeSingle()
        if (profileError || !profile) {
          await supabase.auth.signOut()
          throw new Error('No MJ HUB Mobile account was found for this login. Create a new Mobile account first.')
        }
        onSignedIn()
      } else if (mode === 'register') {
        if (!fullName.trim()) throw new Error('Enter your full name.')
        if (!strongPassword(password)) throw new Error('Use at least 8 characters with uppercase, lowercase and a number.')
        if (password !== confirmPassword) throw new Error('Your passwords do not match.')
        const { data, error: signUpError } = await supabase.auth.signUp({
          email: email.trim().toLowerCase(), password,
          options: {
            data: { full_name: fullName.trim(), phone_number: phone.trim() },
            emailRedirectTo: window.location.origin + '/?verified=1',
            ...(captchaOptions ? { captchaToken: captcha } : {}),
          },
        })
        if (signUpError) throw signUpError
        if (data.session) onSignedIn()
        else setMessage('Mobile account created. Check your email to verify your address, then sign in.')
      } else if (mode === 'forgot') {
        const { error: resetError } = await supabase.auth.resetPasswordForEmail(email.trim().toLowerCase(), {
          redirectTo: window.location.origin + '/?type=recovery',
          ...(captchaOptions ? { captchaToken: captcha } : {}),
        })
        if (resetError) throw resetError
        setMessage('If an account exists for that email, password reset instructions have been sent.')
      } else {
        if (!strongPassword(password)) throw new Error('Use at least 8 characters with uppercase, lowercase and a number.')
        if (password !== confirmPassword) throw new Error('Your passwords do not match.')
        const { error: updateError } = await supabase.auth.updateUser({ password })
        if (updateError) throw updateError
        setMessage('Password updated. You can now sign in.')
        setMode('login'); setPassword(''); setConfirmPassword('')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong. Try again.')
      resetCaptcha()
    } finally { setBusy(false) }
  }

  const title = mode === 'login' ? 'Welcome back' : mode === 'register' ? 'Create your account' : mode === 'forgot' ? 'Reset your password' : 'Choose a new password'
  const subtitle = mode === 'login' ? 'Sign in to your separate MJ HUB Mobile account.' : mode === 'register' ? 'Create a new account just for MJ HUB Mobile.' : mode === 'forgot' ? 'We will send a secure reset link to your email.' : 'Set a new password for your Mobile account.'

  return <main className="auth-page">
    <div className="auth-top"><button className="back-icon" onClick={onBack}><ArrowLeft size={18}/> Back</button><span className="secure-label"><ShieldCheck size={15}/> Secure account access</span></div>
    <section className="auth-card">
      <div className="auth-symbol"><LockKeyhole size={23}/></div>
      <div className="eyebrow">MJ HUB MOBILE ACCOUNT</div>
      <h1>{title}</h1><p className="auth-subtitle">{subtitle}</p>
      {!isSupabaseConfigured && <div className="auth-alert error">Dedicated Mobile authentication is awaiting its own Supabase project. No MJ HUB credentials are used here.</div>}
      <form onSubmit={run}>
        {mode === 'register' && <>
          <label>Full name</label><div className="auth-input"><UserRound size={17}/><input value={fullName} onChange={e=>setFullName(e.target.value)} autoComplete="name" placeholder="Your full name" required/></div>
          <label>Phone number <span className="optional">Optional</span></label><div className="auth-input"><input value={phone} onChange={e=>setPhone(e.target.value)} autoComplete="tel" placeholder="+234..."/></div>
        </>}
        {(mode === 'login' || mode === 'register' || mode === 'forgot') && <>
          <label>Email address</label><div className="auth-input"><Mail size={17}/><input value={email} onChange={e=>setEmail(e.target.value)} type="email" autoComplete="email" autoCapitalize="none" placeholder="you@example.com" required/></div>
        </>}
        {(mode === 'login' || mode === 'register' || mode === 'reset') && <>
          <label>{mode === 'reset' ? 'New password' : 'Password'}</label><div className="auth-input"><LockKeyhole size={17}/><input value={password} onChange={e=>setPassword(e.target.value)} type={showPassword?'text':'password'} autoComplete={mode==='login'?'current-password':'new-password'} placeholder="At least 8 characters" required/><button type="button" className="show-password" onClick={()=>setShowPassword(!showPassword)} aria-label="Toggle password visibility">{showPassword?<EyeOff size={17}/>:<Eye size={17}/>}</button></div>
        </>}
        {(mode === 'register' || mode === 'reset') && <>
          <label>Confirm password</label><div className="auth-input"><LockKeyhole size={17}/><input value={confirmPassword} onChange={e=>setConfirmPassword(e.target.value)} type="password" autoComplete="new-password" placeholder="Re-enter password" required/></div>
        </>}
        <Turnstile key={captchaKey} onToken={setCaptcha}/>
        {error&&<div className="auth-alert error" role="alert">{error}</div>}
        {message&&<div className="auth-alert success" role="status">{message}</div>}
        <button className="primary-button auth-submit" disabled={busy}>{busy?'Please wait…':mode==='login'?'Sign in':mode==='register'?'Create Mobile account':mode==='forgot'?'Send reset link':'Update password'} <ArrowRight size={16}/></button>
      </form>
      {mode==='login'&&<div className="auth-links"><button onClick={()=>{setMode('forgot');setError('');setMessage('');resetCaptcha()}}>Forgot password?</button><button onClick={()=>{setMode('register');setError('');setMessage('');resetCaptcha()}}>Create account</button></div>}
      {mode==='register'&&<div className="auth-links centered"><button onClick={()=>{setMode('login');setError('');setMessage('');resetCaptcha()}}>Already have a Mobile account? Sign in</button></div>}
      {(mode==='forgot'||mode==='reset')&&<div className="auth-links centered"><button onClick={()=>{setMode('login');setError('');setMessage('');resetCaptcha()}}>Back to sign in</button></div>}
      <p className="auth-footnote">Independent Mobile login, wallet and eSIM history. Your MJ HUB account is not carried over.</p>
    </section>
  </main>
}
