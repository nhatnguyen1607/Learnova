const { spawn } = require("node:child_process");
const fs = require("node:fs");
const path = require("node:path");
const { setTimeout: delay } = require("node:timers/promises");

const root = __dirname;
const origin = "http://127.0.0.1:41301";
const server = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "-H", "127.0.0.1", "-p", "41301"], {
  cwd: root, env: { ...process.env, NEXT_TELEMETRY_DISABLED: "1" }, stdio: "ignore"
});
const chrome = "C:/Program Files/Google/Chrome/Application/chrome.exe";
const edge = "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe";
const sample = (values) => [...values].sort((a, b) => a - b)[Math.floor(values.length / 2)];
async function until(action, description, timeout = 10000) {
  const deadline = Date.now() + timeout;
  while (Date.now() < deadline) {
    try {
      const value = await action();
      if (value) return value;
    } catch {}
    await delay(80);
  }
  throw new Error("Timeout: " + description);
}
async function withBrowser(config, run) {
  const dir = fs.mkdtempSync(path.join(root, "qa-browser-"));
  const child = spawn(config.binary, [
    "--headless=new", "--no-first-run", "--no-default-browser-check", "--disable-background-networking", "--hide-scrollbars",
    "--enable-unsafe-swiftshader", "--use-gl=angle", "--use-angle=swiftshader",
    "--remote-debugging-port=" + config.port, "--user-data-dir=" + dir,
    ...(config.noWebgl ? ["--disable-webgl"] : []), "about:blank"
  ], { stdio: "ignore", windowsHide: true });
  let socket;
  try {
    const tab = await until(async () => {
      const tabs = await (await fetch("http://127.0.0.1:" + config.port + "/json/list", {
        signal: AbortSignal.timeout(1200)
      })).json();
      return tabs.find((target) => target.type === "page");
    }, "browser " + config.name);
    socket = new WebSocket(tab.webSocketDebuggerUrl);
    await new Promise((done, fail) => {
      socket.addEventListener("open", done, { once: true });
      socket.addEventListener("error", fail, { once: true });
    });
    let nextId = 0;
    const pending = new Map();
    const errors = [];
    const requests = [];
    socket.addEventListener("message", (event) => {
      const payload = JSON.parse(event.data);
      if (payload.method === "Runtime.exceptionThrown") {
        errors.push(payload.params.exceptionDetails.exception?.description || payload.params.exceptionDetails.text);
      }
      if (payload.method === "Network.requestWillBeSent") {
        requests.push(payload.params.request.url);
      }
      if (!pending.has(payload.id)) return;
      pending.get(payload.id)(payload);
      pending.delete(payload.id);
    });
    const cdp = async (method, params = {}) => {
      const id = ++nextId;
      const response = new Promise((done, fail) => {
        const timer = setTimeout(() => {
          pending.delete(id);
          fail(new Error("CDP stalled: " + method));
        }, 12000);
        pending.set(id, (result) => { clearTimeout(timer); done(result); });
      });
      socket.send(JSON.stringify({ id, method, params }));
      const message = await response;
      if (message.error) throw new Error(message.error.message);
      return message.result;
    };
    const evaluate = async (expression) => {
      const reply = await cdp("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true });
      if (reply.exceptionDetails) throw new Error(reply.exceptionDetails.text);
      return reply.result.value;
    };
    await cdp("Runtime.enable");
    await cdp("Page.enable");
    await cdp("Network.enable");
    await cdp("Network.setCacheDisabled", { cacheDisabled: true });
    await cdp("Emulation.setDeviceMetricsOverride", {
      width: config.width, height: config.height, deviceScaleFactor: config.mobile ? 2 : 1, mobile: config.mobile
    });
    if (config.mobile) {
      await cdp("Emulation.setTouchEmulationEnabled", { enabled: true });
      await cdp("Emulation.setCPUThrottlingRate", { rate: 4 });
      await cdp("Network.emulateNetworkConditions", {
        offline: false, latency: 150, downloadThroughput: 200000, uploadThroughput: 93750, connectionType: "cellular4g"
      });
    }
    await cdp("Page.addScriptToEvaluateOnNewDocument", { source: [
      "window.qa = { lcp: 0, webgl: 0 };",
      "new PerformanceObserver(list => { for (const entry of list.getEntries()) qa.lcp = entry.startTime; }).observe({type:'largest-contentful-paint', buffered:true});",
      "function tick() { const canvas = document.querySelector('canvas'); if (canvas?.getContext('webgl2')) { qa.webgl = performance.now(); return; } requestAnimationFrame(tick); }",
      "requestAnimationFrame(tick);"
    ].join("\n") });
    await run({ cdp, evaluate, errors, requests });
  } finally {
    socket?.close();
    child.kill();
  }
}
(async () => {
  await until(async () => (await fetch(origin, {signal: AbortSignal.timeout(1200)})).ok, "Next server");
  for (const config of [
    { name: "Desktop / Chrome", binary: chrome, width: 1920, height: 1080, mobile: false, port: 41302 },
    { name: "Landscape mobile / Chrome", binary: chrome, width: 667, height: 375, mobile: true, port: 41304 }
  ]) {
    await withBrowser(config, async ({ cdp, evaluate }) => {
      await cdp("Page.navigate", { url: origin });
      const bounds = await until(() => evaluate("document.querySelector('a[href=\"/nem-xien\"]')?.getBoundingClientRect().toJSON()"), "link bounds");
      const x = Math.floor(bounds.x + bounds.width / 2);
      const y = Math.floor(bounds.y + bounds.height / 2);
      if (config.mobile) {
        await cdp("Input.dispatchTouchEvent", { type:"touchStart", touchPoints:[{x,y}] });
        await cdp("Input.dispatchTouchEvent", { type:"touchEnd", touchPoints:[] });
      } else {
        await cdp("Input.dispatchMouseEvent", { type:"mousePressed", button:"left", clickCount:1, x,y });
        await cdp("Input.dispatchMouseEvent", { type:"mouseReleased", button:"left", clickCount:1, x,y });
      }
      await until(() => evaluate("location.pathname === '/nem-xien' && Boolean(document.querySelector('canvas')?.getContext('webgl2'))"), "3D via link", 17000);
      await delay(250);
      const frame = () => cdp("Page.captureScreenshot", {format:"png"});
      const first = (await frame()).data;
      await evaluate("document.querySelector('input').focus()");
      await cdp("Input.dispatchKeyEvent", { type:"rawKeyDown", key:"Home", code:"Home", windowsVirtualKeyCode:36 });
      await cdp("Input.dispatchKeyEvent", { type:"keyUp", key:"Home", code:"Home", windowsVirtualKeyCode:36 });
      await until(() => evaluate("document.querySelector('output').textContent === '1.37 m'"), "new simulation value");
      await delay(250);
      const canvas = await evaluate("document.querySelector('canvas').getBoundingClientRect().toJSON()");
      const clip={x: Math.ceil(canvas.x), y: Math.ceil(canvas.y), width: Math.floor(Math.min(canvas.width,config.width - canvas.x)), height: Math.floor(Math.min(canvas.height,config.height - canvas.y)), scale: 1};
      const second = (await frame()).data;
      const croppedChanged = await (async () => {
        const current = (await cdp("Page.captureScreenshot",{format:"png",clip})).data;
        await cdp("Input.dispatchKeyEvent", { type:"rawKeyDown", key:"End", code:"End", windowsVirtualKeyCode:35 });
        await cdp("Input.dispatchKeyEvent", { type:"keyUp", key:"End", code:"End", windowsVirtualKeyCode:35 });
        await until(() => evaluate("document.querySelector('output').textContent === '19.02 m'"), "max angle");
        await delay(250);
        return current !== (await cdp("Page.captureScreenshot",{format:"png",clip})).data;
      })();
      if (first === second || !croppedChanged) throw Error("Rendered frame did not update");
      const overflow = await evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth");
      const history = await cdp("Page.getNavigationHistory");
      await cdp("Page.navigateToHistoryEntry", {entryId:history.entries[history.currentIndex-1].id});
      await until(() => evaluate("location.pathname === '/' && document.querySelectorAll('main a').length === 2"),"home after Back");
      console.log(JSON.stringify({profile:config.name, homeLink:true, browserBack:true, webglFrameChanged:croppedChanged, overflowPx:overflow}));
    });
  }
})().catch((error) => { console.error(error); process.exitCode = 1; }).finally(() => server.kill());