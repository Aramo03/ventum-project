import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { GoogleLogin, GoogleOAuthProvider } from '@react-oauth/google'
import { ArrowRight } from 'lucide-react'
import ThreadMark from '../../design/ThreadMark.jsx'
import { accountError, loginWithEmail, loginWithGoogle, registerWithEmail } from './account.js'

const clientId = String(import.meta.env.VITE_GOOGLE_CLIENT_ID || '').trim()

function GoogleSignIn({ disabled, onCredential, onFailure }) {
  const { t, i18n } = useTranslation()
  const slot = useRef(null)
  const [width, setWidth] = useState(0)
  const [unavailable, setUnavailable] = useState(!clientId)
  useEffect(() => {
    if (!slot.current) return
    const observer = new ResizeObserver(([entry]) => setWidth(Math.min(400, Math.floor(entry.contentRect.width))))
    observer.observe(slot.current)
    return () => observer.disconnect()
  }, [])

  if (unavailable) return <p className="sign-in__unavailable ds-muted">{t('account.googleUnavailable')}</p>
  return (
    <div className="sign-in__google" ref={slot} inert={disabled}>
      <p>{t('account.or')}</p>
      <GoogleOAuthProvider clientId={clientId} onScriptLoadError={() => setUnavailable(true)}>
        {width > 0 && (
          <GoogleLogin
            key={`${width}-${i18n.resolvedLanguage}`}
            onSuccess={({ credential }) => credential ? onCredential(credential) : onFailure()}
            onError={onFailure}
            useOneTap={false}
            text="continue_with"
            shape="rectangular"
            locale={document.documentElement.lang}
            width={String(width)}
          />
        )}
      </GoogleOAuthProvider>
    </div>
  )
}

export default function SignIn({ onSignedIn }) {
  const { t } = useTranslation()
  const [register, setRegister] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const lock = useRef(false)

  async function authenticate(request, fallback) {
    if (lock.current) return
    lock.current = true
    setBusy(true)
    setError('')
    try {
      onSignedIn(await request())
    } catch (failure) {
      setError(accountError(failure, fallback))
    } finally {
      lock.current = false
      setBusy(false)
    }
  }

  function submit(event) {
    event.preventDefault()
    const fields = new FormData(event.currentTarget)
    const email = fields.get('email').trim()
    const password = fields.get('password')
    if (!register) {
      authenticate(() => loginWithEmail(email, password), 'account.loginError')
      return
    }
    const confirm = fields.get('password-confirm')
    if (password !== confirm) {
      setError('account.passwordMismatch')
      return
    }
    authenticate(() => registerWithEmail({
      email, password,
      password_confirm: confirm,
      first_name: fields.get('first-name').trim(),
      last_name: fields.get('last-name').trim(),
    }), 'account.registerError')
  }

  return (
    <main className="sign-in">
      <div className="sign-in__cover" aria-hidden="true">
        <ThreadMark />
        <span>Ventum</span>
      </div>
      <section className="sign-in__sheet">
        <h1 className="ds-title">{t('account.title')}</h1>
        <div role="group" className="account-toggle" aria-label={t('account.title')}>
          {[false, true].map((create) => (
            <button key={String(create)} type="button" aria-pressed={register === create} disabled={busy}
              onClick={() => { setRegister(create); setError('') }}>
              {t(create ? 'account.createAccount' : 'account.login')}
            </button>
          ))}
        </div>
        <form className="account-form" onSubmit={submit} aria-busy={busy}>
          {register && (
            <div className="account-form__names ds-result">
              <label className="ds-label">
                {t('account.firstName')}
                <input className="ds-input" name="first-name" autoComplete="given-name" maxLength={150} />
              </label>
              <label className="ds-label">
                {t('account.lastName')}
                <input className="ds-input" name="last-name" autoComplete="family-name" maxLength={150} />
              </label>
            </div>
          )}
          <label className="ds-label">
            {t('account.email')}
            <input className="ds-input" required type="email" name="email" autoComplete="email" />
          </label>
          <label className="ds-label">
            {t('account.password')}
            <input key={String(register)} className="ds-input" name="password" required type="password"
              autoComplete={register ? 'new-password' : 'current-password'} />
          </label>
          {register && (
            <label className="ds-label ds-result">
              {t('account.passwordConfirm')}
              <input className="ds-input" name="password-confirm" required autoComplete="new-password" type="password" />
            </label>
          )}
          {error && <p role="alert" className="ds-error ds-result">{t(error)}</p>}
          <button type="submit" disabled={busy} className="ds-btn">
            {busy
              ? t(register ? 'account.creatingAccount' : 'account.signingIn')
              : t(register ? 'account.createAccount' : 'account.login')}
            <ArrowRight size={19} aria-hidden="true" />
          </button>
        </form>
        <GoogleSignIn disabled={busy}
          onCredential={(token) => authenticate(() => loginWithGoogle(token), 'account.googleInvalid')}
          onFailure={() => setError('account.googleInvalid')} />
      </section>
    </main>
  )
}
