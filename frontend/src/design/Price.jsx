import { useTranslation } from 'react-i18next'

const amounts = Object.fromEntries(
  ['hy-AM', 'en-US', 'ru-RU'].map((locale) => [
    locale, new Intl.NumberFormat(locale, { maximumFractionDigits: 2 }),
  ]),
)

export default function Price({ value }) {
  const { t, i18n } = useTranslation()
  if (value == null || value === '' || !Number.isFinite(Number(value))) return null
  const locale = { am: 'hy-AM', ru: 'ru-RU' }[i18n.resolvedLanguage] || 'en-US'
  return (
    <span className="ds-price">
      {amounts[locale].format(value)}&nbsp;{t('productDetails.dram')}
    </span>
  )
}
