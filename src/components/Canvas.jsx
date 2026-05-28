import React, { useRef, useCallback, useState } from 'react'
import useEditorStore from '../store/useEditorStore'
import TextElement from './elements/TextElement'
import ImageElement from './elements/ImageElement'
import LineElement from './elements/LineElement'
import DrawElement from './elements/DrawElement'

export default function Canvas() {
  const {
    pages, currentPageIndex, pageSize,
    zoom, activeTool, addElement, updateElement,
    selectedId, setSelectedId,
    gridSnap, snapSize,
    drawColor, drawStrokeWidth,
  } = useEditorStore()

  const page = pages[currentPageIndex]
  const pageRef = useRef()

  // Line tool state
  const [lineStart, setLineStart] = useState(null)
  const [linePreview, setLinePreview] = useState(null)

  // Draw tool state
  const [isDrawing, setIsDrawing] = useState(false)
  const [currentDrawId, setCurrentDrawId] = useState(null)

  const snap = useCallback((val) => {
    if (!gridSnap) return val
    return Math.round(val / snapSize) * snapSize
  }, [gridSnap, snapSize])

  const getPageCoords = useCallback((e) => {
    const rect = pageRef.current.getBoundingClientRect()
    return {
      x: (e.clientX - rect.left) / zoom,
      y: (e.clientY - rect.top)  / zoom,
    }
  }, [zoom])

  // ── Mouse down ────────────────────────────────────────────────────────────────
  const handleMouseDown = useCallback((e) => {
    if (!pageRef.current) return
    const { x, y } = getPageCoords(e)

    if (activeTool === 'text') {
      // Only add text when clicking directly on the page background
      if (e.target !== pageRef.current && !e.target.classList.contains('canvas-page')) return
      addElement({
        type: 'text',
        content: 'Double-click to edit',
        x: snap(x), y: snap(y),
        width: 200, height: 40,
        fontSize: 16,
        fontFamily: 'Inter',
        color: '#1a1a1a',
        bold: false, italic: false, underline: false,
        align: 'left',
      })
      return
    }

    if (activeTool === 'line') {
      e.preventDefault()
      setLineStart({ x: snap(x), y: snap(y) })
      setLinePreview(null)
      return
    }

    if (activeTool === 'draw') {
      e.preventDefault()
      setIsDrawing(true)
      // Create a new draw element with the first point
      const id = addElement({
        type: 'draw',
        points: [{ x, y }],
        color: drawColor ?? '#1a1a1a',
        strokeWidth: drawStrokeWidth ?? 3,
      })
      // Store the id via a ref trick — addElement returns void so we read from store
      return
    }

    // Select tool — deselect if clicking page background
    if (e.target === pageRef.current || e.target.classList.contains('canvas-page')) {
      setSelectedId(null)
    }
  }, [activeTool, addElement, setSelectedId, snap, getPageCoords, drawColor, drawStrokeWidth])

  // ── Mouse move ────────────────────────────────────────────────────────────────
  const handleMouseMove = useCallback((e) => {
    if (!pageRef.current) return
    const { x, y } = getPageCoords(e)

    if (activeTool === 'line' && lineStart) {
      setLinePreview({ x: snap(x), y: snap(y) })
      return
    }

    if (activeTool === 'draw' && isDrawing) {
      // Append point to the last draw element on the page
      const drawEls = page.elements.filter(el => el.type === 'draw')
      if (drawEls.length === 0) return
      const last = drawEls[drawEls.length - 1]
      updateElement(last.id, {
        points: [...last.points, { x, y }],
      })
    }
  }, [activeTool, lineStart, isDrawing, page, updateElement, snap, getPageCoords])

  // ── Mouse up ──────────────────────────────────────────────────────────────────
  const handleMouseUp = useCallback((e) => {
    if (!pageRef.current) return
    const { x, y } = getPageCoords(e)

    if (activeTool === 'line' && lineStart) {
      const x2 = snap(x)
      const y2 = snap(y)
      // Only add if it's not just a click (has some length)
      if (Math.abs(x2 - lineStart.x) > 3 || Math.abs(y2 - lineStart.y) > 3) {
        addElement({
          type: 'line',
          x1: lineStart.x, y1: lineStart.y,
          x2, y2,
          color: drawColor ?? '#1a1a1a',
          strokeWidth: drawStrokeWidth ?? 2,
        })
      }
      setLineStart(null)
      setLinePreview(null)
      return
    }

    if (activeTool === 'draw' && isDrawing) {
      setIsDrawing(false)
    }
  }, [activeTool, lineStart, isDrawing, addElement, snap, getPageCoords, drawColor, drawStrokeWidth])

  const scaledWidth  = pageSize.width  * zoom
  const scaledHeight = pageSize.height * zoom

  // Cursor style per tool
  const cursorMap = {
    text:   'text',
    line:   'crosshair',
    draw:   'crosshair',
    select: 'default',
    image:  'default',
  }

  return (
    <div
      className="flex-1 overflow-auto canvas-grid bg-[#0d0d18] flex items-start justify-center"
      style={{ padding: '40px' }}
    >
      {/* The white page */}
      <div
        id="canvas-export"
        ref={pageRef}
        className="canvas-page relative bg-white shadow-2xl shadow-black/60 shrink-0 select-none"
        style={{
          width:  scaledWidth,
          height: scaledHeight,
          cursor: cursorMap[activeTool] ?? 'default',
        }}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
      >
        {/* Grid overlay */}
        {gridSnap && (
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              backgroundImage: `
                linear-gradient(rgba(99,102,241,0.07) 1px, transparent 1px),
                linear-gradient(90deg, rgba(99,102,241,0.07) 1px, transparent 1px)
              `,
              backgroundSize: `${snapSize * zoom}px ${snapSize * zoom}px`,
            }}
          />
        )}

        {/* Elements */}
        {page.elements.map(el => {
          if (el.type === 'text') return (
            <TextElement key={el.id} element={el} zoom={zoom} selected={selectedId === el.id} snap={snap} />
          )
          if (el.type === 'image') return (
            <ImageElement key={el.id} element={el} zoom={zoom} selected={selectedId === el.id} snap={snap} />
          )
          if (el.type === 'line') return (
            <LineElement key={el.id} element={el} zoom={zoom} selected={selectedId === el.id} />
          )
          if (el.type === 'draw') return (
            <DrawElement key={el.id} element={el} zoom={zoom} selected={selectedId === el.id} />
          )
          return null
        })}

        {/* Line preview while dragging */}
        {activeTool === 'line' && lineStart && linePreview && (
          <svg
            style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none', overflow: 'visible' }}
          >
            <line
              x1={lineStart.x * zoom} y1={lineStart.y * zoom}
              x2={linePreview.x * zoom} y2={linePreview.y * zoom}
              stroke={drawColor ?? '#1a1a1a'}
              strokeWidth={(drawStrokeWidth ?? 2) * zoom}
              strokeLinecap="round"
              strokeDasharray="6 4"
              opacity={0.7}
            />
          </svg>
        )}
      </div>
    </div>
  )
}
