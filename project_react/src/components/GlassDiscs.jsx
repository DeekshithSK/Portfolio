import { useEffect, useRef } from 'react'
import { createGlassRenderer } from './glassRenderer'

// Keep the same animation and silhouette on devices without hardware WebGL.
function createCanvasRenderer(canvas) {
  const ctx = canvas.getContext('2d')
  if (!ctx) return null

  return {
    begin() { ctx.clearRect(0, 0, canvas.width, canvas.height) },
    disc(x, y, radius, angle, tilt) {
      ctx.save()
      ctx.translate(x, y)
      ctx.rotate(tilt)
      ctx.scale(radius, radius)
      const c = Math.abs(Math.cos(angle))
      const shift = .202 * Math.sin(angle) * Math.sign(Math.cos(angle))
      const width = Math.max(.003, c)
      const rim = ctx.createLinearGradient(0, -1, 0, 1)
      const colors = ['#894cc8', '#fce5ff', '#b27ce4', '#100920', '#030108', '#f6cdff', '#cda0ed']
      colors.forEach((color, i) => rim.addColorStop(i / (colors.length - 1), color))
      ctx.fillStyle = rim
      ctx.strokeStyle = '#e7bdff'
      ctx.lineWidth = .016
      ctx.shadowBlur = radius * .15
      ctx.shadowColor = '#bb66fc'
      ctx.beginPath()
      ctx.ellipse(-Math.abs(shift), 0, width, 1, 0, Math.PI / 2, 1.5 * Math.PI)
      ctx.ellipse(Math.abs(shift), 0, width, 1, 0, -Math.PI / 2, Math.PI / 2)
      ctx.closePath()
      ctx.fill()
      ctx.stroke()
      ctx.shadowBlur = 0
      ctx.translate(shift, 0)
      ctx.scale(width, 1)
      const face = ctx.createLinearGradient(-1, -.35, 1, .65)
      const shine = .5 + .43 * Math.sin(2 * angle)
      face.addColorStop(0, '#442974')
      face.addColorStop(shine - .05, '#603982')
      face.addColorStop(shine + .05, '#bd82ce')
      face.addColorStop(1, '#efd4ff')
      ctx.fillStyle = face
      ctx.strokeStyle = rim
      ctx.lineWidth = .088
      ctx.beginPath()
      ctx.arc(0, 0, .95, 0, 2 * Math.PI)
      ctx.fill()
      ctx.stroke()
      ctx.restore()
    },
    dispose() {},
  }
}

export default function GlassDiscs() {
  const host = useRef(null)

  useEffect(() => {
    const container = host.current
    let canvas = document.createElement('canvas')
    const gl = canvas.getContext('webgl2', { antialias: false, depth: false, stencil: false })
    let renderer = gl && createGlassRenderer(gl)
    if (!renderer) {
      if (gl) canvas = document.createElement('canvas')
      renderer = createCanvasRenderer(canvas)
    }
    if (!renderer) return
    container.append(canvas)

    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const pointer = { x: -10, y: -10 }
    const turns = new Map()
    let time = 0
    let last = 0
    let frameId = 0
    let lost = false

    function draw(now) {
      frameId = 0
      if (document.hidden || lost) return
      const reduced = motion.matches
      const dt = last ? Math.min(.08, (now - last) / 1000) : 0
      if (!reduced) time += dt
      last = now

      const { width, height } = canvas
      const portrait = height > width
      const length = Math.max(width, height)
      const aspect = Math.min(width, height) / length
      const travel = time / 4.5
      renderer.begin()

      // Perspective increases both spacing and diameter along the curve.
      // Indices belong to the moving discs, keeping their spins continuous.
      const first = -3 - Math.floor(travel)
      const lastDisc = first + 10
      turns.delete(lastDisc + 1)
      const slope = .36 + .18 * aspect
      const bend = 1.95 - .7 * aspect
      for (let i = first; i <= lastDisc; i++) {
        const u = .653 * Math.pow(1.155, i + travel) - .584
        if (u < -.17 || u > 1.22) continue
        const t = u - .5
        const v = .445 + t * (slope + bend * t * t)
        const x = width * (portrait ? v : u)
        const y = height * (portrait ? u : v)
        const radius = length * (.07 + .021 * u + .015 * u * u) * (1 + .17 * aspect * aspect)
        const tangent = Math.atan(aspect * (slope + 3 * bend * t * t))
        const tilt = (portrait ? Math.PI / 2 - tangent : tangent) + .07 * Math.sin(i * 6.73 + time * .7)
        const phase = 1.9 + 1.8 * i + time * .81 + .2 * Math.sin(i * 1.55 + time * .72)
        const spin = phase + .265 * Math.sin(2 * phase)

        // Turn toward the pointer, then ease back into the original rotation.
        const dx = (pointer.x * width - x) / radius
        const dy = (pointer.y * height - y) / radius
        const hovering = !reduced && dx * dx + dy * dy < 1
        const turn = turns.get(i) ?? { offset: 0, target: null }
        if (hovering) turn.target ??= Math.round(spin / Math.PI) * Math.PI
        else turn.target = null
        const offset = hovering ? turn.target - spin + .13 * (dx * Math.cos(tilt) + dy * Math.sin(tilt)) : 0
        turn.offset += (offset - turn.offset) * (1 - Math.exp(-dt * (hovering ? 16 : 5)))
        turns.set(i, turn)
        renderer.disc(x, y, radius, spin + turn.offset, tilt)
      }
      if (!reduced) frameId = requestAnimationFrame(draw)
    }

    function wake() {
      if (frameId || document.hidden || lost) return
      last = 0
      frameId = requestAnimationFrame(draw)
    }
    function resize() {
      const { clientWidth: w, clientHeight: h } = container
      if (!w || !h) return
      const scale = Math.min(window.devicePixelRatio, 2, Math.sqrt(3000000 / (w * h)))
      canvas.width = Math.round(w * scale)
      canvas.height = Math.round(h * scale)
      wake()
    }
    function move(event) {
      if (motion.matches) return
      const rect = canvas.getBoundingClientRect()
      pointer.x = (event.clientX - rect.left) / rect.width
      pointer.y = (event.clientY - rect.top) / rect.height
    }
    function leave() {
      pointer.x = pointer.y = -10
    }

    const events = new AbortController()
    const options = { passive: true, signal: events.signal }
    const observer = new ResizeObserver(resize)
    observer.observe(container)
    resize()
    window.addEventListener('pointermove', move, options)
    window.addEventListener('pointerdown', move, options)
    window.addEventListener('pointerup', event => { if (event.pointerType !== 'mouse') leave() }, options)
    window.addEventListener('pointercancel', leave, options)
    document.documentElement.addEventListener('pointerleave', leave, options)
    window.addEventListener('blur', leave, options)
    document.addEventListener('visibilitychange', wake, options)
    motion.addEventListener('change', wake, options)
    canvas.addEventListener('webglcontextlost', event => {
      event.preventDefault()
      lost = true
    }, { signal: events.signal })
    canvas.addEventListener('webglcontextrestored', () => {
      renderer = createGlassRenderer(gl)
      lost = !renderer
      wake()
    }, options)

    return () => {
      cancelAnimationFrame(frameId)
      events.abort()
      observer.disconnect()
      renderer?.dispose()
      canvas.remove()
    }
  }, [])

  return <div className="scene" aria-hidden="true" ref={host} />
}
