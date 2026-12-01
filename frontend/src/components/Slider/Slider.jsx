import { Children, useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { dragPassed, pageCount } from './slider.js'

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
  const index = Math.min(Math.max(controlled ? Number(indexProp) || 0 : uncontrolled, 0), pages - 1)

  function commit(next) {
    const clamped = loop
      ? ((next % pages) + pages) % pages
      : Math.min(Math.max(next, 0), pages - 1)
    if (!controlled) setUncontrolled(clamped)
    if (onIndexChange) onIndexChange(clamped)
  }

  function onKeyDown(event) {
    if (event.key === 'ArrowRight') {
      event.preventDefault()
      commit(index + 1)
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault()
      commit(index - 1)
    } else if (event.key === 'Home') {
      event.preventDefault()
      commit(0)
    } else if (event.key === 'End') {
      event.preventDefault()
      commit(pages - 1)
    }
  }

  function onPointerDown(event) {
    if (event.button !== 0) return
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
      if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return
      drag.axis = Math.abs(dy) > Math.abs(dx) ? 'y' : 'x'
    }
    if (drag.axis !== 'x') return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    setDragging(true)
    setDragX(dx)
  }

  function finishDrag(event) {
    const drag = dragRef.current
    dragRef.current = null
    if (!drag?.active) return
    const dx = event.clientX - drag.x
    const width = viewportRef.current?.clientWidth || 1
    setDragging(false)
    setDragX(0)
    if (drag.axis === 'x' && dragPassed(dx, width / shown)) {
      commit(index + (dx < 0 ? 1 : -1))
    }
  }

  return (
    <section
      className="vt-slider"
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
            transform: `translateX(calc(${-index} * 100% / ${shown} + ${dragX}px))`,
          }}
        >
          {slides.map((slide) => (
            <div className="vt-slider__slide" key={slide.key}>
              {slide}
            </div>
          ))}
        </div>
      </div>
      <p className="vt-slider__status">
        {t('slider.position', { current: index + 1, total: pages })}
      </p>
      {pages > 1 ? (
        <>
          <button
            type="button"
            className="vt-slider__prev"
            disabled={!loop && index <= 0}
            onClick={() => commit(index - 1)}
          >
            {t('slider.prev')}
          </button>
          <button
            type="button"
            className="vt-slider__next"
            disabled={!loop && index >= pages - 1}
            onClick={() => commit(index + 1)}
          >
            {t('slider.next')}
          </button>
          <div className="vt-slider__dots">
            {Array.from({ length: pages }, (_, dot) => (
              <button
                key={dot}
                type="button"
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
