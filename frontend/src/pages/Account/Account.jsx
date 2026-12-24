import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { LogOut } from 'lucide-react'
import { AUTH_CHANGED_EVENT } from '../../api/client.js'
import { rememberPayment } from '../Cart/cart.js'
import { fetchCurrentUser, formatOrderDate, logout, safeReturnPath } from './account.js'
import SignIn from './SignIn.jsx'
import Settings from './Settings.jsx'
import Orders from './Orders.jsx'
import './account.css'

function Profile({ user, onSaved }) {
  const { t, i18n } = useTranslation()
  const [settings, setSettings] = useState(false)
  const name = [user.first_name, user.last_name].filter(Boolean).join(' ')
  return (
    <main className="profile ds-wrap ds-section">
      <header className="profile__identity">
        <div>
          <p className="ds-kicker">{t('account.title')}</p>
          <h1 className="ds-title">{name || user.email}</h1>
          {name && <p>{user.email}</p>}
          {user.date_joined && (
            <p>{t('account.memberSince', { date: formatOrderDate(user.date_joined, i18n.resolvedLanguage) })}</p>
          )}
        </div>
        <button className="ds-link ds-hit" type="button" onClick={logout}>
          <LogOut size={18} aria-hidden="true" />{t('account.logout')}
        </button>
      </header>
      <section className="profile__body">
        <div className="account-toggle" role="group" aria-label={t('account.title')}>
          <button type="button" aria-pressed={!settings} onClick={() => setSettings(false)}>{t('account.ordersTitle')}</button>
          <button type="button" aria-pressed={settings} onClick={() => setSettings(true)}>{t('account.settings')}</button>
        </div>
        {settings ? <Settings user={user} onSaved={onSaved} /> : <Orders />}
      </section>
    </main>
  )
}

export default function Account() {
  const { t } = useTranslation()
  const location = useLocation()
  const navigate = useNavigate()
  const [session, setSession] = useState({ loading: true })
  const [attempt, setAttempt] = useState(0)
  useEffect(() => {
    let active = true
    function sessionChanged() {
      if (localStorage.getItem('ventum_access_token')) return
      rememberPayment(null)
      setSession({})
    }
    window.addEventListener(AUTH_CHANGED_EVENT, sessionChanged)
    if (!localStorage.getItem('ventum_access_token')) {
      setSession({})
    } else {
      setSession({ loading: true })
      fetchCurrentUser()
        .then((user) => { if (active) setSession({ user }) })
        .catch((error) => {
          if (!active) return
          if (error.response?.status === 401) logout()
          else setSession({ failed: true })
        })
    }
    return () => {
      active = false
      window.removeEventListener(AUTH_CHANGED_EVENT, sessionChanged)
    }
  }, [attempt])

  function signedIn(user) {
    setSession({ user })
    const returnTo = safeReturnPath(location.state?.from)
    if (returnTo) navigate(returnTo)
  }

  if (session.loading || session.failed) {
    return (
      <main className="ds-wrap ds-message">
        <h1 className="ds-title">{t('account.title')}</h1>
        {session.loading ? <p role="status">{t('account.loading')}</p> : (
          <>
            <p role="alert">{t('account.profileError')}</p>
            <button type="button" className="ds-btn" onClick={() => setAttempt(attempt + 1)}>{t('account.retry')}</button>
          </>
        )}
      </main>
    )
  }
  if (!session.user) return <SignIn onSignedIn={signedIn} />
  return <Profile user={session.user} onSaved={(user) => setSession({ user })} />
}
