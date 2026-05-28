import React, { useState, useRef, useEffect } from 'react'
import { Rnd } from 'react-rnd'
import useEditorStore from '../../store/useEditorStore'

export default function TextElement({ element, zoom, selected, snap }) {
  const { setSelectedId, updateElement, _pushHistory, pages } = useEditorStore()
  const [editing, setEditing] = useState(false)
  const textRef = useRef()

  const handleClick = (e) => {
    e.stopPropagation()
    setSelectedId(element.id)
  }

  const handleDoubleClick = (e) => {
    e.stopPropagation()
    setEditing(true)
  }

  useEffect(() => {
    if (editing && textRef.current) {
      textRef.current.focus()
      const range = document.createRange()
      range.selectNodeContents(textRef.current)
      const sel = window.getSelection()
      sel.removeAllRanges()
      sel.addRange(range)
    }
  }, [editing])

  const handleBlur = () => {
    setEditing(false)
    if (textRef.current) {
      updateElement(element.id, { content: textRef.current.innerText })
    }
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Escape') {
      setEditing(false)
    }
    e.stopPropagation()
  }

  const fontStyle = [
    element.bold      ? 'bold'      : 'normal',
    element.italic    ? 'italic'    : 'normal',
  ]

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
      onDoubleClick={handleDoubleClick}
      disableDragging={editing}
      bounds="parent"
      style={{ zIndex: selected ? 10 : 1 }}
      enableResizing={selected}
    >
      <div
        className={`w-full h-full relative ${selected ? 'element-selected' : ''}`}
        style={{ cursor: editing ? 'text' : 'move' }}
      >
        <div
          ref={textRef}
          contentEditable={editing}
          suppressContentEditableWarning
          onBlur={handleBlur}
          onKeyDown={handleKeyDown}
          style={{
            width: '100%',
            height: '100%',
            fontSize:   `${element.fontSize * zoom}px`,
            fontFamily: element.fontFamily,
            color:      element.color,
            fontWeight: element.bold      ? 'bold'   : 'normal',
            fontStyle:  element.italic    ? 'italic' : 'normal',
            textDecoration: element.underline ? 'underline' : 'none',
            textAlign:  element.align || 'left',
            outline: 'none',
            overflow: 'hidden',
            wordBreak: 'break-word',
            whiteSpace: 'pre-wrap',
            userSelect: editing ? 'text' : 'none',
            lineHeight: 1.4,
            padding: '2px 4px',
          }}
        >
          {element.content}
        </div>

        {/* Resize handles shown when selected */}
        {selected && !editing && (
          <div className="absolute -top-1 -left-1 w-2 h-2 bg-indigo-500 rounded-full border border-white" />
        )}
      </div>
    </Rnd>
  )
}
