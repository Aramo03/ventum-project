import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { GoogleLogin, GoogleOAuthProvider } from '@react-oauth/google'
import { LANGUAGES } from '../../components/Header/header.js'
import CashReceipt from '../../components/CashReceipt/CashReceipt.jsx'
import { isCashOrder } from '../../components/CashReceipt/cashReceipt.js'
import { confirmCashOrderCheckout } from '../Cart/cart.js'
import Motifs from '../../design/Motifs.jsx'
import {
  fetchCurrentUser,
  cancelOrder,
  changePassword,
  fetchOrderDetails,
  fetchOrders,
  loginWithEmail,
  loginWithGoogle,
  logout,
  registerWithEmail,
  safeReturnPath,
  updateProfile,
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
  current_password_invalid: 'account.currentPasswordInvalid',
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

function displayName(user) {
  return [user?.first_name, user?.last_name].filter(Boolean).join(' ').trim()
}

function initials(user) {
  const name = displayName(user)
  if (name) {
    return name
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0])
      .join('')
      .toUpperCase()
  }
  const email = String(user?.email || '').trim()
  return (email[0] || 'V').toUpperCase()
}

function money(value) {
  const number = Number(value)
  if (!Number.isFinite(number)) return '0.00'
  return number.toFixed(2)
}

function formatWhen(value, language) {
  if (!value) return ''
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  return new Intl.DateTimeFormat(language || 'en', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date)
}

function formatDay(value, language) {
  if (!value) return ''
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  return new Intl.DateTimeFormat(language || 'en', { dateStyle: 'long' }).format(date)
}

function orderStatusLabel(status, t) {
  if (status === 'paid') return t('account.orderPaid')
  if (status === 'cancelled') return t('account.orderCancelled')
  return t('account.orderPending')
}

function orderStatusClass(status) {
  if (status === 'paid') return 'account-badge account-badge--paid'
  if (status === 'cancelled') return 'account-badge account-badge--cancelled'
  return 'account-badge'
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
  const { t, i18n } = useTranslation()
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
  const [cancelArmed, setCancelArmed] = useState(false)
  const [cancelling, setCancelling] = useState(false)
  const [cancelError, setCancelError] = useState(false)
  const [receiptOrder, setReceiptOrder] = useState(null)
  const [cashChecks, setCashChecks] = useState({})
  const [confirmingBill, setConfirmingBill] = useState('')
  const orderRowRefs = useRef(new Map())
  const orderRequestId = useRef(0)
  const [historyOpen, setHistoryOpen] = useState(false)
  const [ordersReady, setOrdersReady] = useState(false)
  const [openSetting, setOpenSetting] = useState('')
  const [profileFirst, setProfileFirst] = useState('')
  const [profileLast, setProfileLast] = useState('')
  const [profileSaving, setProfileSaving] = useState(false)
  const [profileNotice, setProfileNotice] = useState('')
  const [profileNoticeError, setProfileNoticeError] = useState(false)
  const [currentPassword, setCurrentPassword] = useState('')
  const [nextPassword, setNextPassword] = useState('')
  const [nextPasswordConfirm, setNextPasswordConfirm] = useState('')
  const [passwordSaving, setPasswordSaving] = useState(false)
  const [passwordNotice, setPasswordNotice] = useState('')
  const [passwordNoticeError, setPasswordNoticeError] = useState(false)
  const [newsletterSaving, setNewsletterSaving] = useState(false)
  const [newsletterNotice, setNewsletterNotice] = useState('')
  const [newsletterNoticeError, setNewsletterNoticeError] = useState(false)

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
      setOrdersReady(true)
    }
  }, [])

  useEffect(() => {
    setProfileFirst(user?.first_name || '')
    setProfileLast(user?.last_name || '')
  }, [user])

  useEffect(() => {
    if (!user) {
      setOrders([])
      setOrdersReady(false)
      setHistoryOpen(false)
      setOpenSetting('')
      return
    }
    loadOrders()
  }, [user, loadOrders])

  const openOrder = useCallback(async (billNo) => {
    const requestId = ++orderRequestId.current
    setSelectedOrder(billNo)
    setOrderDetails(null)
    setOrderError(false)
    setCancelArmed(false)
    setCancelError(false)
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
    setCancelArmed(false)
    setCancelError(false)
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

  async function handleCancel(billNo) {
    setCancelling(true)
    setCancelError(false)
    try {
      const updated = await cancelOrder(billNo)
      setOrderDetails(updated)
      setOrders((current) => current.map((order) => (
        order.bill_no === billNo ? { ...order, status: updated.status } : order
      )))
      setCancelArmed(false)
      if (receiptOrder?.bill_no === billNo) setReceiptOrder(null)
    } catch (error) {
      if (error.response?.status === 401) {
        logout()
        setUser(null)
      } else {
        setCancelError(true)
      }
    } finally {
      setCancelling(false)
    }
  }

  async function confirmCash(order) {
    if (!isCashOrder(order) || cashChecks[order.bill_no]?.checkedAt || confirmingBill) return
    setConfirmingBill(order.bill_no)
    try {
      const result = await confirmCashOrderCheckout(order.bill_no)
      if (!isCashOrder(result)) return
      setOrders((current) => current.filter((item) => item.bill_no !== order.bill_no))
      if (selectedOrder === order.bill_no) {
        orderRequestId.current += 1
        setSelectedOrder(null)
        setOrderDetails(null)
        setCancelArmed(false)
        setCancelError(false)
      }
      setReceiptOrder(null)
    } catch (error) {
      if (error.response?.status === 401) {
        logout()
        setUser(null)
      }
    } finally {
      setConfirmingBill('')
    }
  }

  function handleLogout() {
    logout()
    setUser(null)
    setFormError('')
    setSelectedOrder(null)
    setReceiptOrder(null)
    setCashChecks({})
    setConfirmingBill('')
    setCancelArmed(false)
    setCancelError(false)
    setHistoryOpen(false)
    setOpenSetting('')
    setOrders([])
    setOrdersReady(false)
  }

  function toggleHistory() {
    if (historyOpen) {
      closeOrder()
      setHistoryOpen(false)
      return
    }
    setHistoryOpen(true)
  }

  function toggleSetting(id) {
    setOpenSetting((current) => (current === id ? '' : id))
  }

  async function saveProfile(event) {
    event.preventDefault()
    setProfileSaving(true)
    setProfileNotice('')
    setProfileNoticeError(false)
    try {
      const updated = await updateProfile({
        first_name: profileFirst.trim(),
        last_name: profileLast.trim(),
      })
      setUser((current) => ({ ...current, ...updated }))
      setProfileNotice(t('account.detailsSaved'))
    } catch (error) {
      if (error.response?.status === 401) {
        logout()
        setUser(null)
      } else {
        setProfileNotice(messageFor(error, t, 'account.detailsError'))
        setProfileNoticeError(true)
      }
    } finally {
      setProfileSaving(false)
    }
  }

  async function savePassword(event) {
    event.preventDefault()
    setPasswordSaving(true)
    setPasswordNotice('')
    setPasswordNoticeError(false)
    try {
      const updated = await changePassword({
        current_password: currentPassword,
        password: nextPassword,
        password_confirm: nextPasswordConfirm,
      })
      setUser((current) => ({ ...current, ...updated }))
      setCurrentPassword('')
      setNextPassword('')
      setNextPasswordConfirm('')
      setPasswordNotice(t('account.passwordSaved'))
    } catch (error) {
      if (error.response?.status === 401) {
        logout()
        setUser(null)
      } else {
        setPasswordNotice(messageFor(error, t, 'account.passwordError'))
        setPasswordNoticeError(true)
      }
    } finally {
      setPasswordSaving(false)
    }
  }

  async function toggleNewsletter() {
    const next = !user?.newsletter
    setNewsletterSaving(true)
    setNewsletterNotice('')
    setNewsletterNoticeError(false)
    try {
      const updated = await updateProfile({ newsletter: next })
      setUser((current) => ({ ...current, ...updated }))
      setNewsletterNotice(t(next ? 'account.newsletterOnSaved' : 'account.newsletterOffSaved'))
    } catch (error) {
      if (error.response?.status === 401) {
        logout()
        setUser(null)
      } else {
        setNewsletterNotice(t('account.newsletterError'))
        setNewsletterNoticeError(true)
      }
    } finally {
      setNewsletterSaving(false)
    }
  }

  async function selectAccountLanguage(code) {
    const current = (i18n.resolvedLanguage || i18n.language || 'en').split('-')[0]
    if (current === code) return
    await i18n.changeLanguage(code)
  }

  const fullName = displayName(user)
  const paidOrders = orders.filter((order) => order.status === 'paid')
  const pendingCount = orders.filter((order) => order.status === 'pending').length
  const paidTotal = paidOrders.reduce((sum, order) => sum + (Number(order.amount) || 0), 0)
  const signedIn = !checkingSession && !loadError && Boolean(user)
  const language = i18n.resolvedLanguage || i18n.language

  return (
    <main className="account-page">
      <Motifs layout="spread" />
      {signedIn && (
        <div className="account-board">
          <header className="account-hero">
            <div className="account-identity">
              <span className="account-avatar" aria-hidden="true">{initials(user)}</span>
              <div className="account-identity-copy">
                <p className="vt-eyebrow">{t('account.signedInAs')}</p>
                <h1 id="account-title">{fullName || t('account.title')}</h1>
                <p className="account-lead">{t('account.profileLead')}</p>
              </div>
            </div>
            <button className="vt-button vt-button--ghost ds-hit" onClick={handleLogout} type="button">
              {t('account.logout')}
            </button>
          </header>

          <dl className="account-facts">
            <div>
              <dt>{t('account.email')}</dt>
              <dd>{user.email}</dd>
            </div>
            {fullName && (
              <div>
                <dt>{t('account.name')}</dt>
                <dd>{fullName}</dd>
              </div>
            )}
          </dl>

          <section className="account-order-summary ds-swap" aria-label={t('account.ordersTitle')}>
            <div><span>{t('account.orderAll')}</span><strong>{orders.length}</strong></div>
            <div><span>{t('account.orderPending')}</span><strong>{pendingCount}</strong></div>
            <div><span>{t('account.orderPaid')}</span><strong>{paidOrders.length}</strong></div>
            <div><span>{t('account.paidSum')}</span><strong>{money(paidTotal)} {t('checkout.currency')}</strong></div>
          </section>

          <section className="account-orders" aria-labelledby="account-orders-title">
            <div className="account-orders-head">
              <h2 id="account-orders-title">{t('account.ordersTitle')}</h2>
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
              <div className="account-orders-message ds-result">
                <p>{t('account.ordersEmpty')}</p>
                <div className="account-empty-links">
                  <Link className="vt-button ds-hit" to="/textile">{t('nav.textile')}</Link>
                  <Link className="vt-button vt-button--ghost ds-hit" to="/baby">{t('nav.baby')}</Link>
                </div>
              </div>
            )}

            {!ordersLoading && !ordersError && orders.length > 0 && (
              <div className={selectedOrder ? 'account-order-layout has-detail' : 'account-order-layout'}>
                <ul className="account-order-list ds-swap">
                  {orders.map((order) => {
                    const placed = formatWhen(order.created_at, language)
                    const itemCount = Array.isArray(order.items) ? order.items.length : 0
                    const isOpen = selectedOrder === order.bill_no
                    return (
                      <li key={order.bill_no}>
                        <button
                          className={isOpen ? 'account-order-row ds-hit is-open' : 'account-order-row ds-hit'}
                          aria-expanded={isOpen}
                          aria-label={t('account.orderOpen', { bill: order.bill_no })}
                          ref={(node) => node ? orderRowRefs.current.set(order.bill_no, node) : orderRowRefs.current.delete(order.bill_no)}
                          onClick={() => openOrder(order.bill_no)}
                          type="button"
                        >
                          <span>
                            <strong>{order.bill_no}</strong>
                            <small className={orderStatusClass(order.status)}>
                              {orderStatusLabel(order.status, t)}
                            </small>
                            {isCashOrder(order) && <small>{t('productCard.cash')}</small>}
                            {placed && <small>{t('account.placed', { date: placed })}</small>}
                            {itemCount > 0 && <small>{t('account.itemCount', { count: itemCount })}</small>}
                          </span>
                          <span className="account-order-amount">{money(order.amount)} {t('checkout.currency')}</span>
                          <span aria-hidden="true">→</span>
                        </button>
                      </li>
                    )
                  })}
                </ul>

                {selectedOrder && (
                  <div className="account-order-detail-stick">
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
                        <p className="account-order-meta">
                          <span className={orderStatusClass(orderDetails.status)}>
                            {orderStatusLabel(orderDetails.status, t)}
                          </span>
                          <strong>{money(orderDetails.amount)} {t('checkout.currency')}</strong>
                        </p>
                        {orderDetails.created_at && (
                          <p>{t('account.placed', { date: formatWhen(orderDetails.created_at, language) })}</p>
                        )}
                        {orderDetails.status === 'paid' && orderDetails.paid_at && (
                          <p>{t('account.paidOn', { date: formatWhen(orderDetails.paid_at, language) })}</p>
                        )}
                        <ul className="account-order-lines">
                          {(orderDetails.items ?? []).map((item, index) => (
                            <li key={`${item.sku ?? index}-${index}`}>
                              <span>
                                <strong>{item.name}</strong>
                                <small>{item.sku} · {t('account.lineQty', { count: item.qty })}</small>
                              </span>
                              <strong>{money(item.line_total)} {t('checkout.currency')}</strong>
                            </li>
                          ))}
                        </ul>
                        {isCashOrder(orderDetails) && orderDetails.status !== 'cancelled' && (
                          <button
                            className="account-receipt ds-hit"
                            disabled={confirmingBill === orderDetails.bill_no}
                            onClick={() => setReceiptOrder(orderDetails)}
                            type="button"
                          >
                            {t('account.receipt')}
                          </button>
                        )}
                        {orderDetails.status === 'pending' && (
                          <div className="account-cancel ds-result">
                            {cancelError && <p role="alert">{t('account.cancelError')}</p>}
                            {!cancelArmed && (
                              <button
                                className="vt-button vt-button--ghost ds-hit"
                                disabled={cancelling}
                                onClick={() => setCancelArmed(true)}
                                type="button"
                              >
                                {t('account.cancelOrder')}
                              </button>
                            )}
                            {cancelArmed && (
                              <>
                                <p>{t('account.cancelConfirm')}</p>
                                <div className="account-cancel-actions">
                                  <button
                                    className="vt-button ds-hit"
                                    disabled={cancelling}
                                    onClick={() => handleCancel(orderDetails.bill_no)}
                                    type="button"
                                  >
                                    {cancelling ? t('account.cancelling') : t('account.cancelYes')}
                                  </button>
                                  <button
                                    className="vt-button vt-button--ghost ds-hit"
                                    disabled={cancelling}
                                    onClick={() => setCancelArmed(false)}
                                    type="button"
                                  >
                                    {t('account.cancelKeep')}
                                  </button>
                                </div>
                              </>
                            )}
                          </div>
                        )}
                      </>
                    )}
                  </section>
                  </div>
                )}
              </div>
            )}
          </section>
          {receiptOrder && isCashOrder(receiptOrder) && (
            <CashReceipt
              order={receiptOrder}
              draft={cashChecks[receiptOrder.bill_no]}
              confirming={confirmingBill === receiptOrder.bill_no}
              onConfirm={() => confirmCash(receiptOrder)}
              onClose={() => setReceiptOrder(null)}
            />
          )}
        </div>
      )}

      {!signedIn && (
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
      )}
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
