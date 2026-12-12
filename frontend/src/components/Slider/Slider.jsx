import { Children, cloneElement, isValidElement, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'

import {
  AUTOPLAY_MS,
  approachSpeed,
  cycleWidthOf,
  flowCopyCount,
  DRAG_THRESHOLD_PX,
  dragPassed,
  easeStandard,
  FLOW_CRUISE_PX,
  FLOW_HOVER_PX,
  flowDot,
  flowDt,
  pageCount,
  passedAxisLock,
  prefersReducedMotion,
  readTokenMs,
  shortestDelta,
  wrapOffset,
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
  flow = false,
  index: indexProp,
  onIndexChange,
}) {
  const { t } = useTranslation()
  const slides = Children.toArray(children)
  const viewportRef = useRef(null)
  const trackRef = useRef(null)
  const dragRef = useRef(null)
  const commitRef = useRef(null)
  const indexRef = useRef(0)
  const hoverRef = useRef(false)
  const dragActiveRef = useRef(false)
  const suppressClickRef = useRef(false)
  const suppressTimer = useRef(0)
  const stepRef = useRef(() => {})
  const wheelRef = useRef(0)
  const slideNodes = useRef([])
  const countRef = useRef(0)
  const pagesRef = useRef(1)
  const flowRef = useRef({
    offset: 0,
    speed: FLOW_CRUISE_PX,
    loop: 0,
    stride: 0,
    nudge: null,
  })
  const [narrow, setNarrow] = useState(false)
  const [uncontrolled, setUncontrolled] = useState(0)
  const [dragging, setDragging] = useState(false)
  const [dragX, setDragX] = useState(0)
  const [hovered, setHovered] = useState(false)
  const [focused, setFocused] = useState(false)
  const [reduceMotion, setReduceMotion] = useState(() => prefersReducedMotion())
  const [resumeToken, setResumeToken] = useState(0)
  const [flowCopies, setFlowCopies] = useState(4)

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
  const flowing = Boolean(flow) && !controlled && slides.length > 1 && !reduceMotion && !paused
  const wraps = Boolean(loop || autoplay || flow)
  const index = Math.min(
    Math.max(controlled ? Number(indexProp) || 0 : uncontrolled, 0),
    Math.max(pages - 1, 0),
  )
  if (!flowing) indexRef.current = index
  countRef.current = slides.length
  pagesRef.current = pages

  useEffect(() => {
    if (!controlled && uncontrolled > pages - 1) {
      setUncontrolled(Math.max(pages - 1, 0))
    }
  }, [controlled, pages, uncontrolled])

  function liveFlowOffset() {
    const motion = flowRef.current
    const nudge = motion.nudge
    if (!nudge) return motion.offset
    const dur = nudge.dur > 0 ? nudge.dur : 1
    const amount = Math.min(1, (performance.now() - nudge.start) / dur)
    return nudge.from + (nudge.to - nudge.from) * easeStandard(amount)
  }

  function measureFlow() {
    const track = trackRef.current
    const motion = flowRef.current
    const count = countRef.current
    if (!track || count < 2 || !slideNodes.current[count]) return motion.loop > 0
    const cycle = cycleWidthOf(track)
    if (!(cycle > 0)) return false
    if (!(motion.loop > 0)) {
      motion.loop = cycle
    } else if (Math.abs(motion.loop - cycle) > 1) {
      motion.offset = (motion.offset * cycle) / motion.loop
      motion.loop = cycle
    }
    const first = slideNodes.current[0]
    const second = slideNodes.current[1]
    if (first && second) {
      const stride = second.offsetLeft - first.offsetLeft
      if (stride > 1 && Number.isFinite(stride)) motion.stride = stride
    }
    if (!Number.isFinite(motion.offset)) motion.offset = 0
    if (!Number.isFinite(motion.speed)) motion.speed = FLOW_CRUISE_PX
    return true
  }

  function syncFlowCopies() {
    const track = trackRef.current
    const viewport = viewportRef.current
    if (!track || !viewport) return
    const cycle = cycleWidthOf(track)
    if (!(cycle > 1)) return
    const needed = flowCopyCount(viewport.clientWidth, cycle)
    setFlowCopies((current) => (current === needed ? current : needed))
  }

  function paintFlow() {
    const track = trackRef.current
    const cycle = flowRef.current.loop
    if (!track || !(cycle > 0)) return
    const x = wrapOffset(liveFlowOffset(), cycle)
    if (!Number.isFinite(x)) return
    const lead = track.childElementCount >= 3 ? cycle : 0
    track.style.transform = `translate3d(${-(x + lead)}px, 0, 0)`
  }

  function beginNudge(delta) {
    const root = viewportRef.current
    if (!root || !delta || !measureFlow()) return false
    const from = liveFlowOffset()
    const dur = readTokenMs(root, '--ds-duration-slow')
    flowRef.current.nudge = {
      from,
      to: from + delta,
      start: performance.now(),
      dur: dur > 0 ? dur : 1,
    }
    return true
  }

  useLayoutEffect(() => {
    if (!flowing) return
    syncFlowCopies()
    paintFlow()
  })

  function commit(next, fromUser = false) {
    const total = Math.max(pages, 1)
    const clamped = wraps
      ? ((next % total) + total) % total
      : Math.min(Math.max(next, 0), total - 1)
    if (flowing && fromUser && measureFlow()) {
      const from = wrapOffset(liveFlowOffset(), flowRef.current.loop)
      const desired = clamped * flowRef.current.stride
      if (beginNudge(shortestDelta(from, desired, flowRef.current.loop))) return
    }
    if (fromUser) setResumeToken((value) => value + 1)
    if (!controlled) setUncontrolled(clamped)
    if (onIndexChange) onIndexChange(clamped)
  }

  commitRef.current = commit
  stepRef.current = step

  function step(delta, fromUser = false) {
    if (flowing && measureFlow() && beginNudge(delta * flowRef.current.stride)) return
    const next = index + delta
    if (!wraps && (next < 0 || next > pages - 1)) return
    commit(next, fromUser)
  }

  const playing =
    autoplay &&
    !flow &&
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

  useEffect(() => {
    if (!flowing) return undefined
    const root = viewportRef.current
    if (!root) return undefined
    const motion = flowRef.current
    motion.speed = hoverRef.current ? FLOW_HOVER_PX : FLOW_CRUISE_PX
    let last = 0
    let frame = 0
    let stopped = false

    const tick = (now) => {
      if (stopped) return
      frame = window.requestAnimationFrame(tick)
      const track = trackRef.current
      if (!track) return
      const dt = flowDt(now, last)
      last = now
      if (!(dt > 0)) {
        if (!(motion.loop > 0)) measureFlow()
        paintFlow()
        return
      }
      if (!(motion.loop > 0) && !measureFlow()) return
      const cycle = motion.loop
      if (!(cycle > 0)) return
      const target = dragActiveRef.current
        ? motion.speed
        : (hoverRef.current ? FLOW_HOVER_PX : FLOW_CRUISE_PX)
      motion.speed = approachSpeed(motion.speed, target, dt)

      if (motion.nudge) {
        const dur = motion.nudge.dur > 0 ? motion.nudge.dur : 1
        const amount = Math.min(1, (now - motion.nudge.start) / dur)
        const value = motion.nudge.from + (motion.nudge.to - motion.nudge.from) * easeStandard(amount)
        motion.offset = amount >= 1 ? wrapOffset(motion.nudge.to, cycle) : value
        if (amount >= 1) motion.nudge = null
      } else if (!dragActiveRef.current) {
        motion.offset = wrapOffset(motion.offset + motion.speed * dt, cycle)
      }

      paintFlow()
      const page = flowDot(
        wrapOffset(motion.offset, cycle),
        motion.stride,
        countRef.current,
        pagesRef.current,
      )
      if (page !== indexRef.current) {
        indexRef.current = page
        setUncontrolled(page)
      }
    }

    const onResize = () => {
      if (!trackRef.current) return
      measureFlow()
      syncFlowCopies()
    }
    frame = window.requestAnimationFrame(tick)
    const resize = new ResizeObserver(onResize)
    resize.observe(root)
    if (trackRef.current) resize.observe(trackRef.current)
    window.addEventListener('resize', onResize)

    return () => {
      stopped = true
      window.cancelAnimationFrame(frame)
      resize.disconnect()
      window.removeEventListener('resize', onResize)
      dragActiveRef.current = false
      if (trackRef.current) trackRef.current.style.transform = ''
    }
  }, [flowing])

  useEffect(() => {
    const el = viewportRef.current
    if (!el) return undefined
    const onWheel = (event) => {
      if (!el.isConnected) return
      const scale = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? el.clientWidth : 1
      const deltaX = event.deltaX * scale
      const deltaY = event.deltaY * scale
      const delta = Math.abs(deltaX) > Math.abs(deltaY) ? deltaX : (event.shiftKey ? deltaY : 0)
      if (!delta) return
      if (!flowing && pagesRef.current <= 1) return
      event.preventDefault()
      if (flowing && measureFlow()) {
        const motion = flowRef.current
        motion.nudge = null
        motion.offset = wrapOffset(motion.offset + delta, motion.loop)
        paintFlow()
        return
      }
      wheelRef.current += delta
      if (Math.abs(wheelRef.current) < DRAG_THRESHOLD_PX) return
      const dir = wheelRef.current > 0 ? 1 : -1
      wheelRef.current = 0
      stepRef.current(dir, true)
    }
    el.addEventListener('wheel', onWheel, { passive: false })
    return () => el.removeEventListener('wheel', onWheel)
  }, [flowing])

  useEffect(() => () => window.clearTimeout(suppressTimer.current), [])

  function onKeyDown(event) {
    const tag = event.target?.tagName
    if (tag === 'INPUT' || tag === 'TEXTAREA' || event.target?.isContentEditable) return
    if (pages <= 1 && !flowing) return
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
    if ((pages <= 1 && !flowing) || event.button !== 0) return
    const interactive = event.target.closest?.('button, a')
    if (interactive?.closest('.vt-slider__prev, .vt-slider__next, .vt-slider__dot, .vt-slider__bar')) return
    dragRef.current = {
      x: event.clientX,
      y: event.clientY,
      lastX: event.clientX,
      active: true,
      axis: '',
      fromSlide: Boolean(interactive),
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
      try {
        event.currentTarget.setPointerCapture?.(event.pointerId)
      } catch {
        /* The pointer can already be gone. Drag still follows the move events. */
      }
      drag.lastX = event.clientX
    }
    if (drag.axis !== 'x') return
    event.preventDefault()
    if (drag.fromSlide && dragPassed(event.clientX - drag.x, (viewportRef.current?.clientWidth || 0) / shown)) {
      suppressClickRef.current = true
    }
    if (prefersReducedMotion()) return
    if (!dragging) setDragging(true)
    if (flowing && (flowRef.current.loop > 0 || measureFlow())) {
      const shift = event.clientX - drag.lastX
      drag.lastX = event.clientX
      dragActiveRef.current = true
      flowRef.current.nudge = null
      flowRef.current.offset = wrapOffset(flowRef.current.offset - shift, flowRef.current.loop)
      paintFlow()
      return
    }
    setDragX(dx)
  }

  function finishDrag(event) {
    const drag = dragRef.current
    dragRef.current = null
    const wasFlowDrag = dragActiveRef.current
    dragActiveRef.current = false
    setDragging(false)
    setDragX(0)
    if (suppressClickRef.current) {
      window.clearTimeout(suppressTimer.current)
      suppressTimer.current = window.setTimeout(() => {
        suppressClickRef.current = false
      }, 0)
    }
    if (!drag?.active || drag.axis !== 'x') return
    if (wasFlowDrag || event?.type === 'lostpointercapture') return
    const dx = event.clientX - drag.x
    const width = viewportRef.current?.clientWidth || 0
    if (dragPassed(dx, width / shown)) step(dx < 0 ? 1 : -1, true)
  }

  function onFocus(event) {
    const clone = event.target?.closest?.('.vt-slider__slide--clone')
    if (clone) {
      const home = slideNodes.current[Number(clone.dataset.index)]
      const control = home?.querySelector('button, a, input, textarea, select')
      if (control?.isConnected && !control.closest('.vt-slider__slide--clone')) control.focus()
      return
    }
    setFocused(true)
  }

  const many = pages > 1 || flowing
  const bar = controls === 'bar'
  const rootClass = [
    'vt-slider',
    className,
    dragging ? 'is-dragging' : '',
    bar ? 'vt-slider--bar' : '',
    flowing ? 'is-flowing' : '',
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
  const dotButtons = dots && pages > 1 ? (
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

  function renderSlide(slide, slideIndex, clone, copy = 0) {
    return (
      <div
        className={clone ? 'vt-slider__slide vt-slider__slide--clone' : 'vt-slider__slide'}
        key={clone ? `clone-${copy}-${slide.key ?? slideIndex}` : (slide.key ?? slideIndex)}
        data-index={slideIndex}
        aria-hidden={clone ? 'true' : undefined}
        ref={(node) => {
          if (copy > 1) return
          slideNodes.current[clone ? slides.length + slideIndex : slideIndex] = node
        }}
      >
        {clone && isValidElement(slide) ? cloneElement(slide, { tabIndex: -1 }) : slide}
      </div>
    )
  }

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
      onClickCapture={(event) => {
        if (!suppressClickRef.current) return
        suppressClickRef.current = false
        if (event.target?.closest?.('.vt-slider__prev, .vt-slider__next, .vt-slider__dot')) return
        event.preventDefault()
        event.stopPropagation()
      }}
      onPointerEnter={() => {
        hoverRef.current = true
        setHovered(true)
      }}
      onMouseEnter={() => {
        hoverRef.current = true
        setHovered(true)
      }}
      onPointerLeave={() => {
        hoverRef.current = false
        setHovered(false)
        setFocused(false)
      }}
      onMouseLeave={() => {
        hoverRef.current = false
        setHovered(false)
        setFocused(false)
      }}
      onLostPointerCapture={finishDrag}
      onFocus={onFocus}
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
          ref={trackRef}
          style={flowing ? undefined : {
            transform: `translateX(calc(${-index} * (100% + var(--slider-gap, 0px)) / ${shown} + ${dragging ? dragX : 0}px))`,
          }}
        >
          {flowing ? (
            Array.from({ length: flowCopies }, (_, copy) => (
              <div
                className="vt-slider__half"
                key={copy === 0 ? 'origin' : `copy-${copy}`}
                aria-hidden={copy === 0 ? undefined : 'true'}
              >
                {slides.map((slide, slideIndex) => renderSlide(slide, slideIndex, copy !== 0, copy))}
              </div>
            ))
          ) : slides.map((slide, slideIndex) => renderSlide(slide, slideIndex, false))}
        </div>
      </div>
      {many ? (
        <>
          <p className="vt-slider__status" aria-live={playing || flowing ? 'off' : 'polite'}>
            {t('slider.position', { current: index + 1, total: pages })}
          </p>
          {bar ? (
            <div className="vt-slider__bar">
              {prevButton}
              {dotButtons ?? <span className="vt-slider__dots" />}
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
