import * as THREE from 'three'

function makeCanvas(w, h) {
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  return { canvas, ctx: canvas.getContext('2d') }
}

function roundRectPath(ctx, x, y, w, h, r) {
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.arcTo(x + w, y, x + w, y + h, r)
  ctx.arcTo(x + w, y + h, x, y + h, r)
  ctx.arcTo(x, y + h, x, y, r)
  ctx.arcTo(x, y, x + w, y, r)
  ctx.closePath()
}

// Re-draw once the web fonts have actually loaded so the canvas texture
// doesn't stay stuck on the fallback system font forever.
function redrawOnFontsReady(draw) {
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(draw).catch(() => {})
  }
}

/** The animated execution/BTC chart panel — the phone's original screen content. */
export function createExecutionTexture() {
  const { canvas, ctx } = makeCanvas(512, 512)
  const data = []
  for (let i = 0; i < 40; i++) data.push(50 + Math.sin(i * 0.4) * 10)
  const texture = new THREE.CanvasTexture(canvas)

  function draw() {
    ctx.fillStyle = '#0b0d10'
    ctx.fillRect(0, 0, 512, 512)
    ctx.fillStyle = 'rgba(255,255,255,0.55)'
    ctx.font = '600 20px Inter, sans-serif'
    ctx.fillText('BTC / USD', 28, 56)
    ctx.fillStyle = '#5eead4'
    ctx.font = '700 40px "Space Grotesk", sans-serif'
    ctx.fillText('$67,248', 28, 106)
    ctx.fillStyle = '#34d399'
    ctx.font = '600 15px Inter, sans-serif'
    ctx.fillText('▲ 2.41%', 28, 130)

    const top = 165, h = 250, left = 24, w = 464
    const max = Math.max(...data), min = Math.min(...data)
    ctx.beginPath()
    data.forEach((v, i) => {
      const x = left + (i / (data.length - 1)) * w
      const y = top + h - ((v - min) / (max - min || 1)) * h
      if (i === 0) ctx.moveTo(x, y)
      else ctx.lineTo(x, y)
    })
    ctx.strokeStyle = '#5eead4'
    ctx.lineWidth = 4
    ctx.shadowColor = '#5eead4'
    ctx.shadowBlur = 18
    ctx.stroke()
    ctx.shadowBlur = 0
    ctx.lineTo(left + w, top + h)
    ctx.lineTo(left, top + h)
    ctx.closePath()
    const grad = ctx.createLinearGradient(0, top, 0, top + h)
    grad.addColorStop(0, 'rgba(94,234,212,0.35)')
    grad.addColorStop(1, 'rgba(94,234,212,0)')
    ctx.fillStyle = grad
    ctx.fill()

    texture.needsUpdate = true
  }

  draw()
  redrawOnFontsReady(draw)

  function tick() {
    data.shift()
    data.push(50 + Math.sin(Date.now() * 0.0006) * 14 + (Math.random() - 0.5) * 10)
    draw()
  }

  return { texture, tick }
}

/** A static labelled panel — used for the Risk / Intelligence / Psychology layers. */
export function createPanelTexture(title, rows, accent) {
  const { canvas, ctx } = makeCanvas(512, 512)

  function draw() {
    ctx.fillStyle = '#0b0d10'
    ctx.fillRect(0, 0, 512, 512)
    ctx.fillStyle = accent
    ctx.font = '700 28px "Space Grotesk", sans-serif'
    ctx.fillText(title, 28, 58)
    ctx.fillStyle = 'rgba(255,255,255,0.35)'
    ctx.font = '500 13px Inter, sans-serif'
    ctx.fillText('ORCA · MAINFRAME', 28, 82)

    rows.forEach((r, i) => {
      const y = 130 + i * 92
      ctx.fillStyle = 'rgba(255,255,255,0.06)'
      roundRectPath(ctx, 24, y, 464, 70, 16)
      ctx.fill()
      ctx.fillStyle = 'rgba(255,255,255,0.55)'
      ctx.font = '500 16px Inter, sans-serif'
      ctx.fillText(r[0], 46, y + 30)
      ctx.fillStyle = accent
      ctx.font = '700 24px "Space Grotesk", sans-serif'
      ctx.fillText(r[1], 46, y + 56)
    })
  }

  draw()
  const texture = new THREE.CanvasTexture(canvas)
  redrawOnFontsReady(() => {
    draw()
    texture.needsUpdate = true
  })
  return texture
}
