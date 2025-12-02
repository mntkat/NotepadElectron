declare global {
  interface Window {
    electronAPI: {
      onMenuNew: (callback: () => void) => void
      onMenuUndo: (callback: () => void) => void
      onMenuRedo: (callback: () => void) => void
      onMenuFind: (callback: () => void) => void
      onMenuZoomIn: (callback: () => void) => void
      onMenuZoomOut: (callback: () => void) => void
      onMenuZoomReset: (callback: () => void) => void
      onFileOpened: (callback: (data: { content: string; filePath: string }) => void) => void
      onRequestContentForSave: (callback: () => void) => void
      onFileSaved: (callback: () => void) => void
      contentChanged: () => void
      saveContent: (content: string) => void
      newFile: () => void
      removeAllListeners: (channel: string) => void
    }
  }
}

export {}
