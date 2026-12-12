import { useShop } from './useShop.js'
import {
  BABY_KINDS,
  FIELD_SLOTS,
  PANEL_SLOTS,
  RAIL_SLOTS,
  SPREAD_SLOTS,
  TEXTILE_KINDS,
} from './motifs.js'
import './motifs.css'

function Mark({ kind }) {
  if (kind === 'scissors') {
    return (
      <svg viewBox="0 0 24 24" focusable="false">
        <circle cx="6.2" cy="6" r="2.15" />
        <circle cx="6.2" cy="18" r="2.15" />
        <path d="M8.1 7.3 19.5 17.6M8.1 16.7 19.5 6.4" />
      </svg>
    )
  }
  if (kind === 'thread') {
    return (
      <svg viewBox="0 0 24 24" focusable="false">
        <rect x="7" y="4.5" width="8.5" height="15" rx="2.2" />
        <path d="M7 8.2h8.5M7 15.8h8.5M15.5 12.2c2.3.3 3.4 1.5 2.5 3.1" />
      </svg>
    )
  }
  if (kind === 'tape') {
    return (
      <svg viewBox="0 0 24 24" focusable="false">
        <path d="M3.8 15.4c2.2-5.4 5.6-7.2 9.2-5.2 3.2 1.8 5.4 1.6 7.2-1.4" />
        <path d="M6.2 14.6v1.8M9.2 12.6v1.8M12.2 11.4v1.8M15.1 11.8v1.8" />
      </svg>
    )
  }
  if (kind === 'needle') {
    return (
      <svg viewBox="0 0 24 24" focusable="false">
        <path d="M16.8 4.2 6.4 17.6" />
        <circle cx="17.2" cy="4.4" r="1.15" />
        <path d="M6.2 17.8c-1.3 1.8-.8 3.2.8 3" />
      </svg>
    )
  }
  if (kind === 'moon') {
    return (
      <svg viewBox="0 0 24 24" focusable="false">
        <path d="M15.2 4.2a7.1 7.1 0 1 0 4.4 12.6A6.1 6.1 0 0 1 15.2 4.2Z" />
      </svg>
    )
  }
  if (kind === 'star') {
    return (
      <svg viewBox="0 0 24 24" focusable="false">
        <path d="m12 3.6 1.7 4.6 5 .4-3.8 3.2 1.2 4.9L12 14.4 7.9 16.7 9.1 11.8 5.3 8.6l5-.4Z" />
      </svg>
    )
  }
  if (kind === 'bear') {
    return (
      <svg viewBox="0 0 24 24" focusable="false">
        <circle cx="8" cy="7.1" r="2.05" />
        <circle cx="16" cy="7.1" r="2.05" />
        <circle cx="12" cy="13.2" r="4.7" />
        <circle cx="10.3" cy="12.5" r="0.55" />
        <circle cx="13.7" cy="12.5" r="0.55" />
        <path d="M11.1 14.5c.5.45 1.3.45 1.8 0" />
      </svg>
    )
  }
  return (
    <svg viewBox="0 0 24 24" focusable="false">
      <path d="M7.2 16.6h9.1a3.2 3.2 0 0 0 .4-6.4 4.3 4.3 0 0 0-8.2-1.2 2.8 2.8 0 0 0-1.3 7.6Z" />
    </svg>
  )
}

export default function Motifs({ theme, layout = 'rail' }) {
  const shop = useShop()
  const active = theme === 'baby' || theme === 'textile'
    ? theme
    : shop === 'baby'
      ? 'baby'
      : 'textile'
  const kinds = active === 'baby' ? BABY_KINDS : TEXTILE_KINDS
  const slots = layout === 'panel'
    ? PANEL_SLOTS
    : layout === 'field'
      ? FIELD_SLOTS
      : layout === 'spread'
        ? SPREAD_SLOTS
        : RAIL_SLOTS

  return (
    <div
      className={`ds-motifs ds-motifs--${layout} ds-motifs--${active}`}
      aria-hidden="true"
    >
      {slots.map((slot, index) => (
        <span
          key={slot.id}
          className={slot.gutter ? `ds-motif ds-motif--gutter-${slot.gutter}` : 'ds-motif'}
          style={{
            '--motif-turn': slot.turn,
            top: slot.top,
            left: slot.left,
            right: slot.right,
            bottom: slot.bottom,
          }}
        >
          <Mark kind={kinds[index % kinds.length]} />
        </span>
      ))}
    </div>
  )
}
