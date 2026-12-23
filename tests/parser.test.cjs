const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

const appSource = fs.readFileSync(path.join(__dirname, "..", "app.js"), "utf8");

function createParserContext() {
  const elements = {};

  function createElement(tagName) {
    const element = {
      tagName: tagName,
      className: "",
      children: [],
      listeners: {},
      classList: {
        add: function () {},
        toggle: function () {}
      },
      addEventListener: function (name, listener) {
        this.listeners[name] = listener;
      },
      closest: function () {
        return this;
      },
      appendChild: function (child) {
        this.children.push(child);
      }
    };
    Object.defineProperty(element, "innerHTML", {
      set: function () {
        this.children = [];
      }
    });
    return element;
  }

  ["customer-name", "customer-number", "customer-phone", "customer-vin", "vin-helper-text", "advisor-name-input", "service-search"].forEach(function (id) {
    elements[id] = { value: "", textContent: "" };
  });
  elements["service-chips"] = createElement("div");

  const timers = [];
  const objectUrls = new Set();
  const context = {
    timers: timers,
    objectUrls: objectUrls,
    setTimeout: function (callback, delay) { return timers.push({ callback: callback, delay: delay }); },
    clearTimeout: function (id) { if (id) timers[id - 1] = null; },
    Blob: function () {},
    URL: {
      createObjectURL: function () {
        const url = "blob:" + Math.random();
        objectUrls.add(url);
        return url;
      },
      revokeObjectURL: function (url) { objectUrls.delete(url); }
    },
    console: { warn: function () {}, error: function () {} },
    document: {
      addEventListener: function () {},
      createElement: createElement,
      getElementById: function (id) {
        return elements[id] || null;
      }
    },
    window: {},
    localStorage: {
      getItem: function () { return null; }
    }
  };
  vm.createContext(context);
  vm.runInContext(appSource + "\nupdateEmailPreview = function () {};", context);
  elements["advisor-pills"] = createElement("div");
  return { context: context, elements: elements };
}

// a screenshot that is already open. each part "renders" as its own name, or the name of the cleanup used on it.
function fakePage(options) {
  const whole = { x: 0, y: 0, width: 400, height: 200 };
  const page = Object.assign({
    width: 400,
    height: 200,
    zoom: 2,
    parts: [whole],
    isSplitByColumn: false,
    wholeZoom: 2,
    wholeParts: [whole],
    deskewAngleDeg: 0,
    closeCount: 0,
    render: async function (variant, rect) { return rect.name || variant; },
    close: function () { page.closeCount += 1; }
  }, options);
  return page;
}

function parseText(rawText) {
  const parser = createParserContext();
  vm.runInContext("parseTekionOrAwpText(" + JSON.stringify(rawText) + ", { clearPrevious: true });", parser.context);
  return parser.elements;
}

test("cleans OCR symbol noise without losing separated name words", function () {
  const parser = createParserContext();
  const cleaned = vm.runInContext('cleanOcrText("Jane@@ Doe  @@  Smith")', parser.context);
  assert.equal(cleaned, "Jane Doe Smith");
});

test("parses a two-digit customer number beside a labeled customer name", function () {
  const fields = parseText("Customer Name: Jane Doe\nCustomer #: 42");
  assert.equal(fields["customer-name"].value, "Jane Doe");
  assert.equal(fields["customer-number"].value, "42");
});

test("parses a seven-digit id and a long all-caps name with a middle name", function () {
  const fields = parseText("Customer Name: SMITH, JOHN MICHAEL ALEXANDER (4829107)");
  assert.equal(fields["customer-name"].value, "John Michael Alexander Smith");
  assert.equal(fields["customer-number"].value, "4829107");
});

test("finds an unlabeled two-digit id next to the customer's name", function () {
  const fields = parseText("Customer Name: Jane Doe\n42");
  assert.equal(fields["customer-name"].value, "Jane Doe");
  assert.equal(fields["customer-number"].value, "42");
});

test("does not mistake a model year or an eight-digit value for a customer number", function () {
  const yearFields = parseText("Customer Name: Jane Doe\n2024");
  const longFields = parseText("Customer #: 12345678");
  assert.equal(yearFields["customer-number"].value, "");
  assert.equal(longFields["customer-number"].value, "");
});

test("accepts long multi-part names in an unlabeled section", function () {
  const parser = createParserContext();
  const candidate = vm.runInContext('extractCleanPersonNameCandidate("Mary Ann Elizabeth van Buren")', parser.context);
  assert.equal(candidate, "Mary Ann Elizabeth van Buren");
});

test("advisor pills select without displaying a remove control", function () {
  const parser = createParserContext();
  vm.runInContext('appState.advisors = [{ name: "Jane Doe" }, { name: "John Smith" }]; renderAdvisorPills();', parser.context);
  const pills = parser.elements["advisor-pills"].children;
  assert.equal(pills.length, 2);
  assert.equal(pills[0].children.length, 1);
  assert.equal(pills[0].children[0].textContent, "Jane Doe");
});

test("advisor names can be changed without allowing duplicates", function () {
  const parser = createParserContext();
  vm.runInContext([
    "saveSettingsToStorage = function () {};",
    "renderAdvisorPills = function () {};",
    "renderSettingsAdvisorList = function () {};",
    "updateEmailPreview = function () {};",
    "showToast = function () {};",
    'appState.advisors = [{ name: "Jane Doe", email: "" }, { name: "John Smith", email: "" }];',
    "appState.selectedAdvisorIndex = 0;",
    'updateAdvisorNameAtIndex(0, "Jane Brown");'
  ].join("\n"), parser.context);
  assert.equal(parser.elements["advisor-name-input"].value, "Jane Brown");
  assert.equal(vm.runInContext('updateAdvisorNameAtIndex(0, "John Smith")', parser.context), false);
  assert.equal(vm.runInContext("appState.advisors[0].name", parser.context), "Jane Brown");
});

test("all built-in and previously saved templates use the customer concerns label", function () {
  const parser = createParserContext();
  const bodies = vm.runInContext("DEFAULT_TEMPLATES.map(function (template) { return template.body; })", parser.context);
  assert.equal(bodies.length, 9);
  bodies.forEach(function (body) {
    assert.match(body, /Customer Concerns: \{\{serviceDetails\}\}/);
    assert.doesNotMatch(body, /Problem\s*\/\s*Service:/i);
  });

  const migrated = vm.runInContext(
    'normalizeLoadedTemplates([{ id: "saved", name: "Saved", subject: "Subject", body: "Problem / Service: {{serviceDetails}}" }])[0].body',
    parser.context
  );
  assert.equal(migrated, "Customer Concerns: {{serviceDetails}}");
});

test("adds an extended warranty concern to existing saved quick picks", function () {
  const parser = createParserContext();
  parser.context.localStorage.getItem = function (key) {
    if (key === "bmw_service_services_v1") {
      return JSON.stringify([{ name: "Oil Service", category: "Maintenance" }]);
    }
    if (key === "bmw_service_categories_v1") {
      return JSON.stringify(["Maintenance"]);
    }
    return null;
  };
  vm.runInContext([
    "updateEmailPreview = function () {};",
    "loadSavedSettings();",
    "listenForChipClicks();",
    "renderServiceChips();"
  ].join("\n"), parser.context);

  const warrantyChip = parser.elements["service-chips"].children.find(function (chip) {
    return chip.textContent === "Extended Warranty Inquiry";
  });
  assert.ok(warrantyChip);
  assert.equal(warrantyChip.title, "Customer Concern");
  parser.elements["service-chips"].listeners.click({ target: warrantyChip });
  assert.equal(
    vm.runInContext('appState.selectedServices.includes("Extended Warranty Inquiry")', parser.context),
    true
  );
  assert.equal(
    vm.runInContext('appState.categories.includes("Customer Concern")', parser.context),
    true
  );
});

test("stops a running OCR worker when the screenshot is cleared", async function () {
  const parser = createParserContext();
  let resolveRecognition;
  let terminationCount = 0;
  let parseCount = 0;
  parser.context.preprocessImageForOcr = function () {
    return Promise.resolve(fakePage());
  };
  parser.context.parseTekionOrAwpText = function () {
    parseCount += 1;
  };
  parser.context.window.Tesseract = {
    createWorker: async function () {
      return {
        setParameters: async function () {},
        recognize: function () {
          return new Promise(function (resolve) {
            resolveRecognition = resolve;
          });
        },
        terminate: async function () {
          terminationCount += 1;
          if (resolveRecognition) {
            resolveRecognition({ data: { text: "" } });
          }
        }
      };
    }
  };
  vm.runInContext("appState.screenshotBlob = {};", parser.context);
  const ocrRun = vm.runInContext("runScreenshotOcr()", parser.context);
  await new Promise(function (resolve) { setImmediate(resolve); });
  assert.ok(vm.runInContext("activeScreenshotOcrRun.worker", parser.context));

  vm.runInContext('clearScreenshotPreview("screenshot removed.")', parser.context);
  await ocrRun;

  assert.equal(terminationCount, 1);
  assert.equal(parseCount, 0);
  assert.equal(vm.runInContext("appState.screenshotBlob", parser.context), null);
  assert.equal(vm.runInContext("activeScreenshotOcrRun", parser.context), null);
});

test("terminates a worker that finishes initializing after reset", async function () {
  const parser = createParserContext();
  let resolveWorkerCreation;
  let terminationCount = 0;
  parser.context.preprocessImageForOcr = function () {
    return Promise.resolve(fakePage());
  };
  parser.context.window.Tesseract = {
    createWorker: function () {
      return new Promise(function (resolve) {
        resolveWorkerCreation = resolve;
      });
    }
  };
  vm.runInContext("appState.screenshotBlob = {};", parser.context);
  const ocrRun = vm.runInContext("runScreenshotOcr()", parser.context);
  await new Promise(function (resolve) { setImmediate(resolve); });
  assert.equal(typeof resolveWorkerCreation, "function");

  vm.runInContext('clearScreenshotPreview("screenshot removed.")', parser.context);
  resolveWorkerCreation({
    terminate: async function () {
      terminationCount += 1;
    }
  });
  await Promise.all([
    ocrRun,
    vm.runInContext("screenshotOcrTermination", parser.context)
  ]);

  assert.equal(terminationCount, 1);
  assert.equal(vm.runInContext("appState.screenshotBlob", parser.context), null);
  assert.equal(vm.runInContext("activeScreenshotOcrRun", parser.context), null);
});

test("normalizes zero-width, bidi, full-width chars, stray colons, and weird spaces without breaking emails or times", function () {
  const parser = createParserContext();
  const noisy = "  \u200B\uFEFFCustomer\u00A0:\u3000:\u200E:\uFF36\uFF29\uFF2E\uFF1A\u201310:30 AM  test@example.com  ";
  const cleaned = vm.runInContext("cleanOcrText(" + JSON.stringify(noisy) + ")", parser.context);
  assert.equal(cleaned, "Customer: VIN:-10:30 AM test@example.com");
});

test("extracts VINs split by random spaces, stray colons, and line breaks", function () {
  const spaced = parseText("VIN : : : W B A 3 A 5 C 5 0 D F 1 2 3 4 5 6");
  const colons = parseText("VIN : : : WBA : 3A5C5 : : 0DF : 123456");
  const wrapped = parseText("VIN:\nWBA3A5C5\n0DF123456");
  assert.equal(spaced["customer-vin"].value, "WBA3A5C50DF123456");
  assert.equal(colons["customer-vin"].value, "WBA3A5C50DF123456");
  assert.equal(wrapped["customer-vin"].value, "WBA3A5C50DF123456");
});

test("repairs OCR lookalikes in VINs without corrupting valid plant codes", function () {
  assert.equal(parseText("VIN: WBA3A5C5ODFI23456")["customer-vin"].value, "WBA3A5C50DF123456");
  assert.equal(parseText("VIN: WBA3A5C5QDFl23456")["customer-vin"].value, "WBA3A5C50DF123456");
  assert.equal(parseText("VIN: SUXCR6C07L9B12345")["customer-vin"].value, "5UXCR6C07L9B12345");
  assert.equal(parseText("VIN: W8A3A5C50DF123456")["customer-vin"].value, "WBA3A5C50DF123456");
  assert.equal(parseText("VIN: WBA3A5C50DF1234S6")["customer-vin"].value, "WBA3A5C50DF123456");
  assert.equal(parseText("VIN: WBA3A5C50DF12345G")["customer-vin"].value, "WBA3A5C50DF123456");
  // plant code index 11 ('B') must remain untouched even though B/8 can look alike in serial digits
  assert.equal(parseText("VIN: 5UXCR6C07L9B12345")["customer-vin"].value, "5UXCR6C07L9B12345");
});

test("extracts unlabeled messy non-BMW VIN and rejects bogus 17-char tokens", function () {
  assert.equal(parseText("1HG CM826 : 33A 004352")["customer-vin"].value, "1HGCM82633A004352");
  assert.equal(parseText("Order ref: 12345678901234567")["customer-vin"].value, "");
  assert.equal(parseText("Header: ABCDEFGHIJKLMNOPQ")["customer-vin"].value, "");
  assert.equal(parseText("Note: APPOINTMENTREMIND")["customer-vin"].value, "");
  assert.equal(parseText("fs Phone: 604.9550123")["customer-vin"].value, "");
  assert.equal(parseText("EL1E6PEE7EEAE0S0E")["customer-vin"].value, "");
  assert.equal(parseText("EL 1E 6P EE 7E EA E0 S0 E")["customer-vin"].value, "");
});

test("extracts customer number through arbitrary spaces, colons, line wraps, and OCR digit typos", function () {
  assert.equal(parseText("Customer # : : : 482910")["customer-number"].value, "482910");
  assert.equal(parseText("Cust.   Number  ::  48-2910")["customer-number"].value, "48-2910");
  assert.equal(parseText("Account : ID : : (482 910)")["customer-number"].value, "482910");
  assert.equal(parseText("Customer\nNumber : :\n482910")["customer-number"].value, "482910");
  assert.equal(parseText("Customer ID: 48291O")["customer-number"].value, "482910");
  assert.equal(parseText("Customer ID: 4829l0")["customer-number"].value, "482910");
  assert.equal(parseText("Customer #: PENDING")["customer-number"].value, "");
  assert.equal(parseText("Customer #: 12345678")["customer-number"].value, "");
  assert.equal(parseText("Customer Name: Jane Doe\n2024")["customer-number"].value, "");
  assert.equal(parseText("Customer Name: John Smith (VIP)")["customer-number"].value, "");
  assert.equal(parseText("Customer Name: Jane Doe (III)")["customer-number"].value, "");
});

test("ignores messy RO and Tag tokens and parses colon-separated phone numbers", function () {
  const fields = parseText([
    "RO : : # : 884422",
    "Tag : : # : 1234",
    "Phone : : 604 : 555 : 0199",
    "Customer Name : : Alice Wong",
    "Customer # : : 48291"
  ].join("\n"));
  assert.equal(fields["customer-name"].value, "Alice Wong");
  assert.equal(fields["customer-number"].value, "48291");
  assert.equal(fields["customer-phone"].value, "604-555-0199");
});

test("parses ugly multi-field Tekion and AWP text blocks end to end", function () {
  const tekionFields = parseText([
    "\u200BRO : : # : 991234 | Tag :: # :: 551",
    "Customer   Name : :  (CF) Coni Farrell",
    "Customer\nNumber : :  7351O",
    "Tel :: 604 : 555 : 0142",
    "V\u00A0I\u00A0N : : : W8A : 8E9G5",
    "4GNU : 12345"
  ].join("\n"));
  assert.equal(tekionFields["customer-name"].value, "Coni Farrell");
  assert.equal(tekionFields["customer-number"].value, "73510");
  assert.equal(tekionFields["customer-phone"].value, "604-555-0142");
  assert.equal(tekionFields["customer-vin"].value, "WBA8E9G54GNU12345");

  const awpFields = parseText([
    "Repair   Order : : 445566",
    "Client  ::  \uFF24\uFF2F\uFF25, \uFF2A\uFF21\uFF2E\uFF25  ::  (482 91l)",
    "Mobile :: (778) 555:0188",
    "VIN : : SUX CR6C0 : 7L9B : 12345"
  ].join("\n"));
  assert.equal(awpFields["customer-name"].value, "Jane Doe");
  assert.equal(awpFields["customer-number"].value, "482911");
  assert.equal(awpFields["customer-phone"].value, "778-555-0188");
  assert.equal(awpFields["customer-vin"].value, "5UXCR6C07L9B12345");
});

test("pixel preprocessing helpers handle dark inversion, impulse despeckle, sharpening, and adaptive thresholding", function () {
  const parser = createParserContext();

  // transparent pixels blend onto white
  parser.context.__rgba = new Uint8ClampedArray([
    240, 240, 240, 255,
    0, 0, 0, 128
  ]);
  const light = vm.runInContext("var gray = new Uint8Array(2); ({ dark: writeGrayRows(__rgba, 2, gray, 0), gray: gray })", parser.context);
  assert.equal(light.dark, 1);
  assert.ok(light.gray[1] > 120 && light.gray[1] < 135);

  // dark mode is spotted and flipped
  parser.context.__rgba = new Uint8ClampedArray([
    20, 20, 20, 255,
    240, 240, 240, 255,
    18, 18, 18, 255,
    22, 22, 22, 255
  ]);
  const dark = vm.runInContext("var gray = new Uint8Array(4); var dark = writeGrayRows(__rgba, 4, gray, 0); invertGray(gray); ({ isDark: isMostlyDark(dark, 4), gray: gray })", parser.context);
  assert.equal(dark.isDark, true);
  assert.ok(dark.gray[0] > 230 && dark.gray[1] < 20);

  // despeckle removes isolated black dot but keeps a 1px horizontal line intact
  const w = 7;
  const h = 7;
  const speck = new Uint8Array(w * h).fill(240);
  speck[1 * w + 3] = 10; // isolated outlier
  for (let x = 1; x <= 5; x++) {
    speck[5 * w + x] = 10; // 1px horizontal stroke
  }
  parser.context.__speck = speck;
  const despeckled = vm.runInContext("despeckleGrayscale3x3(__speck, 7, 7)", parser.context);
  assert.ok(despeckled[1 * w + 3] > 200);
  assert.equal(despeckled[5 * w + 3], 10);

  // unsharp mask boosts local edge contrast across a soft transition
  const soft = new Uint8Array(9 * 3);
  for (let y = 0; y < 3; y++) {
    for (let x = 0; x < 9; x++) {
      soft[y * 9 + x] = x < 4 ? 100 : (x === 4 ? 128 : 160);
    }
  }
  parser.context.__soft = soft;
  const sharp = vm.runInContext("unsharpMaskGrayscale(__soft, 9, 3, 0.8)", parser.context);
  assert.ok(sharp[1 * 9 + 5] - sharp[1 * 9 + 3] > soft[1 * 9 + 5] - soft[1 * 9 + 3]);

  // adaptive thresholding extracts dark ink on uneven left-to-right gradient and light-on-dark/dark-on-light panel
  const gw = 80;
  const gh = 40;
  const grad = new Uint8Array(gw * gh);
  for (let y = 0; y < gh; y++) {
    for (let x = 0; x < gw; x++) {
      grad[y * gw + x] = 110 + (x / (gw - 1)) * 135;
    }
  }
  // dark glyphs on both dark-ish left and bright right sides
  for (let y = 14; y <= 26; y++) {
    for (let x = 12; x <= 14; x++) grad[y * gw + x] = 35;
    for (let x = 62; x <= 64; x++) grad[y * gw + x] = 90;
  }
  parser.context.__grad = grad;
  const bin = vm.runInContext("adaptiveThresholdBradleyRoth(__grad, 80, 40, 8, 0.12)", parser.context);
  assert.equal(bin[20 * gw + 13], 0);
  assert.equal(bin[20 * gw + 63], 0);
  assert.equal(bin[5 * gw + 10], 255);
  assert.equal(bin[5 * gw + 70], 255);
});

test("estimateSkewAngleDegrees returns 0 for straight text and detects a 3-degree tilt", function () {
  const parser = createParserContext();
  const w = 180;
  const h = 100;

  function makeSyntheticText(angleDeg) {
    const img = new Uint8Array(w * h).fill(245);
    const rad = angleDeg * Math.PI / 180;
    const cosA = Math.cos(rad);
    const sinA = Math.sin(rad);
    const rows = [20, 40, 60, 80];
    for (let r = 0; r < rows.length; r++) {
      for (let x = 20; x < 160; x++) {
        if ((x % 14) < 2) continue;
        for (let dy = -2; dy <= 2; dy++) {
          const sx = x - w * 0.5;
          const sy = rows[r] + dy - h * 0.5;
          const rx = Math.round(sx * cosA - sy * sinA + w * 0.5);
          const ry = Math.round(sx * sinA + sy * cosA + h * 0.5);
          if (rx >= 0 && rx < w && ry >= 0 && ry < h) {
            img[ry * w + rx] = 20;
          }
        }
      }
    }
    return img;
  }

  parser.context.__straight = makeSyntheticText(0);
  parser.context.__tilted = makeSyntheticText(3);
  const shadowed = new Uint8Array(parser.context.__tilted);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const shade = 0.55 + 0.45 * (x / (w - 1));
      shadowed[y * w + x] = shadowed[y * w + x] * shade;
    }
  }
  parser.context.__shadowed = shadowed;

  const straightAngle = vm.runInContext("estimateSkewAngleDegrees(__straight, 180, 100)", parser.context);
  const tiltedAngle = vm.runInContext("estimateSkewAngleDegrees(__tilted, 180, 100)", parser.context);
  const shadowedAngle = vm.runInContext("estimateSkewAngleDegrees(__shadowed, 180, 100)", parser.context);

  assert.equal(straightAngle, 0);
  assert.ok(tiltedAngle >= 2 && tiltedAngle <= 4, "expected skew near +3 deg, got " + tiltedAngle);
  assert.ok(shadowedAngle >= 2 && shadowedAngle <= 4, "expected shadowed skew near +3 deg, got " + shadowedAngle);
});

test("runScreenshotOcr runs DPI/whitelist passes, adaptive binarized pass, and dictionary-off recovery", async function () {
  const parser = createParserContext();
  const statusAttrs = {};
  parser.elements["ocr-status-text"] = {
    textContent: "",
    setAttribute: function (k, v) { statusAttrs[k] = v; }
  };
  const calls = [];
  let lastParams = null;

  parser.context.preprocessImageForOcr = function () {
    return Promise.resolve(fakePage({ deskewAngleDeg: 2.5 }));
  };
  parser.context.window.Tesseract = {
    createWorker: async function () {
      return {
        setParameters: async function (params) {
          lastParams = params;
        },
        recognize: async function (imgUrl) {
          calls.push({ imgUrl: imgUrl, params: Object.assign({}, lastParams) });
          if (imgUrl === "clean") {
            return { data: { text: "Jane Doe", confidence: 65 } };
          }
          if (imgUrl === "binarized" && lastParams.load_system_dawg === "0") {
            return { data: { text: "VIN: WBA3A5C50DF123456", confidence: 88 } };
          }
          return { data: { text: "Customer # :: 482910", confidence: 84 } };
        },
        terminate: async function () {}
      };
    }
  };

  vm.runInContext("appState.screenshotBlob = {};", parser.context);
  await vm.runInContext("runScreenshotOcr()", parser.context);

  assert.equal("preferredNameText" in parser.context, false);
  assert.deepEqual(calls.map(function (call) { return call.imgUrl; }), ["clean", "clean", "sharpened", "binarized", "binarized", "binarized"]);
  assert.equal(calls[0].params.user_defined_dpi, "300");
  assert.ok(calls[0].params.tessedit_char_whitelist.length > 20);
  assert.equal(calls[5].params.load_system_dawg, "0");
  assert.equal(calls[5].params.load_freq_dawg, "0");
  assert.equal(parser.elements["customer-name"].value, "Jane Doe");
  assert.equal(parser.elements["customer-number"].value, "482910");
  assert.equal(parser.elements["customer-vin"].value, "WBA3A5C50DF123456");
  assert.equal(statusAttrs["data-ocr-passes"], "6");
  assert.equal(statusAttrs["data-ocr-deskew"], "2.5");
});

test("runScreenshotOcr skips fallback passes when Pass 1 extracts high-confidence valid fields", async function () {
  const parser = createParserContext();
  const statusAttrs = {};
  parser.elements["ocr-status-text"] = {
    textContent: "",
    setAttribute: function (k, v) { statusAttrs[k] = v; }
  };
  let recognizeCount = 0;

  parser.context.preprocessImageForOcr = function () {
    return Promise.resolve(fakePage());
  };
  parser.context.window.Tesseract = {
    createWorker: async function () {
      return {
        setParameters: async function () {},
        recognize: async function () {
          recognizeCount += 1;
          return {
            data: {
              text: "Customer Name: Jane Doe\nCustomer #: 482910\nPhone: 604-555-0199\nVIN: WBA3A5C50DF123456",
              confidence: 92
            }
          };
        },
        terminate: async function () {}
      };
    }
  };

  vm.runInContext("appState.screenshotBlob = {};", parser.context);
  await vm.runInContext("runScreenshotOcr()", parser.context);

  assert.equal(recognizeCount, 1);
  assert.equal(statusAttrs["data-ocr-passes"], "1");
  assert.equal(parser.elements["customer-name"].value, "Jane Doe");
  assert.equal(parser.elements["customer-number"].value, "482910");
  assert.equal(parser.elements["customer-vin"].value, "WBA3A5C50DF123456");
});

function extractFields(rawText, options) {
  const parser = createParserContext();
  parser.context.__text = rawText;
  parser.context.__options = options || {};
  return vm.runInContext("extractFieldsFromText(__text, __options)", parser.context);
}

function assertFields(rawText, expected, options) {
  const fields = extractFields(rawText, options);
  Object.keys(expected).forEach(function (key) {
    assert.equal(fields[key], expected[key], key + " from " + JSON.stringify(rawText));
  });
}

test("reads label | value columns without crossing into the next column", function () {
  assertFields("Customer Name | John Smith\nCustomer # | 482910\nVIN | DF12345", { name: "John Smith", customerNumber: "482910", vin: "DF12345" });
  assertFields("Customer Name | John Smith | Customer # | 482910 | Phone | 604-555-0199 | VIN | WBA3A5C50DF123456", {
    name: "John Smith", customerNumber: "482910", phone: "604-555-0199", vin: "WBA3A5C50DF123456"
  });
  assertFields("Customer Name | Customer # | Phone\nJohn Smith | 482910 | 604-555-0199", { name: "John Smith", customerNumber: "482910", phone: "604-555-0199" });
  assertFields("VIN | Phone | 604-555-0199", { vin: "", phone: "604-555-0199" });
});

test("a labeled customer phone beats dealership numbers and reference ids", function () {
  assertFields("The BMW Store 604-736-7381\nJane Doe\nMobile: 778-555-0188", { phone: "778-555-0188" });
  assertFields("The BMW Store Phone: 604-736-7381\nHome: 778-555-0188", { phone: "778-555-0188" });
  assertFields("Ref 2026122201\nPhone 604-555-0199", { phone: "604-555-0199" });
  assertFields("Ref 2026122201\nJane Doe", { phone: "" });
  assertFields("Work Order 6045550123", { phone: "" });
  assertFields("2026122201\nJane Doe\n604-555-0199", { phone: "604-555-0199" });
});

test("rejects invalid phone exchanges and repairs lookalikes only on labeled lines", function () {
  assertFields("Jane Doe\n604-155-0199", { phone: "" });
  assertFields("Phone: 604-155-0199", { phone: "" });
  assertFields("Phone: (6O4) 555-01l9", { phone: "604-555-0119", customerNumber: "" });
  assertFields("Phone: 604 555 01 99", { phone: "604-555-0199" });
  assertFields("Cell | 604-SS5-01|9", { phone: "604-555-0119" });
  assertFields("Jane Doe\n(6O4) 555-01l9", { phone: "" });
});

test("recognizes misread vin labels and awp last-7 labels", function () {
  assertFields("V1N: WBA3A5C50DF123456", { vin: "WBA3A5C50DF123456" });
  assertFields("VlN: DF12345", { vin: "DF12345" });
  assertFields("Last 7: DF12345", { vin: "DF12345" });
  assertFields("AWP | DF12345", { vin: "DF12345" });
  assertFields("AWP order 55123 parts", { vin: "" });
  assertFields("Vincent Lee 48291", { vin: "", name: "Vincent Lee", customerNumber: "48291" });
});

test("combines vin repairs when the check digit proves the result", function () {
  assertFields("VIN: WBA3A5C50DFl234S6", { vin: "WBA3A5C50DF123456" });
  assertFields("VIN: WBA3A5C50DF1Z34S6", { vin: "WBA3A5C50DF123456" });
  assertFields("VIN: BMW5R1J0XM8B10000", { vin: "3MW5R1J0XM8B10000" });
  assertFields("VIN: WBA3ASC50DF123456", { vin: "WBA3A5C50DF123456" });
});

test("only swaps vin characters 4 to 8 on ocr text when exactly one swap fits", function () {
  const parser = createParserContext();
  const run = function (code) { return vm.runInContext(code, parser.context); };
  assert.equal(run('tryRepairVinByCheckDigit("WBA3ASC50DF123456", [], true)'), "WBA3A5C50DF123456");
  assert.equal(run('tryRepairVinByCheckDigit("WBA3ASC50DF123456", [], false)'), "WBA3ASC50DF123456");
  // a vin typed by hand is left as typed
  assert.equal(run('normalizeVinCandidate("WBA3ASC50DF123456", true)'), "WBA3ASC50DF123456");
});

test("a loose short vin never becomes the customer name or number", function () {
  assertFields("DF12345", { name: "", customerNumber: "", vin: "" });
  assertFields("Jane Doe\nDF12345", { name: "Jane Doe", customerNumber: "" });
});

test("keeps real names that look like vehicle or street words", function () {
  assertFields("Customer Name: Dawn Cooper", { name: "Dawn Cooper" });
  assertFields("Dawn Cooper (4829)", { name: "Dawn Cooper", customerNumber: "4829" });
  assertFields("Customer Name: Dr. David St. Clair", { name: "Dr. David St. Clair" });
  assertFields("Dr. David St. Clair\n604-555-0199", { name: "Dr. David St. Clair" });
  assertFields("Customer Name: Mi Young Kim", { name: "Mi Young Kim" });
  assertFields("Customer: Noah Smith", { name: "Noah Smith" });
  assertFields("Cooper S Hatch\nRolls-Royce Ghost EWB\nJane Doe", { name: "Jane Doe" });
});

test("field labels beside numbers are not names", function () {
  assertFields("ID: 482910", { name: "", customerNumber: "482910" });
  ["Ref: 12345", "Ext: 205", "Invoice: 55412", "Job Number 48291"].forEach(function (text) {
    assertFields(text, { name: "", customerNumber: "" });
  });
});

test("never returns a service advisor as the customer", function () {
  const options = { advisorNames: ["David Kung", "Ken Chao"] };
  assertFields("David Kung\n604-555-0199\nJane Doe", { name: "Jane Doe" }, options);
  assertFields("Kung, David 4829\nJane Doe", { name: "Jane Doe", customerNumber: "" }, options);
  assertFields("Customer Name: David Kung", { name: "" }, options);
  assertFields("Service Advisor: Bob Stranger\nJane Doe", { name: "Jane Doe" });
  assertFields("Service Advisor | Bob Stranger | Customer Name | Jane Doe", { name: "Jane Doe" });

  const parser = createParserContext();
  vm.runInContext('appState.advisors = [{ name: "Ken Chao", email: "" }]; parseTekionOrAwpText("Ken Chao\\nJane Doe");', parser.context);
  assert.equal(parser.elements["customer-name"].value, "Jane Doe");
});

test("cleans labeled names and rejects names with digits inside", function () {
  assertFields("Customer Name: Jane Doe [edit]", { name: "Jane Doe" });
  assertFields("Customer Name: Jone D0e", { name: "" });
  assertFields("Customer Name: O'CONNOR, MARY-ANNE", { name: "Mary-Anne O'Connor" });
  assertFields("SMITH, JOHN\n604-555-0199", { name: "John Smith" });
});

test("street numbers and postal codes are not customer numbers", function () {
  assertFields("1234 Main Street\nJane Doe", { name: "Jane Doe", customerNumber: "" });
  assertFields("Jane Doe\n1234 Oak St\n604-555-0199", { customerNumber: "" });
  assertFields("Jane Doe\nUnit 205, V5K 0A1", { customerNumber: "" });
  assertFields("Diane Lane 482910", { name: "Diane Lane", customerNumber: "482910" });
});

test("reads more customer number labels and loose numbers up to 2 lines away", function () {
  ["Profile #: 48291", "DMS # | 48291", "Cust # 48291"].forEach(function (text) {
    assertFields(text, { customerNumber: "48291" });
  });
  assertFields("Alex Morgan\n604-555-0194\n482910", { name: "Alex Morgan", customerNumber: "482910", phone: "604-555-0194" });
  assertFields("Alex Morgan\n482910\n55123", { customerNumber: "482910" });
});

test("merges ocr passes field by field instead of trusting the first read", function () {
  const parser = createParserContext();
  parser.context.__texts = [
    "Customer Name: Jqhn 5mith\nVIN: WBA3A5C50DF123450\n604-736-7381",
    "Customer Name: John Smith\nPhone: 604-555-0199\nVIN: WBA3A5C50DF123456"
  ];
  const merged = vm.runInContext([
    "var passes = __texts.map(function (text) { return { fields: extractFieldsFromText(text), isRecovery: false }; });",
    'passes.push({ fields: extractFieldsFromText("CUSTOMER NAME: XX YYY\\nPHONE: 604-555-7777\\nCUSTOMER #: 482910"), isRecovery: true });',
    "mergeExtractedFields(passes)"
  ].join("\n"), parser.context);
  assert.equal(merged.name, "John Smith");
  assert.equal(merged.phone, "604-555-0199");
  assert.equal(merged.vin, "WBA3A5C50DF123456");
  assert.equal(merged.customerNumber, "482910");
});

function mockOcr(page, readText) {
  const parser = createParserContext();
  const calls = [];
  const workers = [];
  let params = {};
  parser.elements["ocr-status-text"] = { textContent: "", setAttribute: function () {} };
  parser.elements["raw-ocr-text"] = { value: "" };
  parser.context.preprocessImageForOcr = function () { return Promise.resolve(page); };
  parser.context.window.Tesseract = {
    createWorker: async function () {
      const worker = {
        isOpen: true,
        setParameters: async function (next) { params = next; },
        recognize: async function (image) {
          calls.push({ image: image, params: params });
          const read = readText(image, params);
          return { data: typeof read === "string" ? { text: read, confidence: 92 } : read };
        },
        terminate: async function () { worker.isOpen = false; }
      };
      workers.push(worker);
      return worker;
    }
  };
  vm.runInContext("appState.screenshotBlob = {};", parser.context);
  return { parser: parser, calls: calls, workers: workers };
}

const COMPLETE_TEXT = "Customer Name: Jane Doe\nCustomer #: 482910\nPhone: 604-555-0199\nVIN: WBA3A5C50DF123456";

function imagesRead(ocr) {
  return ocr.calls.map(function (call) { return call.image; });
}

test("a missing phone alone triggers the fallback passes", async function () {
  const ocr = mockOcr(fakePage(), function (image) {
    const base = "Customer Name: Jane Doe\nCustomer #: 482910\nVIN: WBA3A5C50DF123456";
    return image === "sharpened" ? base + "\nPhone: 604-555-0199" : base;
  });
  await vm.runInContext("runScreenshotOcr()", ocr.parser.context);
  assert.deepEqual(imagesRead(ocr), ["clean", "clean", "sharpened"]);
  assert.equal(ocr.parser.elements["customer-phone"].value, "604-555-0199");
  assert.match(ocr.parser.elements["raw-ocr-text"].value, /\[sharpened\]\nCustomer Name: Jane Doe/);
});

test("a 17-character vin with a bad check digit still triggers vin recovery", async function () {
  const ocr = mockOcr(fakePage(), function (image, params) {
    return params.load_system_dawg === "0"
      ? "VIN: WBA3A5C50DF123456"
      : "Customer Name: Jane Doe\nCustomer #: 482910\nPhone: 604-555-0199\nVIN: WBA3A5C50DF123459";
  });
  await vm.runInContext("runScreenshotOcr()", ocr.parser.context);
  assert.equal(ocr.calls.length, 6);
  assert.equal(ocr.parser.elements["customer-vin"].value, "WBA3A5C50DF123456");
  assert.equal(ocr.parser.elements["customer-name"].value, "Jane Doe");
});

test("banner columns are parsed together and the rightmost column supplies a loose name", async function () {
  const columns = {
    left: "Bob Builder\nVIN: WBA3A5C50DF123456",
    right: "Jane Doe\n604-555-0199\nCustomer #: 482910"
  };
  const parts = ["left", "right"].map(function (name, i) { return { name: name, x: i * 200, y: 0, width: 200, height: 60 }; });
  const ocr = mockOcr(fakePage({ parts: parts, isSplitByColumn: true }), function (image) {
    return columns[image] || "";
  });
  await vm.runInContext("runScreenshotOcr()", ocr.parser.context);
  assert.deepEqual(imagesRead(ocr), ["left", "right"]);
  assert.equal(ocr.parser.elements["customer-name"].value, "Jane Doe");
  assert.equal(ocr.parser.elements["customer-vin"].value, "WBA3A5C50DF123456");
});

test("contrast stretching leaves clean screenshots alone and still lifts faded ones", function () {
  const parser = createParserContext();
  // 3% black text, 1% soft edges, 1% pale borders on white
  const clean = new Uint8Array(10000).fill(255);
  clean.fill(20, 0, 300);
  clean.fill(140, 300, 400);
  clean.fill(190, 400, 500);
  parser.context.__clean = clean;
  const kept = vm.runInContext("stretchContrastGrayscale(__clean)", parser.context);
  assert.equal(kept[350], 140);
  assert.equal(kept[450], 190);

  // very little text: the borders must not be mistaken for ink
  const sparse = new Uint8Array(100000).fill(255);
  sparse.fill(20, 0, 100);
  sparse.fill(190, 100, 2000);
  parser.context.__sparse = sparse;
  assert.ok(vm.runInContext("stretchContrastGrayscale(__sparse)", parser.context)[500] > 150);

  const faded = new Uint8Array(10000).fill(180);
  faded.fill(110, 0, 500);
  parser.context.__faded = faded;
  const lifted = vm.runInContext("stretchContrastGrayscale(__faded)", parser.context);
  assert.ok(lifted[0] < 10 && lifted[9999] > 245);
});

test("a light page with a dark sidebar is not inverted", function () {
  const parser = createParserContext();
  // 45% black, 55% light gray averages under the old 115 cutoff
  const rgba = new Uint8ClampedArray(400);
  for (let p = 0; p < 100; p++) {
    rgba.fill(p < 45 ? 0 : 205, p * 4, p * 4 + 3);
    rgba[p * 4 + 3] = 255;
  }
  parser.context.__rgba = rgba;
  assert.equal(vm.runInContext("isMostlyDark(writeGrayRows(__rgba, 100, new Uint8Array(100), 0), 100)", parser.context), false);
});

test("monitor-size screenshots are enlarged, but no single image goes over the pixel limit", function () {
  const parser = createParserContext();
  const scale = function (w, h) { return vm.runInContext("computeOcrScale(" + w + ", " + h + ")", parser.context); };
  assert.equal(scale(1400, 700), 2);
  assert.ok(scale(1920, 1080) > 1.9 && scale(1920, 1080) < 2);
  assert.ok(scale(3840, 2160) < 1);
  assert.equal(scale(900, 80), 3);

  [[1920, 1080], [2560, 1440], [3440, 1440], [3840, 2160], [1080, 1920]].forEach(function (size) {
    const width = size[0];
    const height = size[1];
    const gray = new Uint8Array(width * height).fill(255);
    for (let y = 10; y < height - 10; y++) {
      if (y % 24 < 10) {
        for (let x = 40; x < width - 40; x += 6) gray[y * width + x] = 0;
      }
    }
    Object.assign(parser.context, { __gray: gray, __width: width, __height: height });
    const bands = vm.runInContext("var zoom = computeOcrScale(__width, __height); planOcrBands(__gray, __width, __height, { width: __width, height: __height }, zoom).map(function (band) { return Object.assign({ pixels: band.width * band.height * zoom * zoom }, band); })", parser.context);
    assert.equal(bands[0].y, 0);
    bands.forEach(function (band, i) {
      assert.ok(band.pixels <= 2200000 * 1.001, "band of " + band.pixels + " pixels");
      if (i > 0) {
        assert.ok(Math.abs(band.y - bands[i - 1].y - bands[i - 1].height) < 0.001, "bands must touch");
        assert.ok(band.y % 24 >= 10 || band.y % 24 === 0, "a cut went through a line of text at " + band.y);
      }
    });
  });
});

test("finds thin banner dividers but not gray panels or backgrounds", function () {
  const parser = createParserContext();
  const find = function (paint) {
    const gray = new Uint8Array(600 * 40);
    for (let i = 0; i < gray.length; i++) {
      gray[i] = paint(i % 600);
    }
    parser.context.__gray = gray;
    return Array.from(vm.runInContext("detectVerticalBannerDividers(__gray, 600, 40, 1)", parser.context));
  };
  assert.deepEqual(find(function (x) { return x === 200 || x === 400 ? 215 : 255; }), [200, 400]);
  assert.deepEqual(find(function (x) { return x === 300 ? 205 : 236; }), [300]);
  assert.deepEqual(find(function (x) { return x > 200 && x < 300 ? 220 : 255; }), []);
});

test("reads the same details however badly pasted text is formatted", function () {
  const pastes = [
    "Customer Name :  Harold   Jensen\nCustomer # :: 90218\nPhone  : 236 555 0163\nVIN  :  WBA3A5C50DF123456",
    "Harold Jensen - 90218 - 236-555-0163 - WBA3A5C50DF123456",
    "Harold Jensen / 90218 / 236-555-0163 / WBA3A5C50DF123456",
    "Harold Jensen---90218---\nPhone:::236-555-0163:::\nVIN---WBA3A5C50DF123456---",
    "** Harold Jensen ** (90218)\n__ Ph. 236 - 555 -0163 (cell) __\n== VIN# WBA3A5C5 0DF123456 ==",
    "Name\tHarold Jensen\tCustomer #\t90218\tPhone\t236-555-0163\tVIN\tWBA3A5C50DF123456",
    "Customer Name\tCustomer #\tMobile Phone\tVIN\nHarold Jensen\t90218\t(236) 555-0163\tWBA3A5C50DF123456",
    "CustomerName:HaroldJensen\nCustomer#:90218\nPhone:236-555-0163\nVIN:WBA3A5C50DF123456",
    "Name = Harold Jensen\nCustomer # = 90218\nPhone = 236-555-0163\nVIN = WBA3A5C50DF123456",
    "Customer_Name:_Harold_Jensen\nCustomer_#:_90218\nPhone:_236-555-0163\nVIN:_WBA3A5C50DF123456",
    "Customer : Name : Harold : Jensen\nCustomer : # : 90218\nPhone : 236 : 555 : 0163\nVIN : WBA3A5C50 : DF123456",
    "\"Harold Jensen\",\"90218\",\"236-555-0163\",\"WBA3A5C50DF123456\"",
    "Mobile Phone | VIN | Vehicle\n236-555-0163 | WBA3A5C50DF123456 | 2013 BMW 328i\nHarold Jensen (90218)"
  ];
  pastes.forEach(function (paste) {
    const fields = parseText(paste);
    const found = ["customer-name", "customer-number", "customer-phone", "customer-vin"].map(function (id) { return fields[id].value; });
    assert.deepEqual(found, ["Harold Jensen", "90218", "236-555-0163", "WBA3A5C50DF123456"], JSON.stringify(paste));
  });
});

test("tidying messy text leaves real names and emails alone", function () {
  assertFields("Customer Name: Angus MacDonald", { name: "Angus MacDonald" });
  assertFields("Customer Name: McDonald", { name: "McDonald" });
  assertFields("Customer Name: Harold Jensen - Oil Change", { name: "Harold Jensen - Oil Change" });
  assertFields("john_smith@mail.com\nHarold Jensen (4829)", { name: "Harold Jensen", customerNumber: "4829" });
});

test("scans share one worker, which closes after sitting idle", async function () {
  const page = fakePage();
  const ocr = mockOcr(page, function () { return COMPLETE_TEXT; });
  for (let i = 0; i < 3; i++) {
    await vm.runInContext("runScreenshotOcr()", ocr.parser.context);
  }
  assert.equal(ocr.workers.length, 1);
  assert.equal(ocr.workers[0].isOpen, true);
  assert.equal(page.closeCount, 3);

  const waiting = ocr.parser.context.timers.filter(Boolean);
  assert.equal(waiting.length, 1);
  assert.ok(waiting[0].delay >= 120000 && waiting[0].delay <= 180000);
  waiting[0].callback();
  await vm.runInContext("screenshotOcrTermination", ocr.parser.context);
  assert.equal(ocr.workers[0].isOpen, false);

  await vm.runInContext("runScreenshotOcr()", ocr.parser.context);
  assert.equal(ocr.workers.length, 2);
  assert.equal(ocr.parser.context.objectUrls.size, 0);
});

test("pasting over a running scan keeps the worker and ignores the old result", async function () {
  let finishFirst;
  const ocr = mockOcr(fakePage(), function () {
    if (ocr.calls.length === 1) {
      return new Promise(function (resolve) {
        finishFirst = function () { resolve({ data: { text: "Customer Name: Old Person", confidence: 92 } }); };
      });
    }
    return COMPLETE_TEXT;
  });
  const first = vm.runInContext("handleScreenshotBlob({ size: 10 }); activeScreenshotOcrRun", ocr.parser.context);
  await new Promise(setImmediate);
  assert.equal(ocr.calls.length, 1);
  vm.runInContext("handleScreenshotBlob({ size: 10 })", ocr.parser.context);
  finishFirst();
  await new Promise(setImmediate);
  assert.equal(first.isCancelled, true);
  assert.equal(ocr.workers.length, 1);
  assert.equal(ocr.workers[0].isOpen, true);
  assert.equal(ocr.parser.elements["customer-name"].value, "Jane Doe");
});

test("repeated paste and clear cycles leave no object urls or open workers behind", async function () {
  const ocr = mockOcr(fakePage(), function () { return COMPLETE_TEXT; });
  for (let i = 0; i < 20; i++) {
    vm.runInContext("handleScreenshotBlob({ size: 10 })", ocr.parser.context);
    if (i % 3 === 0) {
      await new Promise(setImmediate);
    }
    assert.ok(ocr.parser.context.objectUrls.size <= 2);
    if (i % 2 === 0) {
      vm.runInContext('clearScreenshotPreview("screenshot removed.")', ocr.parser.context);
    }
  }
  vm.runInContext('clearScreenshotPreview("screenshot removed.")', ocr.parser.context);
  await new Promise(setImmediate);
  assert.equal(ocr.parser.context.objectUrls.size, 0);
  assert.ok(ocr.workers.filter(function (worker) { return worker.isOpen; }).length <= 1);
  ocr.parser.context.timers.filter(Boolean).forEach(function (timer) { timer.callback(); });
  await new Promise(setImmediate);
  assert.equal(ocr.workers.filter(function (worker) { return worker.isOpen; }).length, 0);
});

test("a failed scan says so and the next one starts with a fresh worker", async function () {
  const ocr = mockOcr(fakePage(), function () {
    if (ocr.workers.length === 1) {
      throw new Error("wasm crashed");
    }
    return COMPLETE_TEXT;
  });
  await vm.runInContext("runScreenshotOcr()", ocr.parser.context);
  assert.match(ocr.parser.elements["ocr-status-text"].textContent, /encountered an error/);
  await vm.runInContext("runScreenshotOcr()", ocr.parser.context);
  assert.equal(ocr.workers[0].isOpen, false);
  assert.match(ocr.parser.elements["ocr-status-text"].textContent, /ocr done/);
});

test("without internet the scan explains itself instead of hanging", async function () {
  const ocr = mockOcr(fakePage(), function () { return ""; });
  ocr.parser.context.window.Tesseract.createWorker = function (language, engineMode, options) {
    options.errorHandler("Failed to fetch");
    return new Promise(function () {});
  };
  await vm.runInContext("runScreenshotOcr()", ocr.parser.context);
  assert.match(ocr.parser.elements["ocr-status-text"].textContent, /not available offline/);
  assert.equal(vm.runInContext("ocrEngine", ocr.parser.context), null);
  assert.equal(ocr.parser.context.objectUrls.size, 0);
});

test("a tall page stops being read once every field is found", async function () {
  const parts = ["top", "middle", "bottom"].map(function (name, i) { return { name: name, x: 0, y: i * 300, width: 400, height: 300 }; });
  const texts = { top: "Repair Orders", middle: COMPLETE_TEXT, bottom: "Customer Name: Wrong Person" };
  const ocr = mockOcr(fakePage({ parts: parts, wholeParts: parts.slice(0, 2) }), function (image) { return texts[image]; });
  await vm.runInContext("runScreenshotOcr()", ocr.parser.context);
  assert.deepEqual(imagesRead(ocr), ["top", "middle"]);
  assert.equal(ocr.parser.elements["customer-name"].value, "Jane Doe");
});

test("a misread vin is zoomed in on instead of scanning the whole image again", async function () {
  const rects = [];
  const page = fakePage({
    render: async function (variant, rect) {
      rects.push(rect);
      return rect.width === 400 ? "page" : "close-up";
    }
  });
  const word = function (text, x0, x1) { return { text: text, bbox: { x0: x0, y0: 224, x1: x1, y1: 248 } }; };
  const ocr = mockOcr(page, function (image) {
    if (image === "close-up") {
      return "WBA3A5C50DF123456";
    }
    return {
      confidence: 92,
      text: "",
      lines: [
        { text: "Customer Name: Jane Doe" },
        { text: "Customer #: 482910 Phone: 604-555-0199" },
        { bbox: { y0: 224, y1: 248 }, words: [word("VIN:", 64, 110), word("WBA3ASCS0DF123456", 124, 424)] }
      ]
    };
  });
  await vm.runInContext("runScreenshotOcr()", ocr.parser.context);
  assert.deepEqual(imagesRead(ocr), ["page", "close-up"]);
  assert.equal(ocr.parser.elements["customer-vin"].value, "WBA3A5C50DF123456");
  // the vin sits at x 50-200, y 100-112 once the 2x zoom and 24px border are taken off
  assert.ok(rects[1].x > 30 && rects[1].x <= 50 && rects[1].x + rects[1].width >= 200);
  assert.ok(rects[1].y > 85 && rects[1].y <= 100 && rects[1].y + rects[1].height >= 112 && rects[1].height < 40);
});

test("adaptive thresholding matches a plain window average at every pixel", function () {
  const parser = createParserContext();
  let seed = 7;
  [[37, 23, 5], [12, 40, 9], [9, 9, 30], [64, 3, 4]].forEach(function (shape) {
    const width = shape[0];
    const height = shape[1];
    const radius = shape[2];
    const gray = Uint8Array.from({ length: width * height }, function () {
      seed = (seed * 16807) % 2147483647;
      return seed % 256;
    });
    const expected = gray.map(function (value, i) {
      const cx = i % width;
      const cy = Math.floor(i / width);
      let sum = 0;
      let count = 0;
      for (let y = Math.max(0, cy - radius); y <= Math.min(height - 1, cy + radius); y++) {
        for (let x = Math.max(0, cx - radius); x <= Math.min(width - 1, cx + radius); x++) {
          sum += gray[y * width + x];
          count += 1;
        }
      }
      return value < sum / count * 0.88 && value < sum / count - 14 ? 0 : 255;
    });
    Object.assign(parser.context, { __gray: gray, __shape: shape });
    const result = vm.runInContext("adaptiveThresholdBradleyRoth(__gray, __shape[0], __shape[1], __shape[2], 0.12)", parser.context);
    assert.deepEqual(Array.from(result), Array.from(expected));
  });
});
