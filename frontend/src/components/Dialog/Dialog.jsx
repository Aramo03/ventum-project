import { useLayoutEffect, useRef } from 'react'
import { X } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import './dialog.css'

// Mount only while open. Native modality handles Tab, background inertness
// and returning focus to the opener, including for dialogs inside sliders.
export default function Dialog({ label, children, className = '', onDismiss, initialFocus }) {
  const { t } = useTranslation()
  const ref = useRef(null)

  useLayoutEffect(() => {
    const dialog = ref.current
    dialog.showModal()
    initialFocus?.current?.focus()
    return () => dialog.close()
  }, [initialFocus])

  return (
    <dialog
      ref={ref}
      aria-label={label}
      className={`ds-dialog ${className}`}
      onCancel={(event) => {
        event.preventDefault()
        onDismiss()
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onDismiss()
      }}
    >
      <div className="ds-dialog__body">
        <button
          type="button"
          aria-label={t('productDetails.close')}
          className="ds-icon ds-hit ds-dialog__close"
          onClick={onDismiss}
        >
          <X size={22} aria-hidden="true" />
        </button>
        {children}
      </div>
    </dialog>
  )
}
