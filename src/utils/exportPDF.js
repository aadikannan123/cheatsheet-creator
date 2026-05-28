import jsPDF from 'jspdf'

/**
 * Export pages to PDF by drawing elements directly onto an HTML5 Canvas.
 * This completely avoids html2canvas and its CSS parsing (which breaks on
 * Tailwind v4's oklab() color functions).
 */
export async function exportToPDF(pages, pageSize) {
  const { width, height } = pageSize
  const pxToPt = 0.75 // 1px = 0.75pt at 96 dpi

  const pdf = new jsPDF({
    orientation: width > height ? 'landscape' : 'portrait',
    unit: 'pt',
    format: [width * pxToPt, height * pxToPt],
  })

  for (let i = 0; i < pages.length; i++) {
    const page = pages[i]

    // Create an offscreen canvas at 2× for crisp output
    const scale = 2
    const canvas = document.createElement('canvas')
    canvas.width  = width  * scale
    canvas.height = height * scale
    const ctx = canvas.getContext('2d')

    // White background
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0, 0, canvas.width, canvas.height)

    ctx.scale(scale, scale)

    // Draw each element
    for (const el of page.elements) {
      if (el.type === 'text') {
        drawText(ctx, el)
      } else if (el.type === 'image') {
        await drawImage(ctx, el)
      } else if (el.type === 'line') {
        drawLine(ctx, el)
      } else if (el.type === 'draw') {
        drawFreehand(ctx, el)
      }
    }

    const imgData = canvas.toDataURL('image/png')

    if (i > 0) {
      pdf.addPage([width * pxToPt, height * pxToPt], width > height ? 'landscape' : 'portrait')
    }

    pdf.addImage(imgData, 'PNG', 0, 0, width * pxToPt, height * pxToPt)
  }

  pdf.save('cheatsheet.pdf')
}

// ── Draw a text element ───────────────────────────────────────────────────────

function drawText(ctx, el) {
  ctx.save()

  const {
    x, y, width, height,
    content = '',
    fontSize = 16,
    fontFamily = 'Arial',
    color = '#000000',
    bold = false,
    italic = false,
    underline = false,
    align = 'left',
  } = el

  // Build font string
  const weight = bold   ? 'bold'   : 'normal'
  const style  = italic ? 'italic' : 'normal'
  ctx.font = `${style} ${weight} ${fontSize}px ${fontFamily}, Arial, sans-serif`
  ctx.fillStyle = color
  ctx.textBaseline = 'top'

  // Text alignment
  let textX = x
  if (align === 'center') {
    ctx.textAlign = 'center'
    textX = x + width / 2
  } else if (align === 'right') {
    ctx.textAlign = 'right'
    textX = x + width
  } else {
    ctx.textAlign = 'left'
    textX = x
  }

  // Clip to element bounds
  ctx.beginPath()
  ctx.rect(x, y, width, height)
  ctx.clip()

  // Word-wrap and draw lines
  const lineHeight = fontSize * 1.4
  const lines = wrapText(ctx, content, width)
  lines.forEach((line, idx) => {
    const lineY = y + idx * lineHeight
    if (lineY + lineHeight > y + height) return // clip overflow
    ctx.fillText(line, textX, lineY)

    // Underline
    if (underline) {
      const metrics = ctx.measureText(line)
      const lineWidth = metrics.width
      const underlineY = lineY + fontSize + 1
      let ulX = textX
      if (align === 'center') ulX = textX - lineWidth / 2
      if (align === 'right')  ulX = textX - lineWidth
      ctx.strokeStyle = color
      ctx.lineWidth = Math.max(1, fontSize / 14)
      ctx.beginPath()
      ctx.moveTo(ulX, underlineY)
      ctx.lineTo(ulX + lineWidth, underlineY)
      ctx.stroke()
    }
  })

  ctx.restore()
}

// Simple word-wrap: split on newlines first, then wrap long lines
function wrapText(ctx, text, maxWidth) {
  const result = []
  const paragraphs = text.split('\n')
  for (const para of paragraphs) {
    if (para === '') { result.push(''); continue }
    const words = para.split(' ')
    let line = ''
    for (const word of words) {
      const test = line ? line + ' ' + word : word
      if (ctx.measureText(test).width > maxWidth && line) {
        result.push(line)
        line = word
      } else {
        line = test
      }
    }
    if (line) result.push(line)
  }
  return result.length ? result : ['']
}

// ── Draw an image element ─────────────────────────────────────────────────────

function drawImage(ctx, el) {
  return new Promise((resolve) => {
    const { x, y, width, height, src, opacity = 1, borderRadius = 0, objectFit = 'contain' } = el

    const img = new Image()
    img.crossOrigin = 'anonymous'

    img.onload = () => {
      ctx.save()
      ctx.globalAlpha = opacity

      // Apply border radius clipping
      if (borderRadius > 0) {
        roundedRect(ctx, x, y, width, height, borderRadius)
        ctx.clip()
      }

      // Calculate draw coords based on objectFit
      let dx = x, dy = y, dw = width, dh = height
      let sx = 0, sy = 0, sw = img.width, sh = img.height

      if (objectFit === 'cover') {
        const scale = Math.max(width / img.width, height / img.height)
        const scaledW = img.width  * scale
        const scaledH = img.height * scale
        sx = (img.width  - scaledW / scale) / 2
        sy = (img.height - scaledH / scale) / 2
        sw = img.width  - sx * 2
        sh = img.height - sy * 2
      } else if (objectFit === 'contain') {
        const scale = Math.min(width / img.width, height / img.height)
        dw = img.width  * scale
        dh = img.height * scale
        dx = x + (width  - dw) / 2
        dy = y + (height - dh) / 2
      }
      // 'fill' and 'none' use default dx/dy/dw/dh

      ctx.drawImage(img, sx, sy, sw, sh, dx, dy, dw, dh)
      ctx.restore()
      resolve()
    }

    img.onerror = () => {
      // Draw a placeholder box if image fails
      ctx.save()
      ctx.fillStyle = '#f0f0f0'
      ctx.fillRect(x, y, width, height)
      ctx.strokeStyle = '#cccccc'
      ctx.strokeRect(x, y, width, height)
      ctx.fillStyle = '#999999'
      ctx.font = '14px Arial'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText('Image', x + width / 2, y + height / 2)
      ctx.restore()
      resolve()
    }

    img.src = src
  })
}

// Draw a rounded rectangle path
function roundedRect(ctx, x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2)
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.lineTo(x + w - r, y)
  ctx.quadraticCurveTo(x + w, y, x + w, y + r)
  ctx.lineTo(x + w, y + h - r)
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h)
  ctx.lineTo(x + r, y + h)
  ctx.quadraticCurveTo(x, y + h, x, y + h - r)
  ctx.lineTo(x, y + r)
  ctx.quadraticCurveTo(x, y, x + r, y)
  ctx.closePath()
}

// ── Draw a straight line element ──────────────────────────────────────────────

function drawLine(ctx, el) {
  const { x1, y1, x2, y2, color = '#1a1a1a', strokeWidth = 2 } = el
  ctx.save()
  ctx.strokeStyle = color
  ctx.lineWidth = strokeWidth
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.moveTo(x1, y1)
  ctx.lineTo(x2, y2)
  ctx.stroke()
  ctx.restore()
}

// ── Draw a freehand drawing element ──────────────────────────────────────────

function drawFreehand(ctx, el) {
  const { points = [], color = '#1a1a1a', strokeWidth = 3 } = el
  if (points.length < 2) return
  ctx.save()
  ctx.strokeStyle = color
  ctx.lineWidth = strokeWidth
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  ctx.beginPath()
  ctx.moveTo(points[0].x, points[0].y)
  for (let i = 1; i < points.length; i++) {
    ctx.lineTo(points[i].x, points[i].y)
  }
  ctx.stroke()
  ctx.restore()
}
