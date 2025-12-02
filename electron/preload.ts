import { contextBridge, ipcRenderer } from 'electron'

contextBridge.exposeInMainWorld('electronAPI', {
  // Send messages to main process
  onMenuNew: (callback: () => void) => ipcRenderer.on('menu-new', callback),
  onMenuUndo: (callback: () => void) => ipcRenderer.on('menu-undo', callback),
  onMenuRedo: (callback: () => void) => ipcRenderer.on('menu-redo', callback),
  onMenuFind: (callback: () => void) => ipcRenderer.on('menu-find', callback),
  onMenuZoomIn: (callback: () => void) => ipcRenderer.on('menu-zoom-in', callback),
  onMenuZoomOut: (callback: () => void) => ipcRenderer.on('menu-zoom-out', callback),
  onMenuZoomReset: (callback: () => void) => ipcRenderer.on('menu-zoom-reset', callback),
  onFileOpened: (callback: (data: { content: string; filePath: string }) => void) => 
    ipcRenderer.on('file-opened', (_event, data) => callback(data)),
  onRequestContentForSave: (callback: () => void) => 
    ipcRenderer.on('request-content-for-save', callback),
  onFileSaved: (callback: () => void) => ipcRenderer.on('file-saved', callback),
  
  // Send to main
  contentChanged: () => ipcRenderer.send('content-changed'),
  saveContent: (content: string) => ipcRenderer.send('save-content', content),
  newFile: () => ipcRenderer.send('new-file'),
  
  // Remove listeners
  removeAllListeners: (channel: string) => ipcRenderer.removeAllListeners(channel)
})
