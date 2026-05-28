import { create } from 'zustand'
import { v4 as uuidv4 } from 'uuid'

const PAGE_SIZES = {
  A4:     { width: 794, height: 1123, label: 'A4' },
  A5:     { width: 559, height: 794,  label: 'A5' },
  Letter: { width: 816, height: 1056, label: 'Letter' },
  Custom: { width: 800, height: 600,  label: 'Custom' },
}

const defaultPage = () => ({
  id: uuidv4(),
  elements: [],
})

const AUTOSAVE_KEY = 'cheatsheet_autosave'

const loadSaved = () => {
  try {
    const raw = localStorage.getItem(AUTOSAVE_KEY)
    if (raw) return JSON.parse(raw)
  } catch {}
  return null
}

const saved = loadSaved()

const useEditorStore = create((set, get) => ({
  // Pages
  pages: saved?.pages ?? [defaultPage()],
  currentPageIndex: 0,

  // Page size
  pageSize: saved?.pageSize ?? PAGE_SIZES.A4,
  pageSizes: PAGE_SIZES,

  // Canvas
  zoom: 1,
  gridSnap: saved?.gridSnap ?? true,
  snapSize: 10,

  // Selection
  selectedId: null,

  // Active tool: 'select' | 'text' | 'image' | 'line' | 'draw'
  activeTool: 'select',

  // Draw / line tool settings
  drawColor: '#1a1a1a',
  drawStrokeWidth: 3,
  setDrawColor: (color) => set({ drawColor: color }),
  setDrawStrokeWidth: (w) => set({ drawStrokeWidth: w }),

  // Clipboard
  clipboard: null,

  // History for undo/redo
  history: [],
  historyIndex: -1,

  // ── Helpers ──────────────────────────────────────────────────────────────────

  getCurrentPage: () => {
    const { pages, currentPageIndex } = get()
    return pages[currentPageIndex]
  },

  // ── Page management ───────────────────────────────────────────────────────────

  addPage: () => set(state => {
    const newPages = [...state.pages, defaultPage()]
    return { pages: newPages, currentPageIndex: newPages.length - 1, selectedId: null }
  }),

  deletePage: (index) => set(state => {
    if (state.pages.length === 1) return {}
    const newPages = state.pages.filter((_, i) => i !== index)
    const newIndex = Math.min(index, newPages.length - 1)
    return { pages: newPages, currentPageIndex: newIndex, selectedId: null }
  }),

  setCurrentPage: (index) => set({ currentPageIndex: index, selectedId: null }),

  setPageSize: (sizeKey) => set(state => {
    if (sizeKey === 'Custom') return { pageSize: { ...PAGE_SIZES.Custom } }
    return { pageSize: PAGE_SIZES[sizeKey] }
  }),

  setCustomPageSize: (width, height) => set({
    pageSize: { width: Number(width), height: Number(height), label: 'Custom' }
  }),

  // Swap width and height to toggle portrait ↔ landscape
  toggleOrientation: () => set(state => ({
    pageSize: {
      ...state.pageSize,
      width:  state.pageSize.height,
      height: state.pageSize.width,
    }
  })),

  // ── Element management ────────────────────────────────────────────────────────

  addElement: (element) => set(state => {
    const page = state.pages[state.currentPageIndex]
    const newEl = { id: uuidv4(), ...element }
    const newPages = state.pages.map((p, i) =>
      i === state.currentPageIndex
        ? { ...p, elements: [...p.elements, newEl] }
        : p
    )
    get()._pushHistory(state.pages)
    return { pages: newPages, selectedId: newEl.id }
  }),

  updateElement: (id, updates) => set(state => {
    const newPages = state.pages.map((p, i) =>
      i === state.currentPageIndex
        ? { ...p, elements: p.elements.map(el => el.id === id ? { ...el, ...updates } : el) }
        : p
    )
    return { pages: newPages }
  }),

  deleteElement: (id) => set(state => {
    get()._pushHistory(state.pages)
    const newPages = state.pages.map((p, i) =>
      i === state.currentPageIndex
        ? { ...p, elements: p.elements.filter(el => el.id !== id) }
        : p
    )
    return { pages: newPages, selectedId: null }
  }),

  bringToFront: (id) => set(state => {
    const page = state.pages[state.currentPageIndex]
    const el = page.elements.find(e => e.id === id)
    if (!el) return {}
    const newElements = [...page.elements.filter(e => e.id !== id), el]
    const newPages = state.pages.map((p, i) =>
      i === state.currentPageIndex ? { ...p, elements: newElements } : p
    )
    return { pages: newPages }
  }),

  sendToBack: (id) => set(state => {
    const page = state.pages[state.currentPageIndex]
    const el = page.elements.find(e => e.id === id)
    if (!el) return {}
    const newElements = [el, ...page.elements.filter(e => e.id !== id)]
    const newPages = state.pages.map((p, i) =>
      i === state.currentPageIndex ? { ...p, elements: newElements } : p
    )
    return { pages: newPages }
  }),

  // ── Selection ─────────────────────────────────────────────────────────────────

  setSelectedId: (id) => set({ selectedId: id }),

  // ── Tool ─────────────────────────────────────────────────────────────────────

  setActiveTool: (tool) => set({ activeTool: tool }),

  // ── Zoom ─────────────────────────────────────────────────────────────────────

  setZoom: (zoom) => set({ zoom: Math.min(3, Math.max(0.25, zoom)) }),
  zoomIn:  () => set(state => ({ zoom: Math.min(3, +(state.zoom + 0.1).toFixed(2)) })),
  zoomOut: () => set(state => ({ zoom: Math.max(0.25, +(state.zoom - 0.1).toFixed(2)) })),
  resetZoom: () => set({ zoom: 1 }),

  // ── Grid ─────────────────────────────────────────────────────────────────────

  toggleGrid: () => set(state => ({ gridSnap: !state.gridSnap })),

  // ── Clipboard ────────────────────────────────────────────────────────────────

  copyElement: () => {
    const { selectedId, pages, currentPageIndex } = get()
    if (!selectedId) return
    const el = pages[currentPageIndex].elements.find(e => e.id === selectedId)
    if (el) set({ clipboard: { ...el } })
  },

  pasteElement: () => set(state => {
    if (!state.clipboard) return {}
    const newEl = { ...state.clipboard, id: uuidv4(), x: state.clipboard.x + 20, y: state.clipboard.y + 20 }
    const newPages = state.pages.map((p, i) =>
      i === state.currentPageIndex
        ? { ...p, elements: [...p.elements, newEl] }
        : p
    )
    return { pages: newPages, selectedId: newEl.id }
  }),

  // ── History ───────────────────────────────────────────────────────────────────

  _pushHistory: (pages) => set(state => {
    const newHistory = state.history.slice(0, state.historyIndex + 1)
    newHistory.push(JSON.parse(JSON.stringify(pages)))
    return { history: newHistory.slice(-50), historyIndex: newHistory.length - 1 }
  }),

  undo: () => set(state => {
    if (state.historyIndex < 0) return {}
    const pages = JSON.parse(JSON.stringify(state.history[state.historyIndex]))
    return { pages, historyIndex: state.historyIndex - 1, selectedId: null }
  }),

  redo: () => set(state => {
    if (state.historyIndex >= state.history.length - 1) return {}
    const newIndex = state.historyIndex + 1
    const pages = JSON.parse(JSON.stringify(state.history[newIndex]))
    return { pages, historyIndex: newIndex, selectedId: null }
  }),

  // ── Autosave ──────────────────────────────────────────────────────────────────

  // Last saved timestamp — used to flash the Save button in the toolbar
  lastSaved: null,

  autosave: () => {
    const { pages, pageSize, gridSnap } = get()
    try {
      localStorage.setItem(AUTOSAVE_KEY, JSON.stringify({ pages, pageSize, gridSnap }))
      set({ lastSaved: Date.now() })
    } catch {}
  },
  clearSave: () => {
    localStorage.removeItem(AUTOSAVE_KEY)
    set({ pages: [defaultPage()], currentPageIndex: 0, selectedId: null })
  },
}))

export default useEditorStore
export { PAGE_SIZES }
