import { app, BrowserWindow, Menu, dialog, ipcMain } from 'electron'
import { join } from 'path'
import { readFileSync, writeFileSync } from 'fs'

let mainWindow: BrowserWindow | null = null
let currentFilePath: string | null = null
let isModified = false

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 900,
    height: 700,
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      nodeIntegration: false,
      contextIsolation: true,
    },
    title: 'Untitled - Notepad Electron',
    show: false,
  })

  if (process.env.NODE_ENV === 'development') {
    mainWindow.loadURL('http://localhost:5173')
    mainWindow.webContents.openDevTools()
  } else {
    mainWindow.loadFile(join(__dirname, '../renderer/index.html'))
  }

  mainWindow.once('ready-to-show', () => {
    mainWindow?.show()
  })

  mainWindow.on('closed', () => {
    mainWindow = null
  })

  createMenu()
}

function createMenu() {
  const template: Electron.MenuItemConstructorOptions[] = [
    {
      label: 'File',
      submenu: [
        {
          label: 'New',
          accelerator: 'CmdOrCtrl+N',
          click: () => {
            mainWindow?.webContents.send('menu-new')
          }
        },
        {
          label: 'Open...',
          accelerator: 'CmdOrCtrl+O',
          click: async () => {
            await handleOpen()
          }
        },
        {
          label: 'Save',
          accelerator: 'CmdOrCtrl+S',
          click: async () => {
            await handleSave()
          }
        },
        {
          label: 'Save As...',
          accelerator: 'CmdOrCtrl+Shift+S',
          click: async () => {
            await handleSaveAs()
          }
        },
        { type: 'separator' },
        {
          label: 'Exit',
          accelerator: 'CmdOrCtrl+Q',
          click: () => {
            app.quit()
          }
        }
      ]
    },
    {
      label: 'Edit',
      submenu: [
        {
          label: 'Undo',
          accelerator: 'CmdOrCtrl+Z',
          click: () => {
            mainWindow?.webContents.send('menu-undo')
          }
        },
        {
          label: 'Redo',
          accelerator: 'CmdOrCtrl+Shift+Z',
          click: () => {
            mainWindow?.webContents.send('menu-redo')
          }
        },
        { type: 'separator' },
        {
          label: 'Cut',
          accelerator: 'CmdOrCtrl+X',
          role: 'cut'
        },
        {
          label: 'Copy',
          accelerator: 'CmdOrCtrl+C',
          role: 'copy'
        },
        {
          label: 'Paste',
          accelerator: 'CmdOrCtrl+V',
          role: 'paste'
        },
        {
          label: 'Select All',
          accelerator: 'CmdOrCtrl+A',
          role: 'selectAll'
        },
        { type: 'separator' },
        {
          label: 'Find...',
          accelerator: 'CmdOrCtrl+F',
          click: () => {
            mainWindow?.webContents.send('menu-find')
          }
        }
      ]
    },
    {
      label: 'View',
      submenu: [
        {
          label: 'Zoom In',
          accelerator: 'CmdOrCtrl+Plus',
          click: () => {
            mainWindow?.webContents.send('menu-zoom-in')
          }
        },
        {
          label: 'Zoom Out',
          accelerator: 'CmdOrCtrl+-',
          click: () => {
            mainWindow?.webContents.send('menu-zoom-out')
          }
        },
        {
          label: 'Reset Zoom',
          accelerator: 'CmdOrCtrl+0',
          click: () => {
            mainWindow?.webContents.send('menu-zoom-reset')
          }
        }
      ]
    },
    {
      label: 'Help',
      submenu: [
        {
          label: 'About Notepad Electron',
          click: () => {
            dialog.showMessageBox({
              type: 'info',
              title: 'About Notepad Electron',
              message: 'Notepad Electron',
              detail: 'A simple text editor built with Electron, React, and Tailwind CSS.\n\nVersion 1.0.0',
              buttons: ['OK']
            })
          }
        }
      ]
    }
  ]

  const menu = Menu.buildFromTemplate(template)
  Menu.setApplicationMenu(menu)
}

async function handleOpen() {
  const result = await dialog.showOpenDialog({
    properties: ['openFile'],
    filters: [
      { name: 'Text Files', extensions: ['txt'] },
      { name: 'All Files', extensions: ['*'] }
    ]
  })

  if (!result.canceled && result.filePaths.length > 0) {
    const filePath = result.filePaths[0]
    try {
      const content = readFileSync(filePath, 'utf-8')
      currentFilePath = filePath
      isModified = false
      mainWindow?.webContents.send('file-opened', { content, filePath })
      updateTitle()
    } catch (error) {
      dialog.showErrorBox('Error', `Failed to open file: ${error}`)
    }
  }
}

async function handleSave() {
  if (currentFilePath) {
    mainWindow?.webContents.send('request-content-for-save')
  } else {
    await handleSaveAs()
  }
}

async function handleSaveAs() {
  const result = await dialog.showSaveDialog({
    filters: [
      { name: 'Text Files', extensions: ['txt'] },
      { name: 'All Files', extensions: ['*'] }
    ]
  })

  if (!result.canceled && result.filePath) {
    currentFilePath = result.filePath
    mainWindow?.webContents.send('request-content-for-save')
  }
}

function updateTitle() {
  if (mainWindow) {
    const fileName = currentFilePath ? currentFilePath.split(/[/\\]/).pop() : 'Untitled'
    const modified = isModified ? '*' : ''
    mainWindow.setTitle(`${modified}${fileName} - Notepad Electron`)
  }
}

// IPC Handlers
ipcMain.on('content-changed', () => {
  if (!isModified) {
    isModified = true
    updateTitle()
  }
})

ipcMain.on('save-content', (_event, content: string) => {
  if (currentFilePath) {
    try {
      writeFileSync(currentFilePath, content, 'utf-8')
      isModified = false
      updateTitle()
      mainWindow?.webContents.send('file-saved')
    } catch (error) {
      dialog.showErrorBox('Error', `Failed to save file: ${error}`)
    }
  }
})

ipcMain.on('new-file', () => {
  currentFilePath = null
  isModified = false
  updateTitle()
})

app.whenReady().then(() => {
  createWindow()

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow()
    }
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})
