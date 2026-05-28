import React from 'react'
import useEditorStore from '../../store/useEditorStore'

export default function DrawElement({ element, zoom, selected }) {
  const { setSelectedId } = useEditorStore()

  const { points = [], color = '#1a1a1a', strokeWidth = 3 } = element

  if (points.length < 2) return null

  // Build SVG path from points
  const d = points.reduce((acc, pt, i) => {
    const x = pt.x * zoom
    const y = pt.y * zoom
    return i === 0 ? `M ${x} ${y}` : `${acc} L ${x} ${y}`
  }, '')

  // Bounding box
  const xs = points.map(p => p.x * zoom)
  const ys = points.map(p => p.y * zoom)
  const minX = Math.min(...xs)
  const minY = Math.min(...ys)
  const maxX = Math.max(...xs)
  const maxY = Math.max(...ys)
  const pad = strokeWidth * zoom + 4

  return (
    <svg
      style={{
        position: 'absolute',
        left: 0,
        top: 0,
        width: '100%',
        height: '100%',
        overflow: 'visible',
        pointerEvents: 'none',
        zIndex: selected ? 10 : 1,
      }}
    >
      {/* Invisible hit area */}
      <path
        d={d}
        fill="none"
        stroke="transparent"
        strokeWidth={Math.max(16, strokeWidth * zoom + 8)}
        strokeLinecap="round"
        strokeLinejoin="round"
        style={{ pointerEvents: 'stroke', cursor: 'pointer' }}
        onClick={(e) => { e.stopPropagation(); setSelectedId(element.id) }}
      />
      {/* Visible stroke */}
      <path
        d={d}
        fill="none"
        stroke={color}
        strokeWidth={strokeWidth * zoom}
        strokeLinecap="round"
        strokeLinejoin="round"
        style={{ pointerEvents: 'none' }}
      />
      {/* Selection outline */}
      {selected && (
        <path
          d={d}
          fill="none"
          stroke="#6366f1"
          strokeWidth={strokeWidth * zoom + 4}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeOpacity={0.4}
          style={{ pointerEvents: 'none' }}
        />
      )}
    </svg>
  )
}
