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
async function measure(config) {
  await withBrowser(config, async ({ cdp, evaluate, errors, requests }) => {
    await cdp("Page.navigate", { url: origin });
    await until(() => evaluate("document.querySelectorAll('main a').length === 2"), "home navigation");
    console.log(JSON.stringify({ profile: config.name, home: "ok", viewport: config.width + "x" + config.height }));
    for (const route of ["/dao-ham", "/nem-xien"]) {
      const is3d = route === "/nem-xien";
      const samples = [];
      for (let iteration = 0; iteration < 3; iteration++) {
        await cdp("Page.navigate", { url: origin + route + "?qa=" + iteration });
        await until(() => evaluate("location.search === '?qa=" + iteration + "' && Boolean(document.querySelector('output')) && performance.getEntriesByType('navigation')[0].loadEventEnd > 0 && qa.lcp > 0" + (is3d ? " && qa.webgl > 0" : "")), "content " + config.name + " " + route, 13000);
        const rendered = await evaluate("({ lcp: qa.lcp, webgl: qa.webgl, width: document.documentElement.clientWidth, scroll: document.documentElement.scrollWidth, h1: document.querySelector('h1')?.textContent })");
        samples.push(rendered);
      }

      const actions = config.mobile ? "touch" : "mouse+keyboard";
      const before = await evaluate("document.querySelector('output').textContent");
      const startRequestCount = requests.length;
      const bounds = await evaluate("document.querySelector('input').getBoundingClientRect().toJSON()");
      const x = Math.floor(bounds.x + bounds.width - 7);
      const y = Math.floor(bounds.y + bounds.height / 2);
      if (config.mobile) {
        await cdp("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x, y }] });
        await cdp("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
      } else {
        await cdp("Input.dispatchMouseEvent", { type: "mousePressed", x, y, button: "left", clickCount: 1 });
        await cdp("Input.dispatchMouseEvent", { type: "mouseReleased", x, y, button: "left", clickCount: 1 });
      }
      const after = await until(async () => {
        const value = await evaluate("document.querySelector('output').textContent");
        return value !== before && value;
      }, actions + " changes " + route, 3500);
      let keyboard = null;
      if (!config.mobile) {
        await evaluate("document.querySelector('input').focus()");
        await cdp("Input.dispatchKeyEvent", { type: "rawKeyDown", key: "Home", code: "Home", windowsVirtualKeyCode: 36 });
        await cdp("Input.dispatchKeyEvent", { type: "keyUp", key: "Home", code: "Home", windowsVirtualKeyCode: 36 });
        keyboard = await until(async () => {
          const value = await evaluate("document.querySelector('output').textContent");
          return value !== after && value;
        }, "keyboard " + route, 3500);
      }
      const actionRequests = requests.slice(startRequestCount).filter((url) => new URL(url).pathname.startsWith("/api/")).length;
      console.log(JSON.stringify({
        profile: config.name, route, lcpMedianMs: Math.round(sample(samples.map((v) => v.lcp))),
        webglMedianMs: is3d ? Math.round(sample(samples.map((v) => v.webgl))) : undefined,
        overflowPx: Math.max(...samples.map((v) => v.scroll - v.width)), actions, before, after, keyboard, actionRequests,
        runtimeErrors: errors.splice(0).length, loads: samples.length,
      }));
    }
  });
}
(async () => {
  await until(async () => (await fetch(origin, {signal: AbortSignal.timeout(1200)})).ok, "Next server");
  for (const config of [
    { name: "PC / Chrome", binary: chrome, width: 1920, height: 1080, mobile: false, port: 41302 },
    { name: "Laptop / Edge", binary: edge, width: 1366, height: 768, mobile: false, port: 41303 },
    { name: "Mobile / Chrome", binary: chrome, width: 390, height: 844, mobile: true, port: 41304 },
    { name: "Small mobile / Chrome", binary: chrome, width: 320, height: 568, mobile: true, port: 41305 },
  ]) {
    try { await measure(config); }
    catch (error) { console.log(JSON.stringify({profile: config.name, error: error.message})); }
  }
  await withBrowser({ name: "WebGL disabled", binary: chrome, width: 390, height: 844, mobile: false, noWebgl: true, port: 41306 },
    async ({ cdp, evaluate, errors }) => {
      await cdp("Page.navigate", { url: origin + "/nem-xien" });
      await until(() => evaluate("document.readyState === 'complete'"), "fallback navigation");
      await delay(2000);
      console.log(JSON.stringify({ test: "WebGL disabled", heading: await evaluate("document.querySelector('h1')?.textContent"), content: await evaluate("document.body.innerText.slice(0, 240)"), errors: errors.map((entry) => entry.split("\n")[0]) }));
    });
  const submit = (data) => fetch(origin + "/api/tutor", { method: "POST", body: JSON.stringify(data), headers: { "Content-Type": "application/json" } });
  console.log(JSON.stringify({ apiWithoutSupabase: (await submit({lessonId:"nem-xien", angle:45})).status,
    apiInvalidAngle: (await submit({lessonId:"nem-xien", angle:95})).status }));
})().catch((error) => { console.error(error); process.exitCode = 1; }).finally(() => server.kill());