// times the slow parts of the app so i can compare versions.
//   node tests/benchmark.cjs                      parser speed and image cleanup memory
//   node tests/benchmark.cjs --browser            also page load and real screenshot scans (needs playwright)
//   node tests/benchmark.cjs --app ../old-copy    run the same checks on another copy of the app
//   --ocr-dir <node_modules>                      use tesseract files from disk instead of downloading them
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const v8 = require("node:v8");
const { execFileSync } = require("node:child_process");
const { pathToFileURL } = require("node:url");

function getOption(name) {
  const at = process.argv.indexOf("--" + name);
  return at === -1 ? "" : process.argv[at + 1] || "";
}

const appDir = path.resolve(getOption("app") || path.join(__dirname, ".."));
const ocrDir = getOption("ocr-dir");
const appSource = fs.readFileSync(path.join(appDir, "app.js"), "utf8");
v8.setFlagsFromString("--expose-gc");
const collectGarbage = vm.runInNewContext("gc");
const MB = 1024 * 1024;

function report(label, value) {
  console.log("  " + label.padEnd(44) + value);
}

function median(values) {
  return values.slice().sort(function (a, b) { return a - b; })[Math.floor(values.length / 2)];
}

function createAppContext(extras) {
  const context = Object.assign({
    document: { addEventListener: function () {}, getElementById: function () { return null; } },
    window: {},
    localStorage: { getItem: function () { return null; } },
    console: console
  }, extras);
  vm.createContext(context);
  vm.runInContext(appSource, context);
  return context;
}

// run the test file with a stand-in test runner to collect every text it parses.
// this always uses the app next to it, so every version is timed on the same texts.
function collectParserFixtures() {
  const fixtures = new Map();
  const testFile = path.join(__dirname, "parser.test.cjs");
  const testedApp = fs.readFileSync(path.join(__dirname, "..", "app.js"), "utf8");
  const fakeModules = {
    "node:test": function (name, run) {
      try {
        Promise.resolve(run()).catch(function () {});
      } catch (err) {
        // only the texts matter here, not whether the test passes
      }
    },
    "node:vm": Object.assign({}, vm, {
      createContext: function (context) {
        context.recordFixture = function (text, options) {
          fixtures.set(String(text), { advisorNames: Array.from(options && options.advisorNames || []) });
        };
        return vm.createContext(context);
      }
    }),
    "node:fs": Object.assign({}, fs, {
      readFileSync: function () {
        return testedApp + "\n{ const parse = extractFieldsFromText; extractFieldsFromText = function (text, options) { recordFixture(text, options); return parse(text, options); }; }";
      }
    })
  };
  new Function("require", "__dirname", fs.readFileSync(testFile, "utf8"))(function (name) {
    return fakeModules[name] || require(name);
  }, __dirname);
  return Array.from(fixtures);
}

function benchmarkParser() {
  const fixtures = collectParserFixtures();
  const context = createAppContext({ fixtures: fixtures });
  const parseAll = vm.runInContext("(function () { for (let i = 0; i < fixtures.length; i++) extractFieldsFromText(fixtures[i][0], fixtures[i][1]); })", context);
  for (let i = 0; i < 30; i++) {
    parseAll();
  }
  const times = [];
  for (let i = 0; i < 60; i++) {
    const start = performance.now();
    parseAll();
    times.push(performance.now() - start);
  }
  collectGarbage();
  const heapBefore = process.memoryUsage().heapUsed;
  parseAll();
  const heapUsed = process.memoryUsage().heapUsed - heapBefore;
  console.log("parser (" + fixtures.length + " texts from the tests)");
  report("all texts once", median(times).toFixed(2) + " ms");
  report("texts per second", Math.round(fixtures.length / median(times) * 1000).toLocaleString("en"));
  report("heap used per text", (heapUsed / fixtures.length / 1024).toFixed(1) + " KB");
}

// lines of made-up text, as the pixels a canvas would hand back
function paintFakePixels(width, height, scale) {
  const rgba = new Uint8ClampedArray(width * height * 4).fill(255);
  for (let y = 0; y < height; y++) {
    if (Math.floor(y / scale) % 34 >= 12) {
      continue;
    }
    for (let x = Math.floor(40 * scale); x < width * 0.7; x++) {
      if ((x * 7 + (Math.floor(y / scale) % 5) * 3) % 11 < 4) {
        rgba.fill(30, (y * width + x) * 4, (y * width + x) * 4 + 3);
      }
    }
  }
  return rgba;
}

// run the image cleanup with a stand-in canvas and note the most array memory held at any moment
async function benchmarkImageCleanup() {
  let peak = 0;
  const watch = function (TypedArray) {
    return new Proxy(TypedArray, {
      construct: function (target, args) {
        const array = new target(...args);
        if (array.byteLength > 100000) {
          collectGarbage();
          peak = Math.max(peak, process.memoryUsage().arrayBuffers);
        }
        return array;
      }
    });
  };
  const createCanvas = function () {
    const canvas = { width: 0, height: 0 };
    const doNothing = function () {};
    const ctx = {
      getImageData: function (x, y, width, height) {
        const data = paintFakePixels(width, height, width / 1920);
        collectGarbage();
        peak = Math.max(peak, process.memoryUsage().arrayBuffers);
        return { data: data, width: width, height: height };
      }
    };
    canvas.getContext = function () {
      return new Proxy(ctx, {
        get: function (target, name) { return target[name] || doNothing; },
        set: function () { return true; }
      });
    };
    canvas.toDataURL = function () { return "data:image/png;base64,"; };
    return canvas;
  };
  const FakeImage = function () {
    this.width = this.naturalWidth = 1920;
    this.height = this.naturalHeight = 1080;
    this.removeAttribute = function () {};
    Object.defineProperty(this, "src", {
      set: function () {
        const image = this;
        setImmediate(function () { if (image.onload) image.onload(); });
      }
    });
  };
  const context = createAppContext({
    Image: FakeImage,
    URL: { createObjectURL: function () { return "blob:"; }, revokeObjectURL: function () {} },
    Uint8Array: watch(Uint8Array),
    Uint8ClampedArray: watch(Uint8ClampedArray),
    Uint32Array: watch(Uint32Array),
    Float32Array: watch(Float32Array),
    Float64Array: watch(Float64Array)
  });
  context.document.createElement = createCanvas;
  const prepare = vm.runInContext("(async function () { const page = await preprocessImageForOcr('data:image/png;base64,'); if (page.render) { await page.render('clean', page.parts[0], page.zoom); page.close(); } })", context);
  collectGarbage();
  const before = process.memoryUsage().arrayBuffers;
  await prepare();
  console.log("image cleanup before the first scan pass (1920x1080)");
  report("most array memory at once", ((peak - before) / MB).toFixed(1) + " MB");
}

const PAGE_HTML = "<!DOCTYPE html><body style='margin:0;font:13px Arial,sans-serif;display:flex'>"
  + "<div style='width:190px;height:1080px;background:#1d2b45;color:#cfd8ea;padding:18px'><p>Home<p>Appointments<p>Repair Orders<p>Parts</div>"
  + "<div style='padding:18px 26px;flex:1'><b style='font-size:18px'>Jane Example (482910)</b><p>Mobile Phone: 604-555-0199<p>VIN: WBA3A5C50DF123456<table style='width:100%'>"
  + Array.from({ length: 22 }, function (_, i) { return "<tr style='height:38px'><td>RO-" + (88120 + i) + "<td>Oil service<td>Closed<td>$" + (120 + i * 37) + ".50"; }).join("")
  + "</table></div>";

// the most memory the page's process has used, as the operating system sees it
function getPeakMemory(processId) {
  if (process.platform === "linux") {
    return Number(fs.readFileSync("/proc/" + processId + "/status", "utf8").match(/VmHWM:\s+(\d+)/)[1]) / 1024;
  }
  if (process.platform === "win32") {
    return Number(execFileSync("powershell", ["-NoProfile", "-Command", "(Get-Process -Id " + processId + ").PeakWorkingSet64"])) / MB;
  }
  return NaN;
}

async function openApp(browser) {
  const context = await browser.newContext();
  if (ocrDir) {
    await context.route("https://cdn.jsdelivr.net/npm/**", function (route) {
      const file = path.join(ocrDir, route.request().url().split("/npm/")[1].replace(/^((?:@[^/]+\/)?[^/@]+)@[^/]+/, "$1"));
      return route.fulfill({
        body: fs.readFileSync(file),
        contentType: file.endsWith(".js") ? "text/javascript" : "application/octet-stream",
        headers: { "access-control-allow-origin": "*" }
      });
    });
  }
  const page = await context.newPage();
  await page.goto(pathToFileURL(path.join(appDir, "index.html")).href);
  return page;
}

async function scanScreenshot(page, png) {
  return page.evaluate(async function (base64) {
    let longestBlock = 0;
    const observer = new PerformanceObserver(function (list) {
      list.getEntries().forEach(function (entry) { longestBlock = Math.max(longestBlock, entry.duration); });
    });
    observer.observe({ entryTypes: ["longtask"] });
    const bytes = Uint8Array.from(atob(base64), function (ch) { return ch.charCodeAt(0); });
    await new Promise(function (resolve) { setTimeout(resolve, 200); });
    longestBlock = 0;
    const status = document.getElementById("ocr-status-text");
    const start = performance.now();
    handleScreenshotBlob(new Blob([bytes], { type: "image/png" }));
    while (activeScreenshotOcrRun !== null || !/^ocr |^could not/.test(status.textContent)) {
      await new Promise(function (resolve) { setTimeout(resolve, 5); });
    }
    const time = performance.now() - start;
    await new Promise(function (resolve) { setTimeout(resolve, 60); });
    return {
      time: time,
      longestBlock: longestBlock,
      status: status.textContent,
      vin: document.getElementById("customer-vin").value
    };
  }, png.toString("base64"));
}

async function benchmarkBrowser() {
  let playwright;
  try {
    playwright = require("playwright");
  } catch (err) {
    console.log("--browser needs playwright: npm install --no-save playwright && npx playwright install chromium");
    process.exitCode = 1;
    return;
  }
  const browser = await playwright.chromium.launch(getOption("channel") ? { channel: getOption("channel") } : {});
  try {
    const loads = [];
    for (let i = 0; i < 9; i++) {
      const page = await openApp(browser);
      await page.waitForFunction(function () { return performance.getEntriesByName("first-contentful-paint").length > 0; });
      loads.push(await page.evaluate(function () {
        return {
          paint: performance.getEntriesByName("first-contentful-paint")[0].startTime,
          ready: performance.getEntriesByType("navigation")[0].domContentLoadedEventEnd,
          heap: performance.memory.usedJSHeapSize
        };
      }));
      await page.context().close();
    }
    console.log("opening index.html (median of 9)");
    report("first paint", median(loads.map(function (load) { return load.paint; })).toFixed(0) + " ms");
    report("ready to use", median(loads.map(function (load) { return load.ready; })).toFixed(0) + " ms");
    report("page heap", (median(loads.map(function (load) { return load.heap; })) / MB).toFixed(1) + " MB");

    const painter = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
    await painter.setContent(PAGE_HTML);
    const png = await painter.screenshot();
    await painter.close();

    const page = await openApp(browser);
    const cold = await scanScreenshot(page, png);
    const warm = [];
    for (let i = 0; i < 5; i++) {
      warm.push(await scanScreenshot(page, png));
    }
    const session = await browser.newBrowserCDPSession();
    const processes = (await session.send("SystemInfo.getProcessInfo")).processInfo;
    const peaks = processes.filter(function (info) { return info.type === "renderer"; }).map(function (info) { return getPeakMemory(info.id); });
    console.log("scanning a 1920x1080 screenshot");
    report("first scan (starts tesseract)", cold.time.toFixed(0) + " ms");
    report("next scans (median of 5)", median(warm.map(function (scan) { return scan.time; })).toFixed(0) + " ms");
    report("longest time the page was frozen", Math.max.apply(null, warm.concat(cold).map(function (scan) { return scan.longestBlock; })).toFixed(0) + " ms");
    report("most memory used by the page's process", Math.max.apply(null, peaks).toFixed(0) + " MB");
    report("result", cold.status + (cold.vin === "WBA3A5C50DF123456" ? " (vin correct)" : " (vin wrong: " + cold.vin + ")"));
  } finally {
    await browser.close();
  }
}

(async function () {
  console.log("app: " + appDir);
  benchmarkParser();
  await benchmarkImageCleanup();
  if (process.argv.includes("--browser")) {
    await benchmarkBrowser();
  }
})();
