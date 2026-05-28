import React from 'react'
import { Rnd } from 'react-rnd'
import useEditorStore from '../../store/useEditorStore'

export default function ImageElement({ element, zoom, selected, snap }) {
  const { setSelectedId, updateElement } = useEditorStore()

  const handleClick = (e) => {
    e.stopPropagation()
    setSelectedId(element.id)
  }

  return (
    <Rnd
      size={{ width: element.width * zoom, height: element.height * zoom }}
      position={{ x: element.x * zoom, y: element.y * zoom }}
      onDragStop={(e, d) => {
        updateElement(element.id, {
          x: snap(d.x / zoom),
          y: snap(d.y / zoom),
        })
      }}
      onResizeStop={(e, dir, ref, delta, pos) => {
        updateElement(element.id, {
          width:  snap(parseFloat(ref.style.width)  / zoom),
          height: snap(parseFloat(ref.style.height) / zoom),
          x: snap(pos.x / zoom),
          y: snap(pos.y / zoom),
        })
      }}
      onClick={handleClick}
      bounds="parent"
      lockAspectRatio={element.lockAspect ?? false}
      style={{ zIndex: selected ? 10 : 1 }}
      enableResizing={selected}
    >
      <div
        className={`w-full h-full ${selected ? 'element-selected' : ''}`}
        style={{ cursor: 'move' }}
      >
        <img
          src={element.src}
          alt=""
          draggable={false}
          style={{
            width: '100%',
            height: '100%',
            objectFit: element.objectFit || 'contain',
            opacity: element.opacity ?? 1,
            borderRadius: element.borderRadius ? `${element.borderRadius}px` : 0,
            pointerEvents: 'none',
            display: 'block',
          }}
        />
      </div>
    </Rnd>
  )
}
