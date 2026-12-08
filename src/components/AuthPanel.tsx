import { useEffect, useState } from 'react'
import { ArrowLeft, ArrowRight, Eye, EyeOff, LockKeyhole, Mail, ShieldCheck, UserRound } from 'lucide-react'
import { supabase } from '../lib/supabase'
import Turnstile from './Turnstile'

type Mode = 'login' | 'register' | 'forgot' | 'reset'
type Props = { initialMode?: Mode; onBack: () => void; onSignedIn: () => void }
const strongPassword = (value: string) => value.length >= 8 && /[A-Z]/.test(value) && /[a-z]/.test(value) && /\d/.test(value)

export default function AuthPanel({ initialMode = 'login', onBack, onSignedIn }: Props) {
  const [mode, setMode] = useState<Mode>(initialMode)
  const [fullName, setFullName] = useState('')
  const [username, setUsername] = useState('')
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
    const { data: listener } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'PASSWORD_RECOVERY') setMode('reset')
    })
    return () => listener.subscription.unsubscribe()
  }, [])

  const resetCaptcha = () => { setCaptcha(''); setCaptchaKey(v => v + 1) }
  const run = async (event: React.FormEvent) => {
    event.preventDefault()
    setError(''); setMessage('')
    if (!captcha) { setError('Complete the security check before continuing.'); return }
    setBusy(true)
    try {
      if (mode === 'login') {
        const identifier = email.trim()
        const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(identifier)
        let userId = ''
        if (isEmail) {
          const { data, error: authError } = await supabase.auth.signInWithPassword({
            email: identifier.toLowerCase(), password, options: { captchaToken: captcha },
          })
          if (authError) throw authError
          userId = data.user.id
        } else {
          const { data, error: invokeError } = await supabase.functions.invoke('username-auth', {
            body: { action: 'login', username: identifier, password, captchaToken: captcha },
          })
          if (invokeError) throw invokeError
          if (!data?.session?.access_token || !data?.session?.refresh_token) throw new Error(data?.error || 'Incorrect username or password.')
          const { data: sessionData, error: sessionError } = await supabase.auth.setSession({
            access_token: data.session.access_token, refresh_token: data.session.refresh_token,
          })
          if (sessionError) throw sessionError
          userId = sessionData.user?.id || ''
        }
        if (userId) {
          const { data: profile, error: profileError } = await supabase.from('profiles').select('is_banned').eq('id', userId).maybeSingle()
          if (!profileError && profile?.is_banned) {
            await supabase.auth.signOut()
            throw new Error('This MJ HUB account is restricted. Contact support if you believe this is a mistake.')
          }
        }
        onSignedIn()
      } else if (mode === 'register') {
        const cleanUsername = username.trim().toLowerCase()
        if (!fullName.trim()) throw new Error('Enter your full name.')
        if (!/^[a-z0-9_]{3,20}$/.test(cleanUsername)) throw new Error('Username must be 3–20 characters using letters, numbers and underscores.')
        if (!strongPassword(password)) throw new Error('Use at least 8 characters with uppercase, lowercase and a number.')
        if (password !== confirmPassword) throw new Error('Your passwords do not match.')
        const { data: check, error: checkError } = await supabase.functions.invoke('username-auth', { body: { action: 'check', username: cleanUsername } })
        if (checkError || typeof check?.available !== 'boolean') throw new Error('We could not verify username availability. Try again.')
        if (!check.available) throw new Error('That username is already taken.')
        const { data, error: signUpError } = await supabase.auth.signUp({
          email: email.trim().toLowerCase(), password,
          options: {
            data: { full_name: fullName.trim(), username: cleanUsername, phone_number: phone.trim() },
            emailRedirectTo: window.location.origin + '/?verified=1',
            captchaToken: captcha,
          },
        })
        if (signUpError) throw signUpError
        if (data.session) onSignedIn()
        else setMessage('Account created. Check your email and verify your address before signing in.')
      } else if (mode === 'forgot') {
        const { error: resetError } = await supabase.auth.resetPasswordForEmail(email.trim(), {
          redirectTo: window.location.origin + '/?type=recovery',
          captchaToken: captcha,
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

  const googleLogin = async () => {
    setError(''); setBusy(true)
    const { error: oauthError } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: window.location.origin + '/?oauth=google', queryParams: { prompt: 'select_account' } },
    })
    if (oauthError) { setError(oauthError.message); setBusy(false) }
  }

  const title = mode === 'login' ? 'Welcome back' : mode === 'register' ? 'Create your account' : mode === 'forgot' ? 'Reset your password' : 'Choose a new password'
  const subtitle = mode === 'login' ? 'Sign in with your MJ HUB email or username.' : mode === 'register' ? 'Your existing MJ HUB account works here.' : mode === 'forgot' ? 'We will send a secure reset link to your email.' : 'Set a new password for your MJ HUB account.'

  return <main className="auth-page">
    <div className="auth-top"><button className="back-icon" onClick={onBack}><ArrowLeft size={18}/> Back</button><span className="secure-label"><ShieldCheck size={15}/> Secure account access</span></div>
    <section className="auth-card">
      <div className="auth-symbol"><LockKeyhole size={23}/></div>
      <div className="eyebrow">MJ HUB MOBILE ACCOUNT</div>
      <h1>{title}</h1><p className="auth-subtitle">{subtitle}</p>
      <form onSubmit={run}>
        {mode === 'register' && <>
          <label>Full name</label><div className="auth-input"><UserRound size={17}/><input value={fullName} onChange={e=>setFullName(e.target.value)} autoComplete="name" placeholder="Your full name" required/></div>
          <label>Username</label><div className="auth-input"><UserRound size={17}/><input value={username} onChange={e=>setUsername(e.target.value)} autoComplete="username" autoCapitalize="none" placeholder="Choose a username" required/></div>
          <label>Phone number</label><div className="auth-input"><input value={phone} onChange={e=>setPhone(e.target.value)} autoComplete="tel" placeholder="+234..."/></div>
        </>}
        {(mode === 'login' || mode === 'register' || mode === 'forgot') && <>
          <label>{mode === 'login' ? 'Email or username' : 'Email address'}</label><div className="auth-input"><Mail size={17}/><input value={email} onChange={e=>setEmail(e.target.value)} type={mode === 'login' ? 'text' : 'email'} autoComplete="username" autoCapitalize="none" placeholder={mode === 'login' ? 'Email address or username' : 'you@example.com'} required/></div>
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
        <button className="primary-button auth-submit" disabled={busy}>{busy?'Please wait…':mode==='login'?'Sign in':mode==='register'?'Create account':mode==='forgot'?'Send reset link':'Update password'} <ArrowRight size={16}/></button>
      </form>
      {mode==='login'&&<><button className="google-button" disabled={busy} onClick={googleLogin}>Continue with Google</button><div className="auth-links"><button onClick={()=>{setMode('forgot');setError('');setMessage('');resetCaptcha()}}>Forgot password?</button><button onClick={()=>{setMode('register');setError('');setMessage('');resetCaptcha()}}>Create account</button></div></>}
      {mode==='register'&&<div className="auth-links centered"><button onClick={()=>{setMode('login');setError('');setMessage('');resetCaptcha()}}>Already have an account? Sign in</button></div>}
      {(mode==='forgot'||mode==='reset')&&<div className="auth-links centered"><button onClick={()=>{setMode('login');setError('');setMessage('');resetCaptcha()}}>Back to sign in</button></div>}
      <p className="auth-footnote">Same MJ HUB credentials · Same NGN and USD wallet. This is a separate website, so sign in once on this domain.</p>
    </section>
  </main>
}
