import { Children, useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'

import {
  dragPassed,
  pageCount,
  passedAxisLock,
  prefersReducedMotion,
} from './slider.js'

import './slider.css'

export default function Slider({
  label,
  children,
  visible = 1,
  visibleNarrow = 1,
  loop = false,
  index: indexProp,
  onIndexChange,
}) {
  const { t } = useTranslation()
  const slides = Children.toArray(children)
  const viewportRef = useRef(null)
  const dragRef = useRef(null)
  const [narrow, setNarrow] = useState(false)
  const [uncontrolled, setUncontrolled] = useState(0)
  const [dragging, setDragging] = useState(false)
  const [dragX, setDragX] = useState(0)

  useEffect(() => {
    const query = window.matchMedia('(max-width: 1023px)')
    const apply = () => setNarrow(query.matches)
    apply()
    query.addEventListener('change', apply)
    return () => query.removeEventListener('change', apply)
  }, [])

  const shown = Math.max(1, narrow ? visibleNarrow : visible)
  const pages = pageCount(slides.length, shown)
  const controlled = indexProp !== undefined && indexProp !== null
  const index = Math.min(
    Math.max(controlled ? Number(indexProp) || 0 : uncontrolled, 0),
    Math.max(pages - 1, 0),
  )

  useEffect(() => {
    if (!controlled && uncontrolled > pages - 1) {
      setUncontrolled(Math.max(pages - 1, 0))
    }
  }, [controlled, pages, uncontrolled])

  function commit(next) {
    const total = Math.max(pages, 1)
    const clamped = loop
      ? ((next % total) + total) % total
      : Math.min(Math.max(next, 0), total - 1)
    if (!controlled) setUncontrolled(clamped)
    if (onIndexChange) onIndexChange(clamped)
  }

  function step(delta) {
    const next = index + delta
    if (!loop && (next < 0 || next > pages - 1)) return
    commit(next)
  }

  function onKeyDown(event) {
    const tag = event.target?.tagName
    if (tag === 'INPUT' || tag === 'TEXTAREA' || event.target?.isContentEditable) return
    if (pages <= 1) return
    if (event.key === 'ArrowRight') {
      event.preventDefault()
      step(1)
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault()
      step(-1)
    } else if (event.key === 'Home') {
      event.preventDefault()
      commit(0)
    } else if (event.key === 'End') {
      event.preventDefault()
      commit(pages - 1)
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
    if (dragPassed(dx, width / shown)) step(dx < 0 ? 1 : -1)
  }

  const many = pages > 1

  return (
    <section
      className={dragging ? 'vt-slider is-dragging' : 'vt-slider'}
      role="region"
      aria-roledescription="carousel"
      aria-label={label}
      onKeyDown={onKeyDown}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={finishDrag}
      onPointerCancel={finishDrag}
    >
      <div
        className="vt-slider__viewport"
        ref={viewportRef}
        style={{ '--slider-visible': shown }}
      >
        <div
          className={dragging ? 'vt-slider__track is-dragging' : 'vt-slider__track'}
          style={{
            transform: `translateX(calc(${-index} * 100% / ${shown} + ${dragging ? dragX : 0}px))`,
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
          <p className="vt-slider__status" aria-live="polite">
            {t('slider.position', { current: index + 1, total: pages })}
          </p>
          <button
            type="button"
            className="vt-slider__prev ds-hit"
            disabled={!loop && index <= 0}
            onClick={() => step(-1)}
          >
            {t('slider.prev')}
          </button>
          <button
            type="button"
            className="vt-slider__next ds-hit"
            disabled={!loop && index >= pages - 1}
            onClick={() => step(1)}
          >
            {t('slider.next')}
          </button>
          <div className="vt-slider__dots">
            {Array.from({ length: pages }, (_, dot) => (
              <button
                key={dot}
                type="button"
                className="vt-slider__dot ds-hit"
                aria-current={dot === index ? 'true' : undefined}
                aria-label={t('slider.dot', { index: dot + 1 })}
                onClick={() => commit(dot)}
              />
            ))}
          </div>
        </>
      ) : null}
    </section>
  )
}
