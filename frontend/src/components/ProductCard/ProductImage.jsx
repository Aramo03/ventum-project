import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { mediaUrl } from '../../api/client.js'
import ThreadMark from '../../design/ThreadMark.jsx'

export default function ProductImage({ src, alt = '', store, eager = false, onFailure, ...props }) {
  const { t } = useTranslation()
  const [failed, setFailed] = useState(null)
  const url = mediaUrl(src)

  if (!url || failed === url) {
    return (
      <span className="ds-no-photo" role="img" aria-label={t('cartPage.noImage')}>
        <ThreadMark />
        {store && <span>{t(`stores.${store}`)}</span>}
      </span>
    )
  }

  return (
    <img
      {...props}
      src={url}
      alt={alt}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      onError={() => { setFailed(url); onFailure?.(src) }}
    />
  )
}
