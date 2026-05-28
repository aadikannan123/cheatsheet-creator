import React, { useState } from 'react'
import useEditorStore from '../../store/useEditorStore'

export default function LineElement({ element, zoom, selected }) {
  const { setSelectedId, updateElement } = useEditorStore()
  const [dragging, setDragging] = useState(false)
  const [dragStart, setDragStart] = useState(null)

  const { x1, y1, x2, y2, color = '#1a1a1a', strokeWidth = 2 } = element

  // Bounding box for the SVG container
  const minX = Math.min(x1, x2)
  const minY = Math.min(y1, y2)
  const maxX = Math.max(x1, x2)
  const maxY = Math.max(y1, y2)
  const pad = (strokeWidth + 8) * zoom
  const svgW = (maxX - minX) * zoom + pad * 2
  const svgH = (maxY - minY) * zoom + pad * 2

  const lx1 = (x1 - minX) * zoom + pad
  const ly1 = (y1 - minY) * zoom + pad
  const lx2 = (x2 - minX) * zoom + pad
  const ly2 = (y2 - minY) * zoom + pad

  const handleMouseDown = (e) => {
    e.stopPropagation()
    setSelectedId(element.id)
    setDragging(true)
    setDragStart({ mx: e.clientX, my: e.clientY, x1, y1, x2, y2 })
  }

  const handleMouseMove = (e) => {
    if (!dragging || !dragStart) return
    const dx = (e.clientX - dragStart.mx) / zoom
    const dy = (e.clientY - dragStart.my) / zoom
    updateElement(element.id, {
      x1: dragStart.x1 + dx,
      y1: dragStart.y1 + dy,
      x2: dragStart.x2 + dx,
      y2: dragStart.y2 + dy,
    })
  }

  const handleMouseUp = () => setDragging(false)

  return (
    <svg
      style={{
        position: 'absolute',
        left: minX * zoom - pad,
        top:  minY * zoom - pad,
        width:  svgW,
        height: svgH,
        cursor: 'move',
        overflow: 'visible',
        zIndex: selected ? 10 : 1,
      }}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
    >
      {/* Invisible thick hit area */}
      <line
        x1={lx1} y1={ly1} x2={lx2} y2={ly2}
        stroke="transparent"
        strokeWidth={Math.max(16, strokeWidth * zoom + 10)}
        strokeLinecap="round"
      />
      {/* Actual visible line */}
      <line
        x1={lx1} y1={ly1} x2={lx2} y2={ly2}
        stroke={color}
        strokeWidth={strokeWidth * zoom}
        strokeLinecap="round"
      />
      {/* Selection handles */}
      {selected && (
        <>
          <circle cx={lx1} cy={ly1} r={5} fill="#6366f1" stroke="white" strokeWidth={1.5} style={{ cursor: 'crosshair' }} />
          <circle cx={lx2} cy={ly2} r={5} fill="#6366f1" stroke="white" strokeWidth={1.5} style={{ cursor: 'crosshair' }} />
        </>
      )}
    </svg>
  )
}
