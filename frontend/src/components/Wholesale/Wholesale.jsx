import { useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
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
  const { hash } = useLocation()
  const formRef = useRef(null)
  const [isOpen, setIsOpen] = useState(false)
  const [form, setForm] = useState(EMPTY_FORM)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [feedback, setFeedback] = useState(null)

  useEffect(() => {
    if (hash !== '#wholesale') return

    const frame = requestAnimationFrame(() => {
      document.getElementById('wholesale')?.scrollIntoView({
        behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches
          ? 'auto'
          : 'smooth',
        block: 'start',
      })
    })

    return () => cancelAnimationFrame(frame)
  }, [hash])

  useEffect(() => {
    if (!isOpen || brand !== 'textile') return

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
  }, [brand, isOpen])

  function updateField(field) {
    return (event) => {
      setForm((current) => ({ ...current, [field]: event.target.value }))
      setFeedback(null)
    }
  }

  async function handleSubmit(event) {
    event.preventDefault()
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
      className="wholesale-block shop-block"
      data-brand={brand}
      id="wholesale"
      aria-labelledby="wholesale-title"
    >
      <div className="wholesale-block__offer">
        <p className="wholesale-block__eyebrow">{t('wholesaleBlock.eyebrow')}</p>
        <h2 id="wholesale-title">{t('wholesaleBlock.title')}</h2>
        <p className="wholesale-block__description">
          {t('wholesaleBlock.description')}
        </p>
      </div>

      <div className="wholesale-block__action-wrap">
        <button
          aria-controls="wholesale-form"
          aria-expanded={isOpen}
          className="vt-button wholesale-block__action ds-hit"
          disabled={isSubmitting}
          onClick={toggleForm}
          type="button"
        >
          {isOpen ? t('wholesaleBlock.close') : t('wholesaleBlock.action')}
        </button>
      </div>

      {isOpen && (
        <form
          className="wholesale-block__form"
          id="wholesale-form"
          ref={formRef}
          aria-busy={isSubmitting}
          noValidate
          onSubmit={handleSubmit}
        >
          <h3>{t('wholesaleBlock.formTitle')}</h3>
          <div className="wholesale-block__fields">
            <label className="wholesale-block__field">
              <span>{t('wholesaleBlock.name')}</span>
              <input
                autoComplete="name"
                name="name"
                onChange={updateField('name')}
                required
                type="text"
                value={form.name}
              />
            </label>
            {brand === 'textile' && (
              <label className="wholesale-block__field">
                <span>{t('wholesaleBlock.company')}</span>
                <input
                  autoComplete="organization"
                  name="company"
                  onChange={updateField('company')}
                  required
                  type="text"
                  value={form.company}
                />
              </label>
            )}
            <label className="wholesale-block__field wholesale-block__field--wide">
              <span>{t('wholesaleBlock.phone')}</span>
              <input
                autoComplete="tel"
                name="phone"
                onChange={updateField('phone')}
                required
                type="tel"
                value={form.phone}
              />
            </label>
            <label className="wholesale-block__field wholesale-block__field--wide">
              <span>{t('wholesaleBlock.email')}</span>
              <input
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
            <label className="wholesale-block__field wholesale-block__field--wide">
              <span>{t('wholesaleBlock.message')}</span>
              <textarea
                name="text"
                onChange={updateField('text')}
                required
                rows="3"
                value={form.text}
              />
            </label>
          </div>

          <button
            className="vt-button wholesale-block__submit ds-hit"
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
              className={`wholesale-block__feedback wholesale-block__feedback--${feedback.type}`}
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
