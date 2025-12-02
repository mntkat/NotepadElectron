import { useEffect, useState, useCallback, useRef } from 'react'
import { TextEditor } from './components/TextEditor'

interface HistoryState {
  content: string
  cursorPosition: number
}

function App() {
  const [content, setContent] = useState('')
  const [history, setHistory] = useState<HistoryState[]>([{ content: '', cursorPosition: 0 }])
  const [historyIndex, setHistoryIndex] = useState(0)
  const [showFind, setShowFind] = useState(false)
  const [zoom, setZoom] = useState(100)
  const isRestoringRef = useRef(false)

  // Save to history
  const saveToHistory = useCallback((newContent: string, cursorPosition: number = 0) => {
    if (isRestoringRef.current) return

    setHistory(prev => {
      const newHistory = prev.slice(0, historyIndex + 1)
      newHistory.push({ content: newContent, cursorPosition })
      // Limit history to 100 entries
      if (newHistory.length > 100) {
        newHistory.shift()
        setHistoryIndex(prev => prev)
        return newHistory
      }
      setHistoryIndex(newHistory.length - 1)
      return newHistory
    })
  }, [historyIndex])

  const handleContentChange = useCallback((newContent: string) => {
    setContent(newContent)
    // Debounce history saves
    const timer = setTimeout(() => {
      saveToHistory(newContent)
    }, 500)
    
    // Notify electron of content change
    if (window.electronAPI) {
      window.electronAPI.contentChanged()
    }

    return () => clearTimeout(timer)
  }, [saveToHistory])

  const handleUndo = useCallback(() => {
    if (historyIndex > 0) {
      isRestoringRef.current = true
      const newIndex = historyIndex - 1
      setHistoryIndex(newIndex)
      setContent(history[newIndex].content)
      setTimeout(() => {
        isRestoringRef.current = false
      }, 0)
    }
  }, [historyIndex, history])

  const handleRedo = useCallback(() => {
    if (historyIndex < history.length - 1) {
      isRestoringRef.current = true
      const newIndex = historyIndex + 1
      setHistoryIndex(newIndex)
      setContent(history[newIndex].content)
      setTimeout(() => {
        isRestoringRef.current = false
      }, 0)
    }
  }, [historyIndex, history])

  const handleNewFile = useCallback(() => {
    setContent('')
    setHistory([{ content: '', cursorPosition: 0 }])
    setHistoryIndex(0)
    if (window.electronAPI) {
      window.electronAPI.newFile()
    }
  }, [])

  const handleZoomIn = useCallback(() => {
    setZoom(prev => Math.min(prev + 10, 200))
  }, [])

  const handleZoomOut = useCallback(() => {
    setZoom(prev => Math.max(prev - 10, 50))
  }, [])

  const handleZoomReset = useCallback(() => {
    setZoom(100)
  }, [])

  useEffect(() => {
    if (!window.electronAPI) return

    // Menu handlers
    window.electronAPI.onMenuNew(() => {
      handleNewFile()
    })

    window.electronAPI.onMenuUndo(() => {
      handleUndo()
    })

    window.electronAPI.onMenuRedo(() => {
      handleRedo()
    })

    window.electronAPI.onMenuFind(() => {
      setShowFind(true)
    })

    window.electronAPI.onMenuZoomIn(() => {
      handleZoomIn()
    })

    window.electronAPI.onMenuZoomOut(() => {
      handleZoomOut()
    })

    window.electronAPI.onMenuZoomReset(() => {
      handleZoomReset()
    })

    // File operations
    window.electronAPI.onFileOpened((data) => {
      setContent(data.content)
      setHistory([{ content: data.content, cursorPosition: 0 }])
      setHistoryIndex(0)
    })

    window.electronAPI.onRequestContentForSave(() => {
      window.electronAPI.saveContent(content)
    })

    window.electronAPI.onFileSaved(() => {
      // Could show a toast notification here
      console.log('File saved successfully')
    })

    return () => {
      window.electronAPI.removeAllListeners('menu-new')
      window.electronAPI.removeAllListeners('menu-undo')
      window.electronAPI.removeAllListeners('menu-redo')
      window.electronAPI.removeAllListeners('menu-find')
      window.electronAPI.removeAllListeners('menu-zoom-in')
      window.electronAPI.removeAllListeners('menu-zoom-out')
      window.electronAPI.removeAllListeners('menu-zoom-reset')
      window.electronAPI.removeAllListeners('file-opened')
      window.electronAPI.removeAllListeners('request-content-for-save')
      window.electronAPI.removeAllListeners('file-saved')
    }
  }, [content, handleNewFile, handleUndo, handleRedo, handleZoomIn, handleZoomOut, handleZoomReset])

  return (
    <div className="h-screen w-screen overflow-hidden">
      <TextEditor
        content={content}
        onChange={handleContentChange}
        onUndo={handleUndo}
        onRedo={handleRedo}
        canUndo={historyIndex > 0}
        canRedo={historyIndex < history.length - 1}
        showFind={showFind}
        onCloseFindDialog={() => setShowFind(false)}
        zoom={zoom}
      />
    </div>
  )
}

export default App
