import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { LANGUAGES } from '../../components/Header/header.js'
import { accountError, changePassword, updateProfile } from './account.js'

function SettingsForm({ title, save, success, onSaved, children }) {
  const { t } = useTranslation()
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState(null)
  async function submit(event) {
    event.preventDefault()
    if (busy) return
    const form = event.currentTarget
    setBusy(true)
    setNotice(null)
    try {
      const current = await save(new FormData(form))
      onSaved(current)
      if (form.querySelector('input[type="password"]')) form.reset()
      setNotice({ key: success })
    } catch (error) {
      setNotice({ key: accountError(error, 'account.saveError'), failed: true })
    } finally {
      setBusy(false)
    }
  }
  return (
    <form className="account-form" onSubmit={submit} onChange={() => setNotice(null)} aria-busy={busy}>
      <h2 className="ds-heading">{title}</h2>
      {children}
      <div className="ds-actions">
        <button className="ds-btn" type="submit" disabled={busy}>
          {t(busy ? 'common.loading' : 'account.save')}
        </button>
        {notice && (
          <p className={notice.failed ? 'ds-error ds-result' : 'ds-result'} role={notice.failed ? 'alert' : 'status'}>
            {t(notice.key)}
          </p>
        )}
      </div>
    </form>
  )
}

export default function Settings({ user, onSaved }) {
  const { t, i18n } = useTranslation()
  function saveProfile(data) {
    const newsletter = data.has('newsletter')
    return updateProfile({
      first_name: data.get('first_name').trim(),
      last_name: data.get('last_name').trim(),
      ...(newsletter !== user.newsletter ? { newsletter } : {}),
    })
  }
  function savePassword(data) {
    return changePassword({
      ...(user.has_password ? { current_password: data.get('current_password') } : {}),
      password: data.get('password'),
      password_confirm: data.get('password_confirm'),
    })
  }

  return (
    <div className="profile-settings ds-swap">
      <SettingsForm title={t('account.personal')} save={saveProfile} success="account.detailsSaved" onSaved={onSaved}>
        <div className="account-form__names">
          <label className="ds-label">
            {t('account.firstName')}
            <input className="ds-input" name="first_name" defaultValue={user.first_name} autoComplete="given-name" maxLength={150} />
          </label>
          <label className="ds-label">
            {t('account.lastName')}
            <input className="ds-input" name="last_name" defaultValue={user.last_name} autoComplete="family-name" maxLength={150} />
          </label>
        </div>
        <label className="account-check">
          <input name="newsletter" type="checkbox" defaultChecked={user.newsletter} />
          {t('account.newsletter')}
        </label>
      </SettingsForm>
      <SettingsForm title={t('account.password')} save={savePassword} success="account.passwordSaved" onSaved={onSaved}>
        {user.has_password && (
          <label className="ds-label">
            {t('account.currentPassword')}
            <input className="ds-input" name="current_password" type="password" required autoComplete="current-password" />
          </label>
        )}
        <label className="ds-label">
          {t('account.newPassword')}
          <input className="ds-input" name="password" type="password" required autoComplete="new-password" />
        </label>
        <label className="ds-label">
          {t('account.passwordConfirm')}
          <input className="ds-input" name="password_confirm" type="password" required autoComplete="new-password" />
        </label>
      </SettingsForm>
      <label className="ds-label">
        {t('nav.language')}
        <select value={i18n.resolvedLanguage} className="ds-input" onChange={(event) => i18n.changeLanguage(event.target.value)}>
          {LANGUAGES.map(({ code, name }) => <option key={code} value={code}>{name}</option>)}
        </select>
      </label>
    </div>
  )
}
