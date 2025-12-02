import React, { useState, useRef, useEffect } from 'react'
import { Search, X } from 'lucide-react'
import { Input } from './ui/input'
import { Button } from './ui/button'

interface TextEditorProps {
  content: string
  onChange: (content: string) => void
  onUndo: () => void
  onRedo: () => void
  canUndo: boolean
  canRedo: boolean
  showFind: boolean
  onCloseFindDialog: () => void
  zoom: number
}

export const TextEditor: React.FC<TextEditorProps> = ({
  content,
  onChange,
  onUndo,
  onRedo,
  canUndo,
  canRedo,
  showFind,
  onCloseFindDialog,
  zoom
}) => {
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const [findText, setFindText] = useState('')
  const [findIndex, setFindIndex] = useState(0)
  const [matches, setMatches] = useState<number[]>([])

  useEffect(() => {
    if (showFind && textareaRef.current) {
      // Focus is handled by the find input instead
    }
  }, [showFind])

  useEffect(() => {
    // Find all matches
    if (findText && content) {
      const searchMatches: number[] = []
      let index = content.toLowerCase().indexOf(findText.toLowerCase())
      while (index !== -1) {
        searchMatches.push(index)
        index = content.toLowerCase().indexOf(findText.toLowerCase(), index + 1)
      }
      setMatches(searchMatches)
      setFindIndex(0)
    } else {
      setMatches([])
      setFindIndex(0)
    }
  }, [findText, content])

  const handleFindNext = () => {
    if (matches.length > 0) {
      const newIndex = (findIndex + 1) % matches.length
      setFindIndex(newIndex)
      highlightMatch(newIndex)
    }
  }

  const handleFindPrevious = () => {
    if (matches.length > 0) {
      const newIndex = findIndex === 0 ? matches.length - 1 : findIndex - 1
      setFindIndex(newIndex)
      highlightMatch(newIndex)
    }
  }

  const highlightMatch = (index: number) => {
    if (textareaRef.current && matches[index] !== undefined) {
      const start = matches[index]
      const end = start + findText.length
      textareaRef.current.focus()
      textareaRef.current.setSelectionRange(start, end)
      textareaRef.current.scrollIntoView({ block: 'center' })
    }
  }

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'z' && !e.shiftKey) {
        e.preventDefault()
        if (canUndo) onUndo()
      } else if ((e.ctrlKey || e.metaKey) && (e.key === 'Z' || (e.shiftKey && e.key === 'z'))) {
        e.preventDefault()
        if (canRedo) onRedo()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [canUndo, canRedo, onUndo, onRedo])

  const fontSize = 14 * (zoom / 100)

  return (
    <div className="flex flex-col h-screen">
      {showFind && (
        <div className="border-b bg-muted/50 p-3 flex items-center gap-2">
          <Search className="h-4 w-4 text-muted-foreground" />
          <Input
            type="text"
            placeholder="Find..."
            value={findText}
            onChange={(e) => setFindText(e.target.value)}
            className="flex-1 max-w-md"
            autoFocus
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                if (e.shiftKey) {
                  handleFindPrevious()
                } else {
                  handleFindNext()
                }
              } else if (e.key === 'Escape') {
                onCloseFindDialog()
              }
            }}
          />
          {matches.length > 0 && (
            <span className="text-sm text-muted-foreground">
              {findIndex + 1} of {matches.length}
            </span>
          )}
          <Button
            variant="ghost"
            size="sm"
            onClick={handleFindPrevious}
            disabled={matches.length === 0}
          >
            Previous
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleFindNext}
            disabled={matches.length === 0}
          >
            Next
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={onCloseFindDialog}
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
      )}
      <textarea
        ref={textareaRef}
        value={content}
        onChange={(e) => onChange(e.target.value)}
        className="flex-1 w-full p-4 focus:outline-none resize-none font-mono"
        style={{ fontSize: `${fontSize}px` }}
        spellCheck={false}
      />
    </div>
  )
}
