// Use Chrome's own debugging protocol so slow Wasm compilation cannot race a screenshot.
import {spawn} from 'node:child_process'
import {writeFile} from 'node:fs/promises'
import {setTimeout as pause} from 'node:timers/promises'

const chrome = spawn('google-chrome', [
  '--headless', '--disable-gpu', '--no-first-run', '--remote-debugging-port=9222',
  '--user-data-dir=' + process.env.RUNNER_TEMP + '/chrome', 'about:blank'
], {stdio:'inherit'})
try {
  let tab
  for (let i = 0; i < 100 && !tab; i++) {
    await pause(100)
    const response = await fetch('http://127.0.0.1:9222/json/list').catch(() => null)
    if (response?.ok) tab = (await response.json()).find(t => t.type === 'page')
  }
  if (!tab) throw Error('Chrome did not start')
  const socket = new WebSocket(tab.webSocketDebuggerUrl)
  await new Promise((resolve,reject) => {
    socket.onopen = resolve
    socket.onerror = reject
  })
  let id = 0
  function send(method, params) {
    return new Promise((resolve,reject) => {
      socket.onmessage = event => {
        const message = JSON.parse(event.data)
        if (message.id !== id) return
        if (message.error) reject(Error(message.error.message))
        else resolve(message.result)
      }
      socket.send(JSON.stringify({method, params, id: ++id}))
    })
  }
  await send("Page.enable", {})
  for (const [width,height] of [[1440,1250],[390,1600]]) {
    await send('Emulation.setDeviceMetricsOverride', {width,height,deviceScaleFactor:1,mobile:false})
    const loaded = new Promise(resolve => {
      function onLoad(event) {
        if (JSON.parse(event.data).method !== "Page.loadEventFired") return
        socket.removeEventListener("message", onLoad)
        resolve()
      }
      socket.addEventListener("message", onLoad)
    })
    await send('Page.navigate', {url:'http://127.0.0.1:8765/parallax/?width=' + width})
    await loaded
    const check = await send('Runtime.evaluate', {
      expression: `import('./browser-test.js').then(() => document.body.dataset.verified)`,
      awaitPromise:true, returnByValue:true
    })
    if (check.result.value !== 'yes') throw Error(JSON.stringify(check))
    await send('Runtime.evaluate', {expression:'Promise.all(document.getAnimations().map(a => a.finished)).then(() => true)',awaitPromise:true})
    const {data} = await send('Page.captureScreenshot', {captureBeyondViewport:true})
    await writeFile('previews/' + width + '.png', Buffer.from(data,'base64'))
    console.log('Verified lesson at width', width)
  }
  socket.close()
} finally {
  chrome.kill()
}
