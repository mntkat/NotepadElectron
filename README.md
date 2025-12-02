# Notepad Electron

A modern Notepad clone built with Electron, React, Tailwind CSS, and shadcn/ui components.

## Features

- ✅ Full Notepad functionality
- ✅ File operations (New, Open, Save, Save As)
- ✅ Edit operations (Undo, Redo, Cut, Copy, Paste, Select All)
- ✅ Find functionality with Next/Previous navigation
- ✅ Zoom In/Out/Reset
- ✅ Cross-platform menu bar (File, Edit, View, Help)
- ✅ Keyboard shortcuts
- ✅ Clean, modern UI with Tailwind CSS
- ✅ Monospace font for text editing
- ✅ Modified file indicator in title bar

## Installation

```bash
npm install
```

## Development

Run the application in development mode:

```bash
npm run dev
```

This will:
- Start the Vite development server
- Build the Electron main and preload processes
- Launch the Electron application with hot reload

## Build

Build the application for production:

```bash
npm run build
```

This creates optimized production builds in the `out/` directory.

## Keyboard Shortcuts

### File Operations
- `Cmd/Ctrl + N` - New file
- `Cmd/Ctrl + O` - Open file
- `Cmd/Ctrl + S` - Save file
- `Cmd/Ctrl + Shift + S` - Save as
- `Cmd/Ctrl + Q` - Exit

### Edit Operations
- `Cmd/Ctrl + Z` - Undo
- `Cmd/Ctrl + Shift + Z` - Redo
- `Cmd/Ctrl + X` - Cut
- `Cmd/Ctrl + C` - Copy
- `Cmd/Ctrl + V` - Paste
- `Cmd/Ctrl + A` - Select All
- `Cmd/Ctrl + F` - Find

### View Operations
- `Cmd/Ctrl + Plus` - Zoom In
- `Cmd/Ctrl + Minus` - Zoom Out
- `Cmd/Ctrl + 0` - Reset Zoom

### Find Dialog
- `Enter` - Find next
- `Shift + Enter` - Find previous
- `Escape` - Close find dialog

## Technology Stack

- **Electron** - Desktop application framework
- **React** - UI framework
- **TypeScript** - Type-safe development
- **Tailwind CSS** - Utility-first CSS framework
- **Vite** - Fast build tool
- **electron-vite** - Electron + Vite integration
- **shadcn/ui** - Re-usable component patterns
- **Lucide React** - Icon library

## Project Structure

```
NotepadElectron/
├── electron/
│   ├── main.ts          # Electron main process
│   └── preload.ts       # Electron preload script
├── src/
│   ├── components/
│   │   ├── TextEditor.tsx      # Main text editor component
│   │   └── ui/                 # shadcn/ui components
│   │       ├── button.tsx
│   │       ├── input.tsx
│   │       └── textarea.tsx
│   ├── lib/
│   │   └── utils.ts            # Utility functions
│   ├── types/
│   │   └── electron.d.ts       # TypeScript definitions
│   ├── App.tsx                 # Main React component
│   ├── main.tsx                # React entry point
│   └── index.css               # Global styles
├── index.html                   # HTML template
├── electron.vite.config.ts     # Electron Vite configuration
├── tailwind.config.js          # Tailwind CSS configuration
├── postcss.config.js           # PostCSS configuration
├── tsconfig.json               # TypeScript configuration
└── package.json                # Project dependencies

```

## Features Implemented

### File Menu
- **New**: Create a new file (clears content)
- **Open**: Open a text file from disk
- **Save**: Save current file (prompts for location if new)
- **Save As**: Save with a new filename
- **Exit**: Close the application

### Edit Menu
- **Undo/Redo**: Full history support (up to 100 actions)
- **Cut/Copy/Paste**: Standard clipboard operations
- **Select All**: Select all text
- **Find**: Search functionality with match highlighting

### View Menu
- **Zoom In/Out**: Adjust text size (50% - 200%)
- **Reset Zoom**: Return to 100%

### Help Menu
- **About**: Display application information

## Notes

- Files are saved with UTF-8 encoding
- The editor supports unlimited text length
- Undo/Redo history is limited to 100 actions to preserve memory
- The title bar shows `*filename` when the file has unsaved changes
- Find functionality is case-insensitive

## License

ISC
