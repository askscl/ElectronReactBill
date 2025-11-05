import { app, BrowserWindow, session } from 'electron'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const isDev = process.env.VITE_DEV_SERVER === '1' || !!process.env.ELECTRON_START_URL

// 降低控制台噪音：禁用磁盘缓存与 GPU Shader 缓存（开发环境）
app.commandLine.appendSwitch('disable-gpu-shader-disk-cache')
app.commandLine.appendSwitch('disable-gpu-program-cache')
app.commandLine.appendSwitch('disable-http-cache')

function createWindow() {
  const __filename = fileURLToPath(import.meta.url)
  const __dirname = path.dirname(__filename)

  const win = new BrowserWindow({
    title: '账单管理',
    width: 1000,
    height: 700,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      // 开发环境关闭 sandbox 以避免缓存写入限制造成的报错
      sandbox: isDev ? false : true
    }
  })

  const devUrl = process.env.ELECTRON_START_URL || 'http://localhost:5173'
  const indexHtml = path.join(process.cwd(), 'dist', 'index.html')

  if (isDev) {
    win.loadURL(devUrl)
    // 避免 DevTools 内部协议报错（如 Autofill.*），默认不自动打开
  } else {
    win.loadFile(indexHtml)
  }
}

app.whenReady().then(() => {
  const csp = (isDev ? [
    "default-src 'self'",
    // 允许 React Fast Refresh 预埋脚本
    "script-src 'self' 'unsafe-inline' 'unsafe-eval' 'wasm-unsafe-eval'",
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob:",
    "font-src 'self'",
    "connect-src 'self' http://localhost:* http://127.0.0.1:* ws://localhost:* ws://127.0.0.1:*"
  ] : [
    "default-src 'self'",
    // 生产尽量收紧，保留 wasm-unsafe-eval 以兼容构建产物的 wasm 加载
    "script-src 'self' 'wasm-unsafe-eval'",
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob:",
    "font-src 'self'",
    "connect-src 'self'"
  ]).join('; ')

  session.defaultSession.webRequest.onHeadersReceived((details, callback) => {
    const responseHeaders = details.responseHeaders || {}
    responseHeaders['Content-Security-Policy'] = [csp]
    callback({ responseHeaders })
  })

  createWindow()
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})



