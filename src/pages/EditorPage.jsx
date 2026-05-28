import React, { useEffect, useCallback } from 'react'
import TopToolbar from '../components/TopToolbar'
import LeftSidebar from '../components/LeftSidebar'
import Canvas from '../components/Canvas'
import RightSidebar from '../components/RightSidebar'
import useEditorStore from '../store/useEditorStore'

export default function EditorPage() {
  const { copyElement, pasteElement, deleteElement, selectedId, undo, redo, autosave } = useEditorStore()

  // Keyboard shortcuts
  const handleKeyDown = useCallback((e) => {
    const tag = e.target.tagName.toLowerCase()
    const isInput = tag === 'input' || tag === 'textarea' || e.target.isContentEditable

    const ctrl = e.ctrlKey || e.metaKey

    // Always intercept Ctrl+S to prevent browser "Save webpage" dialog
    if (ctrl && e.key === 's') {
      e.preventDefault()
      autosave()
      return
    }

    if (isInput) return

    if (ctrl && e.key === 'z') { e.preventDefault(); undo() }
    if (ctrl && e.key === 'y') { e.preventDefault(); redo() }
    if (ctrl && e.key === 'c') { e.preventDefault(); copyElement() }
    if (ctrl && e.key === 'v') { e.preventDefault(); pasteElement() }
    if ((e.key === 'Delete' || e.key === 'Backspace') && selectedId) {
      e.preventDefault()
      deleteElement(selectedId)
    }
  }, [copyElement, pasteElement, deleteElement, selectedId, undo, redo, autosave])

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [handleKeyDown])

  // Autosave every 5 seconds
  useEffect(() => {
    const interval = setInterval(autosave, 5000)
    return () => clearInterval(interval)
  }, [autosave])

  return (
    <div className="flex flex-col h-screen w-screen overflow-hidden bg-[#0f0f13]">
      <TopToolbar />
      <div className="flex flex-1 overflow-hidden">
        <LeftSidebar />
        <Canvas />
        <RightSidebar />
      </div>
    </div>
  )
}
