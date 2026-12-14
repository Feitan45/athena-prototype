import { useEffect, useRef } from 'react'

/*
  DrawingCanvas — a transparent canvas laid exactly over the card image.

  - Works with mouse, finger and stylus (pointer events). `touch-action: none` stops the page
    from scrolling while you draw.
  - Strokes are stored in the IMAGE's pixels (imageSize, e.g. 399 × 445), not the screen's,
    so a drawing means the same thing on a phone and on desktop — that's what grading reads.
  - tool 'pen' draws; tool 'eraser' removes any whole stroke it touches.
  - Controlled: the parent owns `strokes`; each finished gesture calls onChange(newStrokes) once,
    so one undo undoes one whole line (or one whole eraser swipe).
*/
const LINE_WIDTH = 4 // screen px
const ERASER_RADIUS = 14 // screen px
const MIN_STEP = 2 // image px between saved points (keeps strokes small)

export default function DrawingCanvas({ strokes, onChange, tool, imageSize, disabled, faded, label }) {
  const canvasRef = useRef(null)
  const gesture = useRef(null) // { pointerId, stroke? , kept? } while a finger/mouse is down
  const [imgW, imgH] = imageSize

  // Keep the canvas sharp at any size / screen density, and redraw when strokes change.
  useEffect(() => {
    const canvas = canvasRef.current
    const resize = () => {
      const dpr = window.devicePixelRatio || 1
      canvas.width = Math.round(canvas.clientWidth * dpr)
      canvas.height = Math.round(canvas.clientHeight * dpr)
      paint(gesture.current?.kept ?? strokes, gesture.current?.stroke)
    }
    resize()
    const observer = new ResizeObserver(resize)
    observer.observe(canvas)
    return () => observer.disconnect()
  }, [strokes])

  function paint(list, extra) {
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    const scaleX = canvas.width / imgW
    const scaleY = canvas.height / imgH
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    ctx.lineWidth = LINE_WIDTH * (window.devicePixelRatio || 1)
    ctx.strokeStyle = getComputedStyle(canvas).getPropertyValue('--color-primary')
    for (const s of extra ? [...list, extra] : list) {
      ctx.beginPath()
      s.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x * scaleX, p.y * scaleY) : ctx.lineTo(p.x * scaleX, p.y * scaleY)))
      if (s.length === 1) ctx.lineTo(s[0].x * scaleX + 0.1, s[0].y * scaleY) // a tap shows as a dot
      ctx.stroke()
    }
  }

  // Screen position → image pixels.
  function toImage(e) {
    const r = canvasRef.current.getBoundingClientRect()
    return { x: ((e.clientX - r.left) / r.width) * imgW, y: ((e.clientY - r.top) / r.height) * imgH }
  }

  function eraseAt(pt) {
    const r = canvasRef.current.getBoundingClientRect()
    const radius = (ERASER_RADIUS / r.width) * imgW
    const g = gesture.current
    const before = g.kept.length
    g.kept = g.kept.filter((s) => !touches(s, pt, radius))
    if (g.kept.length !== before) paint(g.kept)
  }

  function onPointerDown(e) {
    if (disabled || gesture.current) return
    e.currentTarget.setPointerCapture(e.pointerId)
    const pt = toImage(e)
    if (tool === 'eraser') {
      gesture.current = { pointerId: e.pointerId, kept: strokes }
      eraseAt(pt)
    } else {
      gesture.current = { pointerId: e.pointerId, stroke: [pt] }
      paint(strokes, gesture.current.stroke)
    }
  }

  function onPointerMove(e) {
    const g = gesture.current
    if (!g || g.pointerId !== e.pointerId) return
    // Use every sample the browser collected (smoother lines on fast swipes).
    const events = e.nativeEvent.getCoalescedEvents?.() ?? [e]
    for (const ev of events.length ? events : [e]) {
      const pt = toImage(ev)
      if (g.kept) eraseAt(pt)
      else {
        const last = g.stroke[g.stroke.length - 1]
        if (Math.hypot(pt.x - last.x, pt.y - last.y) >= MIN_STEP) g.stroke.push(pt)
      }
    }
    if (g.stroke) paint(strokes, g.stroke)
  }

  function onPointerEnd(e) {
    const g = gesture.current
    if (!g || g.pointerId !== e.pointerId) return
    gesture.current = null
    if (g.stroke) onChange([...strokes, g.stroke])
    else if (g.kept.length !== strokes.length) onChange(g.kept)
  }

  return (
    <canvas
      ref={canvasRef}
      role="img"
      aria-label={label}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerEnd}
      onPointerCancel={onPointerEnd}
      className={
        'absolute inset-0 size-full touch-none transition-opacity duration-(--duration-base) ease-(--ease-out-soft) ' +
        (faded ? 'opacity-40 ' : '') +
        (disabled ? 'pointer-events-none' : tool === 'eraser' ? 'cursor-cell' : 'cursor-crosshair')
      }
    />
  )
}

/* Does the eraser circle touch any segment of this stroke? */
function touches(stroke, p, radius) {
  if (stroke.length === 1) return Math.hypot(stroke[0].x - p.x, stroke[0].y - p.y) <= radius
  for (let i = 1; i < stroke.length; i++) {
    if (distToSegment(p, stroke[i - 1], stroke[i]) <= radius) return true
  }
  return false
}

function distToSegment(p, a, b) {
  const dx = b.x - a.x
  const dy = b.y - a.y
  const len = dx * dx + dy * dy
  const t = len ? Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / len)) : 0
  return Math.hypot(p.x - (a.x + t * dx), p.y - (a.y + t * dy))
}
