import { Children, useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'

import {
  AUTOPLAY_MS,
  dragPassed,
  pageCount,
  passedAxisLock,
  prefersReducedMotion,
} from './slider.js'

import './slider.css'

export default function Slider({
  label,
  children,
  className = '',
  visible = 1,
  visibleNarrow = 1,
  loop = false,
  autoplay = false,
  interval = AUTOPLAY_MS,
  paused = false,
  gap = '0px',
  dots = true,
  controls = 'overlay',
  index: indexProp,
  onIndexChange,
}) {
  const { t } = useTranslation()
  const slides = Children.toArray(children)
  const viewportRef = useRef(null)
  const dragRef = useRef(null)
  const commitRef = useRef(null)
  const indexRef = useRef(0)
  const [narrow, setNarrow] = useState(false)
  const [uncontrolled, setUncontrolled] = useState(0)
  const [dragging, setDragging] = useState(false)
  const [dragX, setDragX] = useState(0)
  const [hovered, setHovered] = useState(false)
  const [focused, setFocused] = useState(false)
  const [reduceMotion, setReduceMotion] = useState(() => prefersReducedMotion())
  const [resumeToken, setResumeToken] = useState(0)

  useEffect(() => {
    const query = window.matchMedia('(max-width: 1023px)')
    const apply = () => setNarrow(query.matches)
    apply()
    query.addEventListener('change', apply)
    return () => query.removeEventListener('change', apply)
  }, [])

  useEffect(() => {
    if (typeof window.matchMedia !== 'function') return undefined
    const query = window.matchMedia('(prefers-reduced-motion: reduce)')
    const apply = () => setReduceMotion(query.matches)
    apply()
    query.addEventListener('change', apply)
    return () => query.removeEventListener('change', apply)
  }, [])

  const requested = Math.max(1, narrow ? visibleNarrow : visible)
  const shown =
    autoplay && slides.length > 1 && requested >= slides.length
      ? slides.length - 1
      : requested
  const pages = pageCount(slides.length, shown)
  const controlled = indexProp !== undefined && indexProp !== null
  const wraps = Boolean(loop || autoplay)
  const index = Math.min(
    Math.max(controlled ? Number(indexProp) || 0 : uncontrolled, 0),
    Math.max(pages - 1, 0),
  )
  indexRef.current = index

  useEffect(() => {
    if (!controlled && uncontrolled > pages - 1) {
      setUncontrolled(Math.max(pages - 1, 0))
    }
  }, [controlled, pages, uncontrolled])

  function commit(next, fromUser = false) {
    const total = Math.max(pages, 1)
    const clamped = wraps
      ? ((next % total) + total) % total
      : Math.min(Math.max(next, 0), total - 1)
    if (fromUser) setResumeToken((value) => value + 1)
    if (!controlled) setUncontrolled(clamped)
    if (onIndexChange) onIndexChange(clamped)
  }

  commitRef.current = commit

  function step(delta, fromUser = false) {
    const next = index + delta
    if (!wraps && (next < 0 || next > pages - 1)) return
    commit(next, fromUser)
  }

  const playing =
    autoplay &&
    pages > 1 &&
    !paused &&
    !hovered &&
    !focused &&
    !dragging &&
    !reduceMotion

  useEffect(() => {
    if (!playing) return undefined
    const delay = Math.max(1200, Number(interval) || AUTOPLAY_MS)
    const id = window.setInterval(() => {
      if (document.hidden) return
      commitRef.current(indexRef.current + 1)
    }, delay)
    return () => window.clearInterval(id)
  }, [playing, interval, resumeToken])

  function onKeyDown(event) {
    const tag = event.target?.tagName
    if (tag === 'INPUT' || tag === 'TEXTAREA' || event.target?.isContentEditable) return
    if (pages <= 1) return
    if (event.key === 'ArrowRight') {
      event.preventDefault()
      step(1, true)
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault()
      step(-1, true)
    } else if (event.key === 'Home') {
      event.preventDefault()
      commit(0, true)
    } else if (event.key === 'End') {
      event.preventDefault()
      commit(pages - 1, true)
    }
  }

  function onPointerDown(event) {
    if (pages <= 1 || event.button !== 0) return
    if (event.target.closest('button, a')) return
    dragRef.current = {
      x: event.clientX,
      y: event.clientY,
      active: true,
      axis: '',
    }
  }

  function onPointerMove(event) {
    const drag = dragRef.current
    if (!drag?.active) return
    const dx = event.clientX - drag.x
    const dy = event.clientY - drag.y
    if (!drag.axis) {
      if (!passedAxisLock(dx, dy)) return
      drag.axis = Math.abs(dy) > Math.abs(dx) ? 'y' : 'x'
      if (drag.axis === 'y') {
        dragRef.current = null
        return
      }
      event.currentTarget.setPointerCapture?.(event.pointerId)
    }
    if (drag.axis !== 'x') return
    event.preventDefault()
    if (prefersReducedMotion()) return
    setDragging(true)
    setDragX(dx)
  }

  function finishDrag(event) {
    const drag = dragRef.current
    dragRef.current = null
    setDragging(false)
    setDragX(0)
    if (!drag?.active || drag.axis !== 'x') return
    const dx = event.clientX - drag.x
    const width = viewportRef.current?.clientWidth || 0
    if (dragPassed(dx, width / shown)) step(dx < 0 ? 1 : -1, true)
  }

  const many = pages > 1
  const bar = controls === 'bar'
  const rootClass = [
    'vt-slider',
    className,
    dragging ? 'is-dragging' : '',
    bar ? 'vt-slider--bar' : '',
    playing ? 'is-playing' : 'is-paused',
  ]
    .filter(Boolean)
    .join(' ')

  const prevButton = (
    <button
      type="button"
      className="vt-slider__prev ds-hit"
      disabled={!wraps && index <= 0}
      onClick={() => step(-1, true)}
    >
      {t('slider.prev')}
    </button>
  )
  const nextButton = (
    <button
      type="button"
      className="vt-slider__next ds-hit"
      disabled={!wraps && index >= pages - 1}
      onClick={() => step(1, true)}
    >
      {t('slider.next')}
    </button>
  )
  const dotButtons = dots ? (
    <div className="vt-slider__dots">
      {Array.from({ length: pages }, (_, dot) => (
        <button
          key={dot}
          type="button"
          className="vt-slider__dot ds-hit"
          aria-current={dot === index ? 'true' : undefined}
          aria-label={t('slider.dot', { index: dot + 1 })}
          onClick={() => commit(dot, true)}
        />
      ))}
    </div>
  ) : null

  return (
    <section
      className={rootClass}
      role="region"
      aria-roledescription="carousel"
      aria-label={label}
      onKeyDown={onKeyDown}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={finishDrag}
      onPointerCancel={finishDrag}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => {
        setHovered(false)
        setFocused(false)
      }}
      onFocus={() => setFocused(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false)
      }}
    >
      <div
        className="vt-slider__viewport"
        ref={viewportRef}
        style={{ '--slider-visible': shown, '--slider-gap': gap }}
      >
        <div
          className={dragging ? 'vt-slider__track is-dragging' : 'vt-slider__track'}
          style={{
            transform: `translateX(calc(${-index} * (100% + var(--slider-gap, 0px)) / ${shown} + ${dragging ? dragX : 0}px))`,
          }}
        >
          {slides.map((slide, slideIndex) => (
            <div className="vt-slider__slide" key={slide.key ?? slideIndex}>
              {slide}
            </div>
          ))}
        </div>
      </div>
      {many ? (
        <>
          <p className="vt-slider__status" aria-live={playing ? 'off' : 'polite'}>
            {t('slider.position', { current: index + 1, total: pages })}
          </p>
          {bar ? (
            <div className="vt-slider__bar">
              {prevButton}
              {dotButtons}
              {nextButton}
            </div>
          ) : (
            <>
              {prevButton}
              {nextButton}
              {dotButtons}
            </>
          )}
        </>
      ) : null}
    </section>
  )
}
