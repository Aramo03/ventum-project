import { useCallback, useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { GoogleLogin, GoogleOAuthProvider } from '@react-oauth/google'
import {
  fetchCurrentUser,
  fetchOrderDetails,
  fetchOrders,
  loginWithEmail,
  loginWithGoogle,
  logout,
  registerWithEmail,
  safeReturnPath,
} from './account.js'
import './account.css'

const googleClientId = String(import.meta.env.VITE_GOOGLE_CLIENT_ID || '').trim()

const CODE_KEYS = {
  email_taken: 'account.emailTaken',
  password_mismatch: 'account.passwordMismatch',
  invalid_password: 'account.invalidPassword',
  google_unavailable: 'account.googleUnavailable',
  google_invalid: 'account.googleInvalid',
  google_email_unverified: 'account.googleEmailUnverified',
}

function GoogleMark() {
  return (
    <svg className="account-google-mark" viewBox="0 0 18 18" aria-hidden="true">
      <path fill="#4285F4" d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844a4.14 4.14 0 0 1-1.796 2.716v2.259h2.908c1.702-1.567 2.684-3.875 2.684-6.615z" />
      <path fill="#34A853" d="M9 18c2.43 0 4.467-.806 5.956-2.184l-2.908-2.259c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A8.997 8.997 0 0 0 9 18z" />
      <path fill="#FBBC05" d="M3.964 10.706A5.41 5.41 0 0 1 3.682 9c0-.593.102-1.17.282-1.706V4.962H.957A8.996 8.996 0 0 0 0 9c0 1.452.348 2.827.957 4.038l3.007-2.332z" />
      <path fill="#EA4335" d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0A8.997 8.997 0 0 0 .957 4.962L3.964 7.294C4.672 5.163 6.656 3.58 9 3.58z" />
    </svg>
  )
}

function messageFor(error, t, fallbackKey) {
  const code = error.response?.data?.code
  const messages = error.response?.data?.messages
  if (
    code === 'invalid_password'
    && Array.isArray(messages)
    && messages.some((item) => typeof item === 'string' && item.trim())
  ) {
    return messages.filter((item) => typeof item === 'string' && item.trim()).join(' ')
  }
  if (code && CODE_KEYS[code]) return t(CODE_KEYS[code])
  if (error.response?.status === 401) return t('account.invalidCredentials')
  return t(fallbackKey)
}

function AccountScreen() {
  const { t } = useTranslation()
  const location = useLocation()
  const navigate = useNavigate()
  const [user, setUser] = useState(null)
  const [mode, setMode] = useState('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [passwordConfirm, setPasswordConfirm] = useState('')
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [checkingSession, setCheckingSession] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [loadError, setLoadError] = useState(false)
  const [formError, setFormError] = useState('')
  const slotRef = useRef(null)
  const [slotWidth, setSlotWidth] = useState(0)
  const [orders, setOrders] = useState([])
  const [ordersLoading, setOrdersLoading] = useState(false)
  const [ordersError, setOrdersError] = useState(false)
  const [selectedOrder, setSelectedOrder] = useState(null)
  const [orderDetails, setOrderDetails] = useState(null)
  const [orderLoading, setOrderLoading] = useState(false)
  const [orderError, setOrderError] = useState(false)
  const orderRowRefs = useRef(new Map())
  const orderRequestId = useRef(0)

  const loadOrders = useCallback(async () => {
    setOrdersLoading(true)
    setOrdersError(false)
    try {
      const data = await fetchOrders()
      const list = Array.isArray(data) ? data : (data?.results ?? data?.orders ?? [])
      setOrders(Array.isArray(list) ? list : [])
    } catch (error) {
      if (error.response?.status === 401) {
        logout()
        setUser(null)
      } else {
        setOrdersError(true)
      }
    } finally {
      setOrdersLoading(false)
    }
  }, [])

  useEffect(() => {
    if (user) loadOrders()
    else setOrders([])
  }, [user, loadOrders])

  const openOrder = useCallback(async (billNo) => {
    const requestId = ++orderRequestId.current
    setSelectedOrder(billNo)
    setOrderDetails(null)
    setOrderError(false)
    setOrderLoading(true)
    try {
      const details = await fetchOrderDetails(billNo)
      if (requestId === orderRequestId.current) setOrderDetails(details)
    } catch (error) {
      if (requestId !== orderRequestId.current) return
      if (error.response?.status === 401) {
        logout()
        setUser(null)
      } else {
        setOrderError(true)
      }
    } finally {
      if (requestId === orderRequestId.current) setOrderLoading(false)
    }
  }, [])

  const closeOrder = useCallback(() => {
    const billNo = selectedOrder
    orderRequestId.current += 1
    setSelectedOrder(null)
    setOrderDetails(null)
    if (billNo) requestAnimationFrame(() => orderRowRefs.current.get(billNo)?.focus())
  }, [selectedOrder])

  useEffect(() => {
    if (!selectedOrder) return undefined
    const onKeyDown = (event) => {
      if (event.key === 'Escape') closeOrder()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [selectedOrder, closeOrder])

  useEffect(() => {
    let active = true

    fetchCurrentUser()
      .then((currentUser) => {
        if (active) setUser(currentUser)
      })
      .catch((error) => {
        if (!active) return
        if (error.response?.status === 401) {
          logout()
        } else {
          setLoadError(true)
        }
      })
      .finally(() => {
        if (active) setCheckingSession(false)
      })

    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    if (!googleClientId) return undefined
    const node = slotRef.current
    if (!node) return undefined
    const update = () => setSlotWidth(Math.round(node.getBoundingClientRect().width))
    update()
    const observer = new ResizeObserver(update)
    observer.observe(node)
    return () => observer.disconnect()
  }, [checkingSession, loadError, user])

  function finish(currentUser) {
    setUser(currentUser)
    setPassword('')
    setPasswordConfirm('')
    const next = safeReturnPath(location.state?.from)
    if (next) navigate(next)
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setFormError('')
    setIsSubmitting(true)

    try {
      const currentUser = mode === 'register'
        ? await registerWithEmail({
          email: email.trim(),
          password,
          password_confirm: passwordConfirm,
          first_name: firstName.trim(),
          last_name: lastName.trim(),
        })
        : await loginWithEmail(email.trim(), password)
      finish(currentUser)
    } catch (error) {
      setFormError(
        messageFor(
          error,
          t,
          mode === 'register' ? 'account.registerError' : 'account.loginError',
        ),
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  async function handleGoogle(credential) {
    setFormError('')
    setIsSubmitting(true)
    try {
      finish(await loginWithGoogle(credential))
    } catch (error) {
      setFormError(messageFor(error, t, 'account.googleInvalid'))
    } finally {
      setIsSubmitting(false)
    }
  }

  function handleLogout() {
    logout()
    setUser(null)
    setFormError('')
    setSelectedOrder(null)
  }

  return (
    <main className="account-page">
      <section className="vt-panel" aria-labelledby="account-title">
        <div className="vt-type">
          <p className="vt-eyebrow">{t('brand')}</p>
          <h1 id="account-title">{t('account.title')}</h1>
        </div>

        {checkingSession && (
          <p className="vt-status" role="status">
            {t('account.loading')}
          </p>
        )}

        {!checkingSession && loadError && (
          <>
            <p className="vt-status vt-status--error ds-result" role="alert">
              {t('account.profileError')}
            </p>
            <button
              className="vt-button vt-button--ghost ds-hit"
              onClick={() => window.location.reload()}
              type="button"
            >
              {t('account.retry')}
            </button>
          </>
        )}

        {!checkingSession && !loadError && user && (
          <div className="account-profile">
            <p className="vt-status vt-status--ok">{t('account.signedInAs')}</p>
            <dl>
              <div>
                <dt>{t('account.email')}</dt>
                <dd>{user.email}</dd>
              </div>
              {(user.first_name || user.last_name) && (
                <div>
                  <dt>{t('account.name')}</dt>
                  <dd>{[user.first_name, user.last_name].filter(Boolean).join(' ')}</dd>
                </div>
              )}
            </dl>

            <section className="account-orders" aria-labelledby="account-orders-title">
              <h2 id="account-orders-title">{t('account.ordersTitle')}</h2>
              <div className="account-order-summary ds-swap">
                <div><span>{t('account.orderAll')}</span><strong>{orders.length}</strong></div>
                <div><span>{t('account.orderPending')}</span><strong>{orders.filter((order) => order.status === 'pending').length}</strong></div>
                <div><span>{t('account.orderPaid')}</span><strong>{orders.filter((order) => order.status === 'paid').length}</strong></div>
                <div><span>{t('account.paidSum')}</span><strong>{orders.filter((order) => order.status === 'paid').reduce((sum, order) => sum + (Number(order.amount) || 0), 0)} {t('checkout.currency')}</strong></div>
              </div>

              {ordersLoading && (
                <div className="account-order-skeleton ds-skeleton" role="status" aria-label={t('account.ordersLoading')}>
                  <span /><span /><span />
                </div>
              )}
              {ordersError && (
                <div className="account-orders-message ds-result" role="alert">
                  <p>{t('account.ordersError')}</p>
                  <button className="vt-button ds-hit" onClick={loadOrders} type="button">{t('account.retry')}</button>
                </div>
              )}
              {!ordersLoading && !ordersError && orders.length === 0 && (
                <p className="account-orders-message ds-result">{t('account.ordersEmpty')}</p>
              )}
              {!ordersLoading && !ordersError && orders.length > 0 && (
                <ul className="account-order-list ds-swap">
                  {orders.map((order) => (
                    <li key={order.bill_no}>
                      <button
                        className="account-order-row ds-hit"
                        aria-label={t('account.orderOpen', { bill: order.bill_no })}
                        ref={(node) => node ? orderRowRefs.current.set(order.bill_no, node) : orderRowRefs.current.delete(order.bill_no)}
                        onClick={() => openOrder(order.bill_no)}
                        type="button"
                      >
                        <span><strong>{order.bill_no}</strong><small>{order.status === 'paid' ? t('account.orderPaid') : t('account.orderPending')}</small></span>
                        <span>{order.amount} {t('checkout.currency')}</span>
                        <span aria-hidden="true">→</span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}

              {selectedOrder && (
                <section className="account-order-detail ds-result" aria-labelledby="account-order-detail-title">
                  <div className="account-order-detail__heading">
                    <h3 id="account-order-detail-title">{selectedOrder}</h3>
                    <button className="vt-button vt-button--ghost ds-hit" onClick={closeOrder} type="button">{t('account.orderClose')}</button>
                  </div>
                  {orderLoading && <p role="status">{t('account.ordersLoading')}</p>}
                  {orderError && (
                    <div role="alert">
                      <p>{t('account.ordersError')}</p>
                      <button className="vt-button ds-hit" onClick={() => openOrder(selectedOrder)} type="button">{t('account.retry')}</button>
                    </div>
                  )}
                  {orderDetails && (
                    <>
                      <p>{orderDetails.status === 'paid' ? t('account.orderPaid') : t('account.orderPending')} · {orderDetails.amount} {t('checkout.currency')}</p>
                      <ul className="account-order-lines">
                        {(orderDetails.items ?? []).map((item, index) => (
                          <li key={`${item.sku ?? index}-${index}`}>
                            <span><strong>{item.name}</strong><small>{item.sku} · {t('account.lineQty', { count: item.qty })}</small></span>
                            <strong>{item.line_total} {t('checkout.currency')}</strong>
                          </li>
                        ))}
                      </ul>
                    </>
                  )}
                </section>
              )}
            </section>
            <button className="vt-button ds-hit" onClick={handleLogout} type="button">
              {t('account.logout')}
            </button>
          </div>
        )}

        {!checkingSession && !loadError && !user && (
          <div className="account-guest">
            <div className="account-google">
              <p className="account-google-line">{t('account.googleSignIn')}</p>
              <div
                className={isSubmitting ? 'account-google-slot is-busy' : 'account-google-slot'}
                ref={slotRef}
              >
                <button
                  type="button"
                  className="account-google-button ds-hit"
                  disabled={isSubmitting}
                  aria-hidden={googleClientId ? true : undefined}
                  tabIndex={googleClientId ? -1 : 0}
                  onClick={() => {
                    if (!googleClientId) setFormError(t('account.googleUnavailable'))
                  }}
                >
                  <GoogleMark />
                  Google
                </button>
                {googleClientId && slotWidth > 0 && (
                  <div className="account-google-hit">
                    <div
                      className="account-google-scale"
                      style={{
                        width: Math.min(400, Math.max(200, slotWidth)),
                        transform: `scaleX(${slotWidth / Math.min(400, Math.max(200, slotWidth))}) scaleY(${44 / 40})`,
                      }}
                    >
                      <GoogleLogin
                        onSuccess={(response) => {
                          if (response?.credential) handleGoogle(response.credential)
                          else setFormError(t('account.googleInvalid'))
                        }}
                        onError={() => setFormError(t('account.googleInvalid'))}
                        useOneTap={false}
                        text="continue_with"
                        shape="rectangular"
                        width={String(Math.min(400, Math.max(200, slotWidth)))}
                      />
                    </div>
                  </div>
                )}
              </div>
              <p className="account-or">{t('account.or')}</p>
            </div>

            <div className="account-modes" role="tablist" aria-label={t('account.title')}>
              <button
                type="button"
                className={mode === 'login' ? 'vt-button ds-hit' : 'vt-button vt-button--ghost ds-hit'}
                aria-selected={mode === 'login'}
                onClick={() => {
                  setMode('login')
                  setFormError('')
                }}
              >
                {t('account.login')}
              </button>
              <button
                type="button"
                className={mode === 'register' ? 'vt-button ds-hit' : 'vt-button vt-button--ghost ds-hit'}
                aria-selected={mode === 'register'}
                onClick={() => {
                  setMode('register')
                  setFormError('')
                }}
              >
                {t('account.createAccount')}
              </button>
            </div>

            <form className="account-form" onSubmit={handleSubmit}>
              <p className="vt-lead">
                {mode === 'register' ? t('account.registerPrompt') : t('account.loginPrompt')}
              </p>
              {mode === 'register' && (
                <>
                  <label className="vt-field">
                    <span>{t('account.firstName')}</span>
                    <input
                      autoComplete="given-name"
                      name="given-name"
                      onChange={(event) => setFirstName(event.target.value)}
                      type="text"
                      value={firstName}
                    />
                  </label>
                  <label className="vt-field">
                    <span>{t('account.lastName')}</span>
                    <input
                      autoComplete="family-name"
                      name="family-name"
                      onChange={(event) => setLastName(event.target.value)}
                      type="text"
                      value={lastName}
                    />
                  </label>
                </>
              )}
              <label className="vt-field">
                <span>{t('account.email')}</span>
                <input
                  autoComplete="email"
                  name="email"
                  onChange={(event) => setEmail(event.target.value)}
                  required
                  type="email"
                  value={email}
                />
              </label>
              <label className="vt-field">
                <span>{t('account.password')}</span>
                <input
                  autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
                  name="password"
                  onChange={(event) => setPassword(event.target.value)}
                  required
                  type="password"
                  value={password}
                />
              </label>
              {mode === 'register' && (
                <label className="vt-field">
                  <span>{t('account.passwordConfirm')}</span>
                  <input
                    autoComplete="new-password"
                    name="password-confirm"
                    onChange={(event) => setPasswordConfirm(event.target.value)}
                    required
                    type="password"
                    value={passwordConfirm}
                  />
                </label>
              )}
              {formError && (
                <p className="vt-status vt-status--error ds-result" role="alert">
                  {formError}
                </p>
              )}
              <button className="vt-button ds-hit" disabled={isSubmitting} type="submit">
                {isSubmitting
                  ? t(mode === 'register' ? 'account.creatingAccount' : 'account.signingIn')
                  : t(mode === 'register' ? 'account.createAccount' : 'account.login')}
              </button>
            </form>
          </div>
        )}
      </section>
    </main>
  )
}

export default function Account() {
  if (!googleClientId) return <AccountScreen />
  return (
    <GoogleOAuthProvider clientId={googleClientId}>
      <AccountScreen />
    </GoogleOAuthProvider>
  )
}
