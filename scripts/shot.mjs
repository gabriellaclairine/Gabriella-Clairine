// Dev helper: screenshot a URL after real-time waiting, and print console errors. Usage: node scripts/shot.mjs <url> <out.png> <w> <h> [fullpage] [scrollY]
import { spawn } from 'node:child_process'
import { writeFileSync } from 'node:fs'
const [url, out, w = '1440', h = '900', full = '0', scrollY = '0'] = process.argv.slice(2)
const chrome = 'C:/Program Files/Google/Chrome/Application/chrome.exe'
const port = 9300 + Math.floor(Math.random() * 500)
const proc = spawn(chrome, ['--headless=new', '--disable-gpu', '--hide-scrollbars', `--remote-debugging-port=${port}`, `--window-size=${w},${h}`, '--user-data-dir=' + process.env.TEMP + '/shot-' + port, 'about:blank'], { stdio: 'ignore' })
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
let targets
for (let i = 0; i < 40; i++) { try { targets = await (await fetch(`http://127.0.0.1:${port}/json`)).json(); if (targets.length) break } catch {} await sleep(250) }
const ws = new WebSocket(targets.find((t) => t.type === 'page').webSocketDebuggerUrl)
await new Promise((r) => (ws.onopen = r))
let id = 0; const pending = new Map(); const logs = []
ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id && pending.has(d.id)) { pending.get(d.id)(d.result); pending.delete(d.id) } else if (d.method === 'Runtime.consoleAPICalled' && ['error', 'warning'].includes(d.params.type)) logs.push(d.params.type + ': ' + d.params.args.map((a) => a.value ?? a.description).join(' ').slice(0, 300)); else if (d.method === 'Runtime.exceptionThrown') logs.push('exception: ' + d.params.exceptionDetails.text + ' ' + (d.params.exceptionDetails.exception?.description || '').slice(0, 300)) }
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pending.set(i, r); ws.send(JSON.stringify({ id: i, method, params })) })
await send('Runtime.enable'); await send('Page.enable')
await send('Emulation.setDeviceMetricsOverride', { width: +w, height: +h, deviceScaleFactor: 1, mobile: +w < 600 })
await send('Page.navigate', { url })
await sleep(2500)
if (+scrollY) { await send('Runtime.evaluate', { expression: `window.scrollTo(0,${scrollY})` }) }
// scroll through the page so in-view animations run
const total = (await send('Runtime.evaluate', { expression: 'document.documentElement.scrollHeight', returnByValue: true })).result.value
if (full === '1') { for (let y = 0; y < total; y += 500) { await send('Runtime.evaluate', { expression: `window.scrollTo(0,${y})` }); await sleep(250) } await send('Runtime.evaluate', { expression: 'window.scrollTo(0,0)' }) }
await sleep(3000)
const clip = full === '1' ? { x: 0, y: 0, width: +w, height: total, scale: 1 } : undefined
const shot = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: full === '1', ...(clip ? { clip } : {}) })
writeFileSync(out, Buffer.from(shot.data, 'base64'))
console.log('saved', out, 'height', total, '\nconsole:', logs.length ? logs.join('\n') : 'clean')
ws.close(); proc.kill()
