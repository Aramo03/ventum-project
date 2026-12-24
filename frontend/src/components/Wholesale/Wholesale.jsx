import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight, Minus } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { submitWholesaleInquiry } from './wholesale.js'
import './wholesale.css'

const EMPTY_FORM = {
  name: '',
  phone: '',
  company: '',
  email: '',
  text: '',
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export default function Wholesale({ brand = 'textile' }) {
  const { t } = useTranslation()
  const formRef = useRef(null)
  const [isOpen, setIsOpen] = useState(false)
  const [form, setForm] = useState(EMPTY_FORM)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [feedback, setFeedback] = useState(null)

  useEffect(() => {
    if (!isOpen) return

    const frame = requestAnimationFrame(() => {
      const formElement = formRef.current
      if (!formElement) return

      formElement.scrollIntoView({
        behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches
          ? 'auto'
          : 'smooth',
        block: 'start',
      })
      formElement.querySelector('[name="name"]')?.focus({ preventScroll: true })
    })

    return () => cancelAnimationFrame(frame)
  }, [isOpen])

  function updateField(field) {
    return (event) => {
      setForm((current) => ({ ...current, [field]: event.target.value }))
      setFeedback(null)
    }
  }

  async function handleSubmit(event) {
    event.preventDefault()
    if (isSubmitting) return
    setFeedback(null)

    const values = Object.fromEntries(
      Object.entries(form).map(([field, value]) => [field, value.trim()]),
    )

    const requiredValues = [
      values.name,
      values.phone,
      ...(brand === 'textile' ? [values.company] : []),
      values.email,
      values.text,
    ]

    if (requiredValues.some((value) => !value)) {
      setFeedback({ type: 'error', key: 'wholesaleBlock.required' })
      return
    }

    if (!EMAIL_PATTERN.test(values.email)) {
      setFeedback({
        type: 'error',
        key: 'wholesaleBlock.invalidEmail',
        field: 'email',
      })
      return
    }

    const payload = {
      name: values.name,
      phone: values.phone,
      email: values.email,
      text: brand === 'textile'
        ? `${t('wholesaleBlock.company')}: ${values.company}\n\n${values.text}`
        : values.text,
    }

    setIsSubmitting(true)
    try {
      await submitWholesaleInquiry(payload)
      setForm(EMPTY_FORM)
      setFeedback({ type: 'success', key: 'wholesaleBlock.success' })
    } catch {
      setFeedback({ type: 'error', key: 'wholesaleBlock.error' })
    } finally {
      setIsSubmitting(false)
    }
  }

  function toggleForm() {
    setIsOpen((open) => !open)
    setFeedback(null)
  }

  return (
    <section
      className="wholesale-block ds-wrap ds-section"
      data-brand={brand}
      id="wholesale"
      aria-labelledby="wholesale-title"
    >
      <div className="wholesale-block__offer">
        <p className="ds-kicker">{t('wholesaleBlock.eyebrow')}</p>
        <h2 id="wholesale-title" className="ds-title">{t('wholesaleBlock.title')}</h2>
        <p className="wholesale-block__description">
          {t('wholesaleBlock.description')}
        </p>
      </div>

      <div className="wholesale-block__action-wrap">
        <button
          aria-controls={isOpen ? 'wholesale-form' : undefined}
          aria-expanded={isOpen}
          className="ds-btn ds-btn--cash"
          disabled={isSubmitting}
          onClick={toggleForm}
          type="button"
        >
          {isOpen ? t('wholesaleBlock.close') : t('wholesaleBlock.action')}
          {isOpen ? <Minus size={18} aria-hidden="true" /> : <ArrowUpRight size={18} aria-hidden="true" />}
        </button>
      </div>

      {isOpen && (
        <form
          className="wholesale-block__form ds-result"
          id="wholesale-form"
          ref={formRef}
          aria-busy={isSubmitting}
          noValidate
          onSubmit={handleSubmit}
        >
          <h3 className="ds-heading">{t('wholesaleBlock.formTitle')}</h3>
          <div className="wholesale-block__fields">
            <label className="ds-label">
              <span>{t('wholesaleBlock.name')}</span>
              <input
                className="ds-input"
                autoComplete="name"
                name="name"
                onChange={updateField('name')}
                required
                type="text"
                value={form.name}
              />
            </label>
            {brand === 'textile' && (
              <label className="ds-label">
                <span>{t('wholesaleBlock.company')}</span>
                <input
                  className="ds-input"
                  autoComplete="organization"
                  name="company"
                  onChange={updateField('company')}
                  required
                  type="text"
                  value={form.company}
                />
              </label>
            )}
            <label className="ds-label">
              <span>{t('wholesaleBlock.phone')}</span>
              <input
                className="ds-input"
                autoComplete="tel"
                name="phone"
                onChange={updateField('phone')}
                required
                type="tel"
                value={form.phone}
              />
            </label>
            <label className="ds-label">
              <span>{t('wholesaleBlock.email')}</span>
              <input
                className="ds-input"
                autoComplete="email"
                aria-describedby={
                  feedback?.field === 'email' ? 'wholesale-feedback' : undefined
                }
                aria-invalid={feedback?.field === 'email' || undefined}
                name="email"
                onChange={updateField('email')}
                required
                type="email"
                value={form.email}
              />
            </label>
            <label className="ds-label wholesale-block__message">
              <span>{t('wholesaleBlock.message')}</span>
              <textarea
                className="ds-input"
                name="text"
                onChange={updateField('text')}
                required
                rows="3"
                value={form.text}
              />
            </label>
          </div>

          <button
            className="ds-btn"
            disabled={isSubmitting}
            type="submit"
          >
            {isSubmitting
              ? t('wholesaleBlock.submitting')
              : t('wholesaleBlock.submit')}
          </button>

          {feedback && (
            <p
              id="wholesale-feedback"
              className={`wholesale-block__feedback wholesale-block__feedback--${feedback.type} ds-result`}
              role={feedback.type === 'error' ? 'alert' : 'status'}
            >
              {t(feedback.key)}
            </p>
          )}
        </form>
      )}
    </section>
  )
}
