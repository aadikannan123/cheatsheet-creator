import React, { useRef } from 'react'
import useEditorStore from '../store/useEditorStore'

const tools = [
  { id: 'select', icon: '↖',  label: 'Select' },
  { id: 'text',   icon: 'T',   label: 'Text' },
  { id: 'image',  icon: '🖼',  label: 'Image' },
  { id: 'line',   icon: '╱',   label: 'Line' },
  { id: 'draw',   icon: '✏️',  label: 'Draw' },
]

export default function LeftSidebar() {
  const { activeTool, setActiveTool, addElement, pages, currentPageIndex, addPage, deletePage, setCurrentPage } = useEditorStore()
  const fileRef = useRef()
  const activePageIndex = currentPageIndex

  const handleImageUpload = (e) => {
    const file = e.target.files[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = (ev) => {
      addElement({
        type: 'image',
        src: ev.target.result,
        x: 50, y: 50,
        width: 200, height: 150,
      })
    }
    reader.readAsDataURL(file)
    e.target.value = ''
  }

  const handleToolClick = (toolId) => {
    setActiveTool(toolId)
    if (toolId === 'image') {
      fileRef.current?.click()
    }
  }

  return (
    <div className="w-16 glass border-r border-white/5 flex flex-col items-center py-4 gap-2 shrink-0 z-40">
      {/* Tools */}
      {tools.map(tool => (
        <button
          key={tool.id}
          onClick={() => handleToolClick(tool.id)}
          title={tool.label}
          className={`w-10 h-10 rounded-xl flex items-center justify-center text-lg transition-all border ${
            activeTool === tool.id
              ? 'bg-indigo-600/30 border-indigo-500/50 text-indigo-300'
              : 'bg-white/5 border-white/5 text-slate-400 hover:bg-white/10 hover:text-white'
          }`}
        >
          {tool.icon}
        </button>
      ))}

      <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />

      <div className="w-8 h-px bg-white/10 my-2" />

      {/* Pages */}
      <div className="flex flex-col items-center gap-1 w-full px-2 overflow-y-auto flex-1">
        {pages.map((page, i) => (
          <div key={page.id} className="relative group w-10">
            <button
              onClick={() => setCurrentPage(i)}
              title={`Page ${i + 1}`}
              className={`w-10 h-12 rounded-lg border text-xs font-bold transition-all flex flex-col items-center justify-center gap-0.5 ${
                i === activePageIndex
                  ? 'bg-indigo-600/30 border-indigo-500/50 text-indigo-300'
                  : 'bg-white/5 border-white/5 text-slate-400 hover:bg-white/10'
              }`}
            >
              <span className="text-[10px] leading-none">📄</span>
              <span className="text-[9px]">{i + 1}</span>
            </button>

            {/* Delete button — only shows on hover, hidden if only 1 page */}
            {pages.length > 1 && (
              <button
                onClick={(e) => { e.stopPropagation(); deletePage(i) }}
                title={`Delete page ${i + 1}`}
                className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-red-500 hover:bg-red-400 text-white text-[9px] font-bold flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-lg"
              >
                ×
              </button>
            )}
          </div>
        ))}
      </div>

      <div className="w-8 h-px bg-white/10 my-1" />

      {/* Add page */}
      <button
        onClick={addPage}
        title="Add Page"
        className="w-10 h-10 rounded-xl flex items-center justify-center text-xl text-slate-400 hover:text-white hover:bg-white/10 border border-white/5 transition-all"
      >
        +
      </button>
    </div>
  )
}
