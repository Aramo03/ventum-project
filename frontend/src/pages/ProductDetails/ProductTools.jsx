import { useState } from 'react'
import { Copy, Heart, Link2, Mail, MessageCircle, Share2 } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import Dialog from '../../components/Dialog/Dialog.jsx'
import { copyText, isSaved } from './productDetails.js'

export function CopyButton({ value, label, text, children }) {
  const { t } = useTranslation()
  const [feedback, setFeedback] = useState('')
  return (
    <button className="ds-link ds-hit" type="button" aria-label={label}
      onClick={async () => setFeedback(await copyText(value) ? 'productDetails.copied' : 'edition.copyError')}
      onBlur={() => setFeedback('')}>
      {children}
      <span role="status">{feedback ? t(feedback) : text || label}</span>
    </button>
  )
}

export default function ProductTools({ product }) {
  const { t } = useTranslation()
  const [saved, setSaved] = useState(() => isSaved(product.sku))
  const [failed, setFailed] = useState(false)
  const [sharing, setSharing] = useState(false)
  const url = window.location.href
  const { sku, name, copy } = product

  function toggleSave() {
    try {
      if (saved) localStorage.removeItem(`ventum_saved:${sku}`)
      else localStorage.setItem(`ventum_saved:${sku}`, '1')
      setSaved(!saved)
      setFailed(false)
    } catch {
      setFailed(true)
    }
  }

  return (
    <div className="item-tools">
      <button type="button" className="ds-link ds-hit" aria-pressed={saved} onClick={toggleSave}>
        <Heart size={17} fill={saved ? 'currentColor' : 'none'} aria-hidden="true" />
        {saved ? t('edition.savedHere') : copy?.wishlist_label || t('edition.saveHere')}
      </button>
      <button className="ds-link ds-hit" type="button" onClick={() => setSharing(true)} aria-haspopup="dialog">
        <Share2 size={17} aria-hidden="true" />
        {copy?.share_label || t('productDetails.share')}
      </button>
      {failed && <p className="ds-error" role="alert">{t('edition.saveError')}</p>}
      {sharing && (
        <Dialog label={t('productDetails.share')} onDismiss={() => setSharing(false)}>
          <h2 className="ds-heading">{t('productDetails.share')}</h2>
          <p className="item-tools__name">{name || sku}</p>
          <div className="item-tools__share">
            <a className="ds-link ds-hit"
              href={`mailto:?subject=${encodeURIComponent(name || sku)}&body=${encodeURIComponent(url)}`}>
              <Mail size={18} aria-hidden="true" />{t('productDetails.shareEmail')}
            </a>
            <a className="ds-link ds-hit" href={`sms:?&body=${encodeURIComponent(`${name || sku} ${url}`)}`}>
              <MessageCircle size={18} aria-hidden="true" />{t('productDetails.shareMessage')}
            </a>
            <CopyButton label={t('productDetails.shareCopy')} value={url}><Link2 size={18} /></CopyButton>
            <CopyButton label={t('productDetails.copySku')} value={sku}><Copy size={18} /></CopyButton>
          </div>
        </Dialog>
      )}
    </div>
  )
}
