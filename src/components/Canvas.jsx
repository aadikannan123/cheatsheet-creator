import React, { useRef, useCallback } from 'react'
import useEditorStore from '../store/useEditorStore'
import TextElement from './elements/TextElement'
import ImageElement from './elements/ImageElement'

export default function Canvas() {
  const {
    pages, currentPageIndex, pageSize,
    zoom, activeTool, addElement,
    selectedId, setSelectedId,
    gridSnap, snapSize,
  } = useEditorStore()

  const page = pages[currentPageIndex]
  const canvasRef = useRef()

  const snap = useCallback((val) => {
    if (!gridSnap) return val
    return Math.round(val / snapSize) * snapSize
  }, [gridSnap, snapSize])

  const handleCanvasClick = useCallback((e) => {
    if (e.target !== canvasRef.current && !e.target.classList.contains('canvas-page')) return

    if (activeTool === 'text') {
      const rect = canvasRef.current.getBoundingClientRect()
      const pageEl = canvasRef.current.querySelector('.canvas-page')
      const pageRect = pageEl.getBoundingClientRect()

      const x = snap((e.clientX - pageRect.left) / zoom)
      const y = snap((e.clientY - pageRect.top) / zoom)

      addElement({
        type: 'text',
        content: 'Double-click to edit',
        x, y,
        width: 200,
        height: 40,
        fontSize: 16,
        fontFamily: 'Inter',
        color: '#1a1a1a',
        bold: false,
        italic: false,
        underline: false,
        align: 'left',
      })
    } else {
      setSelectedId(null)
    }
  }, [activeTool, addElement, setSelectedId, zoom, snap])

  const scaledWidth  = pageSize.width  * zoom
  const scaledHeight = pageSize.height * zoom

  return (
    <div
      className="flex-1 overflow-auto canvas-grid bg-[#0d0d18] flex items-start justify-center"
      style={{ padding: '40px' }}
      onClick={handleCanvasClick}
      ref={canvasRef}
    >
      {/* The white page */}
      <div
        id="canvas-export"
        className="canvas-page relative bg-white shadow-2xl shadow-black/60 shrink-0"
        style={{
          width:  scaledWidth,
          height: scaledHeight,
          cursor: activeTool === 'text' ? 'text' : 'default',
        }}
      >
        {/* Grid overlay (visual only) */}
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
          if (el.type === 'text') {
            return (
              <TextElement
                key={el.id}
                element={el}
                zoom={zoom}
                selected={selectedId === el.id}
                snap={snap}
              />
            )
          }
          if (el.type === 'image') {
            return (
              <ImageElement
                key={el.id}
                element={el}
                zoom={zoom}
                selected={selectedId === el.id}
                snap={snap}
              />
            )
          }
          return null
        })}
      </div>
    </div>
  )
}
