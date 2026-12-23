// keys i use to save my settings in browser localstorage
const STORAGE_KEYS = {
  ADVISORS: "bmw_service_advisors_v1",
  CC_LIST: "bmw_service_cc_v1",
  SIGNATURE: "bmw_service_signature_v1",
  THEME: "bmw_service_theme_v1",
  TEMPLATES: "bmw_service_templates_v1",
  SERVICES: "bmw_service_services_v1",
  CATEGORIES: "bmw_service_categories_v1"
};

// starter list of advisors and managers before i customize them in settings
const DEFAULT_ADVISORS = [
  { name: "David Kung", email: "" },
  { name: "Ken Chao", email: "" },
  { name: "Philip Chen", email: "" },
  { name: "Kreig Barker", email: "" },
  { name: "Jack Pagtalunan", email: "" },
  { name: "Quentin Pink", email: "" },
  { name: "Jason Mah", email: "" },
  { name: "Jason Tabo", email: "" },
  { name: "Martyn Marsh", email: "" },
  { name: "Andrew McKinnon", email: "" }
];

// starter list of quick cc contacts
const DEFAULT_CC_LIST = [
  { name: "Service Dispatch", email: "dispatch@thebmwstore.ca" },
  { name: "BDC / Appointments", email: "appointments@thebmwstore.ca" }
];

// my default email sign-off (empty by default since outlook already appends my signature)
const DEFAULT_SIGNATURE = "";

const DEFAULT_SERVICES = [
  { name: "Oil Service", category: "Oil Change" },
  { name: "Brake Fluid Flush", category: "Maintenance" },
  { name: "Cabin Microfilter", category: "Maintenance" },
  { name: "Engine Air Filter", category: "Maintenance" },
  { name: "Vehicle Check Inspection", category: "Maintenance" },
  { name: "Front Brakes (Pads & Rotors)", category: "Brakes" },
  { name: "Rear Brakes (Pads & Rotors)", category: "Brakes" },
  { name: "Four-Wheel Alignment", category: "Maintenance" },
  { name: "Seasonal Tire Swap", category: "Tires" },
  { name: "Spark Plugs Replacement", category: "Maintenance" },
  { name: "Coolant Flush", category: "Maintenance" },
  { name: "12V Battery Replacement", category: "Electrical" },
  { name: "Warning Light / Diagnostics", category: "Diagnostics" },
  { name: "Extended Warranty Inquiry", category: "Customer Concern" }
];

const DEFAULT_CATEGORIES = ["Price Quote", "Oil Change", "Status Update", "Callback", "Maintenance", "Brakes", "Tires", "Diagnostics", "Electrical", "Customer Concern", "Other"];

const DEFAULT_TEMPLATES = [
  {
    id: "quote-standard",
    mode: "quote",
    name: "Standard Quote",
    subject: "PRICE QUOTE: {{customerAndNumber}}",
    body: "Hello {{advisorName}},\n\nCould you please provide a price quote for the request below?\n\nCustomer Name: {{customerName}}\n{{customerNumberLine}}\nPhone Number: {{customerPhone}}\nVIN: {{vin}}\nCustomer Concerns: {{serviceDetails}}\n\n{{signature}}"
  },
  {
    id: "quote-maintenance",
    mode: "quote",
    name: "Oil / Maintenance",
    subject: "PRICE QUOTE: {{customerAndNumber}}",
    body: "Hello {{advisorName}},\n\nCould you please provide a price quote and availability for the maintenance service below?\n\nCustomer Name: {{customerName}}\n{{customerNumberLine}}\nPhone Number: {{customerPhone}}\nVIN: {{vin}}\nCustomer Concerns: {{serviceDetails}}\n\n{{signature}}"
  },
  {
    id: "quote-brakes-tires",
    mode: "quote",
    name: "Brakes / Tires",
    subject: "PRICE QUOTE: {{customerAndNumber}}",
    body: "Hello {{advisorName}},\n\nCould you please provide a parts and labor quote for the brake/tire request below?\n\nCustomer Name: {{customerName}}\n{{customerNumberLine}}\nPhone Number: {{customerPhone}}\nVIN: {{vin}}\nCustomer Concerns: {{serviceDetails}}\n\n{{signature}}"
  },
  {
    id: "status-general",
    mode: "status",
    name: "General Status",
    subject: "STATUS UPDATE: {{customerAndNumber}}",
    body: "Hello {{advisorName}},\n\nCould you please provide a status update for the customer below?\n\nCustomer Name: {{customerName}}\n{{customerNumberLine}}\nPhone Number: {{customerPhone}}\nVIN: {{vin}}\nCustomer Concerns: {{serviceDetails}}\n\n{{signature}}"
  },
  {
    id: "status-ready",
    mode: "status",
    name: "Ready for Pickup?",
    subject: "STATUS UPDATE: {{customerAndNumber}}",
    body: "Hello {{advisorName}},\n\nThe customer below called to check if their vehicle is ready for pickup. Could you please provide an update?\n\nCustomer Name: {{customerName}}\n{{customerNumberLine}}\nPhone Number: {{customerPhone}}\nVIN: {{vin}}\nCustomer Concerns: {{serviceDetails}}\n\n{{signature}}"
  },
  {
    id: "status-eta",
    mode: "status",
    name: "Parts / Repair ETA",
    subject: "STATUS UPDATE: {{customerAndNumber}}",
    body: "Hello {{advisorName}},\n\nThe customer below is asking for an updated ETA on parts/repairs. Could you please advise?\n\nCustomer Name: {{customerName}}\n{{customerNumberLine}}\nPhone Number: {{customerPhone}}\nVIN: {{vin}}\nCustomer Concerns: {{serviceDetails}}\n\n{{signature}}"
  },
  {
    id: "callback-standard",
    mode: "callback",
    name: "Standard Callback",
    subject: "CALLBACK: {{customerAndNumber}}",
    body: "Hello {{advisorName}},\n\nCould you please give the customer below a call back?\n\nCustomer Name: {{customerName}}\n{{customerNumberLine}}\nPhone Number: {{customerPhone}}\nVIN: {{vin}}\nCustomer Concerns: {{serviceDetails}}\n\n{{signature}}"
  },
  {
    id: "callback-urgent",
    mode: "callback",
    name: "Urgent Callback",
    subject: "CALLBACK: {{customerAndNumber}}",
    body: "Hello {{advisorName}},\n\nThe customer below requested a callback as soon as possible regarding the issue below.\n\nCustomer Name: {{customerName}}\n{{customerNumberLine}}\nPhone Number: {{customerPhone}}\nVIN: {{vin}}\nCustomer Concerns: {{serviceDetails}}\n\n{{signature}}"
  },
  {
    id: "callback-booking",
    mode: "callback",
    name: "Follow-Up / Booking",
    subject: "CALLBACK: {{customerAndNumber}}",
    body: "Hello {{advisorName}},\n\nCould you please call the customer below back to follow up or schedule their appointment?\n\nCustomer Name: {{customerName}}\n{{customerNumberLine}}\nPhone Number: {{customerPhone}}\nVIN: {{vin}}\nCustomer Concerns: {{serviceDetails}}\n\n{{signature}}"
  }
];

function inferTemplateMode(template) {
  if (!template) return "quote";
  const rawMode = String(template.mode || "").toLowerCase();
  if (rawMode === "quote" || rawMode === "status" || rawMode === "callback") {
    return rawMode;
  }
  const hint = (String(template.category || "") + " " + String(template.name || "") + " " + String(template.id || "")).toLowerCase();
  if (hint.indexOf("status") !== -1) return "status";
  if (hint.indexOf("callback") !== -1 || hint.indexOf("call back") !== -1) return "callback";
  return "quote";
}

function formatModeLabel(mode) {
  if (mode === "status") return "Status Update";
  if (mode === "callback") return "Callback";
  return "Price Quote";
}

function isLegacyBundledTemplates(list) {
  if (!Array.isArray(list) || list.length !== 4) return false;
  const legacyIds = ["price-quote", "oil-change", "status-update", "callback"];
  for (let i = 0; i < list.length; i++) {
    if (!list[i] || legacyIds.indexOf(list[i].id) === -1) return false;
  }
  return true;
}

function normalizeLoadedTemplates(list) {
  return list.filter(function (item) {
    return item && typeof item.id === "string" && typeof item.name === "string" && typeof item.subject === "string" && typeof item.body === "string";
  }).map(function (item) {
    const body = item.body.replace(/^([ \t]*)Problem\s*\/\s*Service[ \t]*:/gim, "$1Customer Concerns:");
    return Object.assign({}, item, { mode: inferTemplateMode(item), body: body });
  });
}

// shared vin prefixes (bmw, mini, and rolls-royce) and text parsing regexes
const KNOWN_VIN_PREFIXES = ["WBA", "WBS", "WBY", "WBW", "WBX", "WMW", "WMZ", "5UX", "5YM", "5UM", "3MW", "3MF", "4US", "SCA", "SBA", "SCB", "SLA"];
// words that never belong in a customer name (vehicle, crm column, and address words)
const NON_NAME_WORD_REGEX = /\b(ave|avenue|rd|road|blvd|drive|hwy|suite|unit|apt|bmw|rolls|cullinan|mini|countryman|clubman|paceman|jcw|hardtop|convertible|aceman|tekion|awp|customer|client|odometer|mileage|km|status|active|inactive|pending|service|appointment|advisor|vin|repair|order|year|model|vehicle|plate|license|invoiced|drop|off|dropoff|loaner|tech|assigned|notes|tag|notify|again|cancel|reschedule|edit|upcoming|last|visit|email|phone|door|sedan|coupe|suv|gran|touring|xdrive|sdrive|electric|hybrid|waiter|shuttle|valet)\b/i;
// words that are real names too (Dawn Cooper, David St. Clair, Mi Young Kim), so they only count in a vehicle, address, or id context
const VEHICLE_PHRASE_REGEX = /\bcooper[ \t]+(?:s|se|sd|d|e|all4|works)\b|\b(?:ghost|phantom|wraith|dawn|spectre)[ \t]+(?:ewb|extended|series|black[ \t]+badge|drophead)\b/i;
const AMBIGUOUS_SINGLE_WORD_REGEX = /^(?:cooper|dawn|ghost|phantom|wraith|spectre|royce|street|st|dr|mi|ro)\.?$/i;
const TRAILING_STREET_WORD_REGEX = /\b(?:st|street|dr)\.?$/i;
// field labels that ocr puts beside numbers; they are never an unlabeled customer name
const FIELD_LABEL_WORD_REGEX = /\b(?:id|ids|ref|reference|ext|extension|invoice|number|num|job|po|total|amount|qty|quantity|balance|due|account|acct|member|profile|dms|cust|hours|labour|labor|parts|code|dealer|dealership|store|mobile|cell|tel|fax|address|city|province|postal|name|date|time|estimate|deposit)\b/i;
const FULL_STREET_WORD_REGEX = /\b(?:ave|avenue|street|rd|road|blvd|boulevard|cres|crescent|hwy|highway)\b/i;
const NUMBERED_STREET_REGEX = /(?:^|[^#\d])\d{1,5}[A-Za-z]?[ \t]+(?:[A-Za-z0-9.'-]+[ \t]+){1,4}(?:st|dr|drive|way|lane|ln|court|ct|place|pl|terrace|pkwy|parkway)\b/i;
const CITY_PROVINCE_REGEX = /(?:[a-z],?[ \t]+|,[ \t]*)(?:BC|AB|SK|MB|ON|QC|NB|NS|PE|NL)\b/;
const UNIT_OR_POSTAL_REGEX = /\b(?:suite|unit|apt)\b[ \t.#]*\d|\bp\.?o\.?[ \t]*box\b|\b[A-Z]\d[A-Z][ \t-]?\d[A-Z]\d\b|,[ \t]*[A-Z]{2}[ \t]+\d{5}\b/i;

const PHONE_CORE_PATTERN = "(?:\\+?1[-.: \\t\\u2013\\u2014]*)?[\\[(]?[2-9][0-9]{2}[\\])]?[-.: \\t\\u2013\\u2014]*[0-9]{3}[-.: \\t\\u2013\\u2014]*[0-9]{4}";
const PHONE_EXTRACT_REGEX = new RegExp("(?:^|[^0-9A-Za-z])(" + PHONE_CORE_PATTERN + ")(?![0-9])");
const PHONE_EXTRACT_ALL_REGEX = new RegExp(PHONE_EXTRACT_REGEX.source, "g");
const PHONE_SCRUB_REGEX = new RegExp("(^|[^0-9A-Za-z])" + PHONE_CORE_PATTERN + "(?![0-9])", "g");
const PHONE_LABEL_REGEX = /\b(phone|ph|mobile|cell(?:ular|phone)?|tel(?:ephone)?|home|work(?![ \t]*order)|primary|contact)(?![A-Za-z])(?:[ \t]*(?:number|num\.?|no\.?|#))?[ \t:;#=.()[\]\/-]*(?:\|[ \t:]*)?(?:\n[ \t:]*)?/gi;
const PHONE_OCR_DIGITS = { O: "0", o: "0", I: "1", l: "1", S: "5", B: "8" };
const NON_PHONE_ID_REGEX = /\b(?:ref(?:erence)?|(?:repair[ \t]+)?order|ro|invoice|inv|po|ticket|case|claim|tracking|tag|stock|id|policy|conf(?:irmation)?)\b[ \t]*(?:no\.?|num(?:ber)?\.?|id)?[ \t:;#=.|-]*\d{5,}(?![\d-])/gi;
const DEALERSHIP_LINE_REGEX = /\b(?:store|dealer(?:ship)?|parts|fax|reception|advisor|service[ \t]+(?:dept|department|centre|center|desk))\b/i;

// keeps track of what i currently have selected on the screen
const appState = {
  mode: "quote",
  advisors: [],
  ccContacts: [],
  selectedCcEmails: [],
  selectedAdvisorIndex: -1,
  selectedServices: [],
  services: DEFAULT_SERVICES.slice(),
  categories: DEFAULT_CATEGORIES.slice(),
  templates: DEFAULT_TEMPLATES.map(function (template) { return Object.assign({}, template); }),
  activeTemplateId: "",
  previewEdited: false,
  editingTemplateId: "",
  closeModalAfterTemplateSave: false,
  signature: DEFAULT_SIGNATURE,
  screenshotBlob: null
};

let screenshotUrl = "";
let activeScreenshotOcrRun = null;
let screenshotOcrTermination = Promise.resolve();

const elementCache = new Map();
let modeButtonCache = null;

// the page's elements never get replaced, so each one is only looked up once
function byId(id) {
  let element = elementCache.get(id);
  if (!element) {
    element = document.getElementById(id);
    if (element) {
      elementCache.set(id, element);
    }
  }
  return element || null;
}

function getModeButtons() {
  if (modeButtonCache === null) {
    modeButtonCache = document.querySelectorAll(".mode-btn");
  }
  return modeButtonCache;
}

// skip the write when nothing changed, so the browser has nothing to redraw
function setValue(element, value) {
  if (element && element.value !== value) {
    element.value = value;
  }
}

function setText(element, text) {
  if (element && element.textContent !== text) {
    element.textContent = text;
  }
}

// move the highlight between chips without rebuilding them
function highlightChips(container, isActive) {
  if (!container) {
    return;
  }
  for (let i = 0; i < container.children.length; i++) {
    container.children[i].classList.toggle("active", isActive(i));
  }
}

// check whether we are running from the local usb server
function isLocalUsbServer() {
  if (window.location.protocol !== "http:" && window.location.protocol !== "https:") {
    return false;
  }
  const host = window.location.hostname;
  if (host === "127.0.0.1" || host === "localhost") {
    return true;
  }
  return false;
}

// build a single portable config payload for localstorage, usb json, and export
function buildConfigPayload() {
  return {
    advisors: appState.advisors,
    ccList: appState.ccContacts,
    signature: appState.signature,
    services: appState.services,
    categories: appState.categories,
    templates: appState.templates
  };
}

// apply a parsed config object onto appState safely
function applyConfigObject(cfg) {
  if (!cfg || typeof cfg !== "object") {
    return false;
  }
  if (Array.isArray(cfg.advisors)) {
    appState.advisors = cfg.advisors;
  }
  if (Array.isArray(cfg.ccList)) {
    appState.ccContacts = cfg.ccList;
  }
  if (typeof cfg.signature === "string") {
    appState.signature = cfg.signature;
  }
  if (Array.isArray(cfg.services)) {
    appState.services = cfg.services.filter(function (item) {
      return item && typeof item.name === "string" && typeof item.category === "string";
    });
  }
  if (Array.isArray(cfg.categories)) appState.categories = cfg.categories.filter(function (item) { return typeof item === "string"; });
  if (Array.isArray(cfg.templates) && cfg.templates.length > 0) {
    const normalized = normalizeLoadedTemplates(cfg.templates);
    if (normalized.length > 0 && !isLegacyBundledTemplates(normalized)) {
      appState.templates = normalized;
    }
  }
  return true;
}

// update usb sync note inside the settings popup
function setUsbSyncStatus(text) {
  const statusEl = byId("usb-sync-status");
  if (statusEl) {
    statusEl.textContent = text;
  }
}

// pull my saved advisors, cc list, signature, and theme from usb fallback + localstorage
function loadSavedSettings() {
  if (window.USB_SAVED_CONFIG) {
    applyConfigObject(window.USB_SAVED_CONFIG);
  } else {
    appState.advisors = DEFAULT_ADVISORS.slice();
    appState.ccContacts = DEFAULT_CC_LIST.slice();
    appState.signature = DEFAULT_SIGNATURE;
  }

  const savedAdvisorsRaw = localStorage.getItem(STORAGE_KEYS.ADVISORS);
  if (savedAdvisorsRaw) {
    try {
      appState.advisors = JSON.parse(savedAdvisorsRaw);
    } catch (err) {
      // keep default list
    }
  }

  const savedCcRaw = localStorage.getItem(STORAGE_KEYS.CC_LIST);
  if (savedCcRaw) {
    try {
      appState.ccContacts = JSON.parse(savedCcRaw);
    } catch (err) {
      // keep default list
    }
  }

  const savedSignature = localStorage.getItem(STORAGE_KEYS.SIGNATURE);
  if (savedSignature !== null) {
    appState.signature = savedSignature;
  }

  const savedTheme = localStorage.getItem(STORAGE_KEYS.THEME);
  if (savedTheme === "light") {
    document.body.classList.remove("dark-theme");
    document.body.classList.add("light-theme");
    const themeBtn = byId("theme-toggle-btn");
    if (themeBtn) {
      themeBtn.textContent = "dark mode";
    }
  }

  [["TEMPLATES", "templates"], ["SERVICES", "services"], ["CATEGORIES", "categories"]].forEach(function (keyPair) {
    const raw = localStorage.getItem(STORAGE_KEYS[keyPair[0]]);
    if (!raw) return;
    try {
      const value = JSON.parse(raw);
      if (Array.isArray(value)) {
        if (keyPair[1] === "services") {
          appState.services = value.filter(function (item) { return item && typeof item.name === "string" && typeof item.category === "string"; });
        } else if (keyPair[1] === "templates") {
          const normalized = normalizeLoadedTemplates(value);
          if (normalized.length > 0 && !isLegacyBundledTemplates(normalized)) {
            appState.templates = normalized;
          }
        } else {
          appState.categories = value.filter(function (item) { return typeof item === "string"; });
        }
      }
    } catch (err) {
      // keep the bundled defaults
    }
  });
  addMissingDefaultCustomerConcernServices();
}

function addMissingDefaultCustomerConcernServices() {
  const defaultCustomerConcerns = DEFAULT_SERVICES.filter(function (service) {
    return service.category === "Customer Concern";
  });
  if (!appState.categories.some(function (category) { return category.toLowerCase() === "customer concern"; })) {
    appState.categories.push("Customer Concern");
  }
  defaultCustomerConcerns.forEach(function (defaultService) {
    const alreadyExists = appState.services.some(function (service) {
      return service.name.toLowerCase() === defaultService.name.toLowerCase();
    });
    if (!alreadyExists) {
      appState.services.push(Object.assign({}, defaultService));
    }
  });
}

// select an advisor by index and populate the advisor name field
function selectAdvisorByIndex(idx) {
  if (idx < 0 || idx >= appState.advisors.length) {
    return;
  }
  const advisor = appState.advisors[idx];
  appState.selectedAdvisorIndex = idx;
  const nameInput = byId("advisor-name-input");
  setValue(nameInput, advisor.name);
  highlightSelectedAdvisor();
  updateEmailPreview();
}

function highlightSelectedAdvisor() {
  highlightChips(byId("advisor-pills"), function (i) { return i === appState.selectedAdvisorIndex; });
}

// add a new advisor (or select it if already present) and persist to storage/usb
function addOrSelectAdvisorByName(rawName) {
  const trimmed = String(rawName || "").trim();
  if (trimmed === "") {
    showToast("enter advisor name.");
    return false;
  }

  const existingIdx = appState.advisors.findIndex(function (item) {
    return item && item.name && item.name.toLowerCase() === trimmed.toLowerCase();
  });
  if (existingIdx !== -1) {
    selectAdvisorByIndex(existingIdx);
    showToast("selected advisor " + appState.advisors[existingIdx].name + ".");
    return true;
  }

  appState.advisors.push({ name: trimmed, email: "" });
  appState.selectedAdvisorIndex = appState.advisors.length - 1;
  const nameInput = byId("advisor-name-input");
  if (nameInput) {
    nameInput.value = trimmed;
  }
  saveSettingsToStorage();
  renderAdvisorPills();
  renderSettingsAdvisorList();
  updateEmailPreview();
  showToast("added advisor " + trimmed + ".");
  return true;
}

// remove an advisor by index, update selection, and persist to storage/usb
function removeAdvisorAtIndex(idx) {
  if (idx < 0 || idx >= appState.advisors.length) {
    return;
  }
  const removed = appState.advisors.splice(idx, 1)[0];
  if (appState.selectedAdvisorIndex === idx) {
    if (appState.advisors.length > 0) {
      appState.selectedAdvisorIndex = Math.min(idx, appState.advisors.length - 1);
      const nameInput = byId("advisor-name-input");
      if (nameInput) {
        nameInput.value = appState.advisors[appState.selectedAdvisorIndex].name;
      }
    } else {
      appState.selectedAdvisorIndex = -1;
      const nameInput = byId("advisor-name-input");
      if (nameInput) {
        nameInput.value = "";
      }
    }
  } else if (appState.selectedAdvisorIndex > idx) {
    appState.selectedAdvisorIndex = appState.selectedAdvisorIndex - 1;
  }
  saveSettingsToStorage();
  renderAdvisorPills();
  renderSettingsAdvisorList();
  updateEmailPreview();
  let removedName = "";
  if (removed) {
    removedName = removed.name;
  }
  showToast("removed advisor " + removedName + ".");
}

function updateAdvisorNameAtIndex(idx, rawName) {
  const trimmed = String(rawName || "").trim();
  if (idx < 0 || idx >= appState.advisors.length || trimmed === "") {
    showToast("enter an advisor name.");
    return false;
  }

  const duplicateIdx = appState.advisors.findIndex(function (advisor, advisorIdx) {
    return advisorIdx !== idx && advisor && advisor.name && advisor.name.toLowerCase() === trimmed.toLowerCase();
  });
  if (duplicateIdx !== -1) {
    showToast("that advisor is already in the list.");
    return false;
  }

  appState.advisors[idx].name = trimmed;
  if (appState.selectedAdvisorIndex === idx) {
    const nameInput = byId("advisor-name-input");
    if (nameInput) {
      nameInput.value = trimmed;
    }
  }
  saveSettingsToStorage();
  renderAdvisorPills();
  renderSettingsAdvisorList();
  updateEmailPreview();
  showToast("updated advisor " + trimmed + ".");
  return true;
}

// pull the latest advisors.json from my local usb server so changes carry across pcs
async function syncConfigFromUsbServer() {
  if (!isLocalUsbServer()) {
    setUsbSyncStatus("browser mode — changes save locally (use export for advisors.json backup).");
    return;
  }

  try {
    const response = await fetch("/api/config", { cache: "no-store" });
    if (!response.ok) {
      return;
    }
    const cfg = await response.json();
    // an edit made while this was loading is newer than what the usb had
    if (usbSyncTimer !== 0 || usbSyncInFlight) {
      return;
    }
    const before = JSON.stringify(buildConfigPayload());
    if (applyConfigObject(cfg)) {
      lastUsbPayload = JSON.stringify(cfg);
      writeSettingsToBrowserStorage();
      // the usb copy is usually the same as the one already on screen
      if (JSON.stringify(buildConfigPayload()) !== before) {
        setValue(byId("signature-input"), appState.signature);
        renderAdvisorPills();
        if (appState.advisors.length > 0) {
          const isInList = appState.selectedAdvisorIndex >= 0 && appState.selectedAdvisorIndex < appState.advisors.length;
          selectAdvisorByIndex(isInList ? appState.selectedAdvisorIndex : 0);
        }
        renderSettingsAdvisorList();
        renderTemplateManagement();
        renderServiceManagement();
        updateEmailPreview();
      }
      setUsbSyncStatus("connected — advisors and templates auto-save to advisors.json.");
    }
  } catch (err) {
    setUsbSyncStatus("could not reach local server — using browser storage.");
  }
}

const USB_SYNC_DELAY_MS = 400;
let usbSyncTimer = 0;
let usbSyncInFlight = false;
let lastUsbPayload = "";

// write config changes back to the usb drive when launched via usb launcher.
// a burst of edits waits until it settles, so the drive is only written once
function syncConfigToUsbServer() {
  if (!isLocalUsbServer()) {
    return;
  }
  clearTimeout(usbSyncTimer);
  usbSyncTimer = setTimeout(postConfigToUsbServer, USB_SYNC_DELAY_MS);
}

async function postConfigToUsbServer(isLeaving) {
  clearTimeout(usbSyncTimer);
  usbSyncTimer = 0;
  // one write at a time, so an older save can never land on top of a newer one
  if (usbSyncInFlight && isLeaving !== true) {
    syncConfigToUsbServer();
    return;
  }
  const payload = JSON.stringify(buildConfigPayload());
  if (payload === lastUsbPayload) {
    setUsbSyncStatus("saved to usb advisors.json and browser storage.");
    return;
  }
  usbSyncInFlight = true;
  try {
    const response = await fetch("/api/config", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: payload,
      // lets the save finish after the window closes; browsers cap these at 64 kb
      keepalive: isLeaving === true && payload.length < 60000
    });
    if (response.ok) {
      lastUsbPayload = payload;
      setUsbSyncStatus("saved to usb advisors.json and browser storage.");
    }
  } catch (err) {
    setUsbSyncStatus("usb file write failed — saved in browser storage.");
  } finally {
    usbSyncInFlight = false;
  }
}

// save my advisor list, cc list, and signature to both browser storage and usb config
function saveSettingsToStorage() {
  writeSettingsToBrowserStorage();
  syncConfigToUsbServer();
}

function writeSettingsToBrowserStorage() {
  localStorage.setItem(STORAGE_KEYS.ADVISORS, JSON.stringify(appState.advisors));
  localStorage.setItem(STORAGE_KEYS.CC_LIST, JSON.stringify(appState.ccContacts));
  localStorage.setItem(STORAGE_KEYS.SIGNATURE, appState.signature);
  localStorage.setItem(STORAGE_KEYS.TEMPLATES, JSON.stringify(appState.templates));
  localStorage.setItem(STORAGE_KEYS.SERVICES, JSON.stringify(appState.services));
  localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(appState.categories));
}

// update the little status bar at the bottom right
function showToast(messageText) {
  const toastEl = byId("toast-message");
  if (!toastEl) {
    return;
  }
  toastEl.textContent = messageText;
}

// build the advisor pills for quick selection
function renderAdvisorPills() {
  const container = byId("advisor-pills");
  if (!container) {
    return;
  }
  container.innerHTML = "";

  for (let i = 0; i < appState.advisors.length; i++) {
    const advisor = appState.advisors[i];
    const pill = document.createElement("div");
    pill.className = "chip advisor-chip";
    if (i === appState.selectedAdvisorIndex) {
      pill.classList.add("active");
    }

    const nameBtn = document.createElement("button");
    nameBtn.type = "button";
    nameBtn.className = "chip-name-btn";
    nameBtn.textContent = advisor.name;

    pill.appendChild(nameBtn);
    container.appendChild(pill);
  }
}

let settingsListsStale = false;

// the settings lists are only built while the popup is open; opening it catches up on anything skipped
function skipHiddenSettingsList() {
  const modal = byId("settings-modal");
  if (modal && modal.classList.contains("hidden")) {
    settingsListsStale = true;
    return true;
  }
  return false;
}

function openSettingsModal() {
  const modal = byId("settings-modal");
  if (!modal) {
    return;
  }
  modal.classList.remove("hidden");
  if (settingsListsStale) {
    settingsListsStale = false;
    renderSettingsAdvisorList();
    renderSettingsTemplateList();
    renderCategoryOptions();
    renderSettingsCategoryList();
    renderSettingsServiceList();
  }
}

// show my saved advisors inside the settings popup so i can delete or add people
function renderSettingsAdvisorList() {
  if (skipHiddenSettingsList()) return;
  const listEl = byId("settings-advisor-list");
  if (!listEl) {
    return;
  }
  listEl.innerHTML = "";

  for (let i = 0; i < appState.advisors.length; i++) {
    const advisor = appState.advisors[i];
    const row = document.createElement("div");
    row.className = "advisor-row-item";

    const nameInput = document.createElement("input");
    nameInput.type = "text";
    nameInput.value = advisor.name;
    nameInput.setAttribute("aria-label", "advisor name");

    const saveBtn = document.createElement("button");
    saveBtn.type = "button";
    saveBtn.className = "btn btn-secondary";
    saveBtn.textContent = "save";
    saveBtn.addEventListener("click", function () {
      updateAdvisorNameAtIndex(i, nameInput.value);
    });

    const removeBtn = document.createElement("button");
    removeBtn.type = "button";
    removeBtn.className = "btn btn-danger";
    removeBtn.textContent = "remove";
    removeBtn.addEventListener("click", function () {
      removeAdvisorAtIndex(i);
    });

    row.appendChild(nameInput);
    row.appendChild(saveBtn);
    row.appendChild(removeBtn);
    listEl.appendChild(row);
  }
}

// every service gets a chip in the same order as the list; searching only hides the ones that don't match
function renderServiceChips() {
  const container = byId("service-chips");
  if (!container) return;
  container.innerHTML = "";
  appState.services.forEach(function (service) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "chip service-chip";
    button.textContent = service.name;
    button.title = service.category || "service";
    container.appendChild(button);
  });
  highlightSelectedServices();
  filterServiceChips();
}

function highlightSelectedServices() {
  highlightChips(byId("service-chips"), function (i) {
    return appState.selectedServices.includes(appState.services[i].name);
  });
}

function filterServiceChips() {
  const container = byId("service-chips");
  if (!container) return;
  const query = ((byId("service-search") || {}).value || "").trim().toLowerCase();
  appState.services.forEach(function (service, i) {
    container.children[i].classList.toggle("hidden", !service.name.toLowerCase().includes(query));
  });
}

function toggleServiceAtIndex(idx) {
  const name = appState.services[idx].name;
  const selectedAt = appState.selectedServices.indexOf(name);
  if (selectedAt === -1) appState.selectedServices.push(name);
  else appState.selectedServices.splice(selectedAt, 1);
  highlightSelectedServices();
  updateEmailPreview();
}

// one listener per chip list, so chips can come and go without being wired up again
function listenForChipClicks() {
  [
    ["advisor-pills", ".advisor-chip", ".chip-name-btn", selectAdvisorByIndex],
    ["service-chips", ".service-chip", ".service-chip", toggleServiceAtIndex],
    ["template-variation-pills", ".chip", ".chip", function (idx) {
      selectEmailTemplate(getTemplatesForMode(appState.mode)[idx].id);
    }]
  ].forEach(function (list) {
    const container = byId(list[0]);
    if (!container) {
      return;
    }
    container.addEventListener("click", function (event) {
      if (event.target.closest(list[2])) {
        const idx = Array.prototype.indexOf.call(container.children, event.target.closest(list[1]));
        if (idx !== -1) list[3](idx);
      }
    });
  });
}

function getTemplatesForMode(mode) {
  const targetMode = mode || appState.mode || "quote";
  return appState.templates.filter(function (template) {
    return inferTemplateMode(template) === targetMode;
  });
}

// return the active template for the current mode
function getActiveTemplate() {
  const modeTemplates = getTemplatesForMode(appState.mode);
  if (modeTemplates.length === 0) return null;
  return modeTemplates.find(function (t) { return t.id === appState.activeTemplateId; }) || modeTemplates[0];
}

// keep the save button label matched to whichever template is currently selected
function updateSaveTemplateButtonLabel() {
  const btn = byId("save-template-btn");
  if (!btn) return;
  const active = getActiveTemplate();
  if (active) {
    btn.textContent = 'save changes to "' + active.name + '"';
  } else {
    btn.textContent = "save current email as template";
  }
}

function setActiveModeUi(mode) {
  appState.mode = mode;
  const modeButtons = getModeButtons();
  for (let i = 0; i < modeButtons.length; i++) {
    modeButtons[i].classList.toggle("active", modeButtons[i].getAttribute("data-mode") === mode);
  }
  const notesLabel = byId("custom-notes-label");
  if (notesLabel) {
    if (mode === "quote") {
      notesLabel.textContent = "additional service details / quote notes";
    } else if (mode === "status") {
      notesLabel.textContent = "status inquiry details (e.g. dropped off this morning)";
    } else {
      notesLabel.textContent = "callback reason / message for advisor";
    }
  }
}

function renderTemplateVariationPills() {
  const container = byId("template-variation-pills");
  if (!container) return;
  const modeTemplates = getTemplatesForMode(appState.mode);
  if (modeTemplates.length > 0 && !modeTemplates.some(function (t) { return t.id === appState.activeTemplateId; })) {
    appState.activeTemplateId = modeTemplates[0].id;
  } else if (modeTemplates.length === 0) {
    appState.activeTemplateId = "";
  }
  container.innerHTML = "";
  modeTemplates.forEach(function (template) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "chip";
    button.textContent = template.name;
    container.appendChild(button);
  });
  highlightActiveTemplate();
}

function highlightActiveTemplate() {
  const modeTemplates = getTemplatesForMode(appState.mode);
  highlightChips(byId("template-variation-pills"), function (i) {
    return modeTemplates[i].id === appState.activeTemplateId;
  });
  updateSaveTemplateButtonLabel();
}

function renderCategoryOptions() {
  if (skipHiddenSettingsList()) return;
  const list = byId("category-options");
  if (!list) return;
  list.innerHTML = "";
  appState.categories.forEach(function (category) {
    const option = document.createElement("option");
    option.value = category;
    list.appendChild(option);
  });
}

function renderSettingsTemplateList() {
  if (skipHiddenSettingsList()) return;
  const list = byId("settings-template-list");
  if (!list) return;
  const query = (byId("settings-template-search") || {}).value || "";
  list.innerHTML = "";
  appState.templates.filter(function (template) {
    const modeLabel = formatModeLabel(inferTemplateMode(template));
    return (template.name + " " + modeLabel + " " + template.subject).toLowerCase().includes(query.trim().toLowerCase());
  }).forEach(function (template) {
    const row = document.createElement("div");
    row.className = "settings-row";
    const info = document.createElement("span");
    info.textContent = template.name + " · " + formatModeLabel(inferTemplateMode(template));
    const actions = document.createElement("div");
    actions.className = "row-actions";
    [["use", function () {
      selectEmailTemplate(template.id);
      const modal = byId("settings-modal");
      if (modal) modal.classList.add("hidden");
    }], ["edit", function () { openTemplateEditor(template); }], ["delete", function () {
      if (!window.confirm("Delete template ‘" + template.name + "’?")) return;
      appState.templates = appState.templates.filter(function (item) { return item.id !== template.id; });
      if (appState.activeTemplateId === template.id) appState.activeTemplateId = "";
      saveSettingsToStorage();
      renderTemplateManagement();
      updateEmailPreview();
    }]].forEach(function (action) {
      const button = document.createElement("button");
      button.type = "button";
      if (action[0] === "delete") {
        button.className = "btn btn-danger btn-small";
      } else {
        button.className = "btn btn-secondary btn-small";
      }
      button.textContent = action[0];
      button.addEventListener("click", action[1]);
      actions.appendChild(button);
    });
    row.appendChild(info);
    row.appendChild(actions);
    list.appendChild(row);
  });
}

function renderSettingsServiceList() {
  if (skipHiddenSettingsList()) return;
  const list = byId("settings-service-list");
  if (!list) return;
  const query = (byId("settings-service-search") || {}).value || "";
  list.innerHTML = "";
  appState.services.filter(function (service) {
    return (service.name + " " + service.category).toLowerCase().includes(query.trim().toLowerCase());
  }).forEach(function (service) {
    const row = document.createElement("div");
    row.className = "settings-row";
    const info = document.createElement("span");
    info.textContent = service.name + " · " + (service.category || "uncategorized");
    const actions = document.createElement("div");
    actions.className = "row-actions";
    const edit = document.createElement("button");
    edit.type = "button";
    edit.className = "btn btn-secondary btn-small";
    edit.textContent = "edit";
    edit.addEventListener("click", function () {
      const name = window.prompt("Service or problem name", service.name);
      if (!name || !name.trim()) return;
      const previousName = service.name;
      const category = window.prompt("Category", service.category || "Other");
      service.name = name.trim();
      appState.selectedServices = appState.selectedServices.map(function (selected) {
        if (selected === previousName) {
          return service.name;
        }
        return selected;
      });
      if (category && category.trim()) {
        service.category = category.trim();
        if (!appState.categories.includes(service.category)) appState.categories.push(service.category);
      }
      saveSettingsToStorage();
      renderServiceManagement();
      renderTemplateManagement();
      updateEmailPreview();
    });
    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "btn btn-danger btn-small";
    remove.textContent = "delete";
    remove.addEventListener("click", function () {
      if (!window.confirm("Delete ‘" + service.name + "’?")) return;
      appState.services = appState.services.filter(function (item) { return item !== service; });
      appState.selectedServices = appState.selectedServices.filter(function (name) { return name !== service.name; });
      saveSettingsToStorage();
      renderServiceManagement();
      updateEmailPreview();
    });
    actions.appendChild(edit);
    actions.appendChild(remove);
    row.appendChild(info);
    row.appendChild(actions);
    list.appendChild(row);
  });
}

function renderSettingsCategoryList() {
  if (skipHiddenSettingsList()) return;
  const list = byId("settings-category-list");
  if (!list) return;
  list.innerHTML = "";
  appState.categories.forEach(function (category) {
    const row = document.createElement("div");
    row.className = "settings-row";
    const name = document.createElement("span");
    name.textContent = category;
    const actions = document.createElement("div");
    actions.className = "row-actions";
    const edit = document.createElement("button");
    edit.type = "button";
    edit.className = "btn btn-secondary btn-small";
    edit.textContent = "edit";
    edit.addEventListener("click", function () {
      const replacement = window.prompt("Category name", category);
      if (!replacement || !replacement.trim() || replacement.trim() === category) return;
      appState.categories = appState.categories.map(function (item) {
        if (item === category) {
          return replacement.trim();
        }
        return item;
      });
      appState.categories = Array.from(new Set(appState.categories));
      appState.services.forEach(function (service) { if (service.category === category) service.category = replacement.trim(); });
      appState.templates.forEach(function (template) { if (template.category === category) template.category = replacement.trim(); });
      saveSettingsToStorage();
      renderTemplateManagement();
      renderServiceManagement();
    });
    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "btn btn-danger btn-small";
    remove.textContent = "delete";
    remove.addEventListener("click", function () {
      if (!window.confirm("Delete category ‘" + category + "’? Items in it will become uncategorized.")) return;
      appState.categories = appState.categories.filter(function (item) { return item !== category; });
      appState.services.forEach(function (service) { if (service.category === category) service.category = ""; });
      appState.templates.forEach(function (template) { if (template.category === category) template.category = ""; });
      saveSettingsToStorage();
      renderTemplateManagement();
      renderServiceManagement();
    });
    actions.appendChild(edit);
    actions.appendChild(remove);
    row.appendChild(name);
    row.appendChild(actions);
    list.appendChild(row);
  });
}

function renderTemplateManagement() {
  renderTemplateVariationPills();
  renderSettingsTemplateList();
  renderCategoryOptions();
  renderSettingsCategoryList();
}

function renderServiceManagement() {
  renderServiceChips();
  renderSettingsServiceList();
}

function openTemplateEditor(template, options) {
  openSettingsModal();
  const editor = byId("template-editor");
  if (!editor) return;
  appState.closeModalAfterTemplateSave = Boolean(options && options.closeModalOnSave);
  appState.editingTemplateId = "";
  if (template) {
    appState.editingTemplateId = template.id || "";
  }
  const saveAsNewBtn = byId("save-as-new-template-btn");
  if (saveAsNewBtn) {
    saveAsNewBtn.classList.toggle("hidden", appState.editingTemplateId === "");
  }
  byId("template-name-input").value = "";
  if (template) {
    byId("template-name-input").value = template.name || "";
  }
  const modeSelect = byId("template-mode-input");
  if (modeSelect) {
    modeSelect.value = appState.mode || "quote";
    if (template) {
      modeSelect.value = inferTemplateMode(template);
    }
  }
  byId("template-subject-input").value = "";
  byId("template-body-input").value = "";
  if (template) {
    byId("template-subject-input").value = template.subject || "";
    byId("template-body-input").value = template.body || "";
  }
  editor.classList.remove("hidden");
  if (typeof editor.scrollIntoView === "function") {
    editor.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }
  byId("template-name-input").focus();
}

function selectEmailTemplate(templateId) {
  const template = appState.templates.find(function (item) { return item.id === templateId; });
  if (!template) return;
  const mode = inferTemplateMode(template);
  const modeChanged = mode !== appState.mode;
  setActiveModeUi(mode);
  appState.activeTemplateId = templateId;
  appState.previewEdited = false;
  if (modeChanged) renderTemplateVariationPills();
  else highlightActiveTemplate();
  updateEmailPreview();
  showToast("selected template: " + template.name + ".");
}

function escapeRegExp(text) {
  return String(text).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// replace a word only where it stands alone, so "Al" never changes "Also"
function replaceWholeWord(text, word, replacement) {
  let result = "";
  let from = 0;
  let at = text.indexOf(word);
  while (at !== -1) {
    const end = at + word.length;
    const standsAlone = !/[A-Za-z0-9_]/.test(text.charAt(at - 1)) && !/[A-Za-z0-9_]/.test(text.charAt(end));
    result += text.slice(from, at) + (standsAlone ? replacement : word);
    from = end;
    at = text.indexOf(word, end);
  }
  return result + text.slice(from);
}

// swap live call details back into placeholders so advisor and problem never get hardcoded
function makeReusableTemplateText(value, isSubject) {
  const custNumEl = byId("customer-number");
  const custNameEl = byId("customer-name");
  const custPhoneEl = byId("customer-phone");
  const custVinEl = byId("customer-vin");
  const advisorEl = byId("advisor-name-input");

  let custNum = "";
  let custName = "";
  let custPhone = "";
  let rawVin = "";
  if (custNumEl) custNum = custNumEl.value.trim();
  if (custNameEl) custName = custNameEl.value.trim();
  if (custPhoneEl) custPhone = custPhoneEl.value.trim();
  if (custVinEl) rawVin = custVinEl.value.trim();
  const upperVin = rawVin.toUpperCase();
  let advisorName = "";
  if (advisorEl) advisorName = advisorEl.value.trim();
  const serviceText = getRequestedServicesText();
  let sigText = "";
  if (appState.signature) sigText = appState.signature.trim();

  const values = [
    [custNum, "{{customerNumber}}"],
    [custName, "{{customerName}}"],
    [custPhone, "{{customerPhone}}"],
    [rawVin, "{{vin}}"],
    [upperVin, "{{vin}}"],
    [serviceText, "{{serviceDetails}}"],
    [sigText, "{{signature}}"],
    ["[Customer Name]", "{{customerName}}"],
    ["[Phone Number]", "{{customerPhone}}"],
    ["[VIN]", "{{vin}}"],
    ["[Service Advisor]", "{{advisorName}}"],
    ["[problem / requested service]", "{{serviceDetails}}"],
    ["[details / inquiry]", "{{serviceDetails}}"]
  ];

  // avoid corrupting normal words when an advisor name is very short
  if (advisorName.length > 3) {
    values.push([advisorName, "{{advisorName}}"]);
  }

  let reusable = String(value || "");
  values
    .filter(function (pair) { return pair[0]; })
    .sort(function (a, b) { return b[0].length - a[0].length; })
    .forEach(function (pair) {
      reusable = reusable.split(pair[0]).join(pair[1]);
    });

  if (advisorName && advisorName.length <= 3) {
    reusable = replaceWholeWord(reusable, advisorName, "{{advisorName}}");
  }

  if (isSubject) {
    reusable = reusable.split("{{customerNumber}} {{customerName}}").join("{{customerAndNumber}}");
    reusable = reusable.split("{{customerName}}").join("{{customerAndNumber}}");
    return reusable;
  }

  // normalize labeled customer/vin/problem lines so edited preview text stays dynamic
  reusable = reusable
    .replace(/^([ \t]*Customer\s+Name:[ \t]*).+$/m, "$1{{customerName}}")
    .replace(/^([ \t]*Customer\s*#:[ \t]*).+$/m, "{{customerNumberLine}}")
    .replace(/^([ \t]*Phone\s+Number:[ \t]*).+$/m, "$1{{customerPhone}}")
    .replace(/^([ \t]*VIN:[ \t]*).+$/m, "$1{{vin}}")
    .replace(/^([ \t]*)(?:Problem\s*\/\s*Service|Customer Concerns):[ \t]*.+$/im, "$1Customer Concerns: {{serviceDetails}}");

  // keep customerNumberLine under Customer Name if the active email didn't have a customer # yet
  if (reusable.indexOf("{{customerNumberLine}}") === -1 && /^([ \t]*Customer\s+Name:[ \t]*\{\{customerName\}\})$/m.test(reusable)) {
    reusable = reusable.replace(/^([ \t]*Customer\s+Name:[ \t]*\{\{customerName\}\})$/m, "$1\n{{customerNumberLine}}");
  }

  const active = getActiveTemplate();
  if (reusable.indexOf("{{signature}}") === -1 && active && active.body && active.body.indexOf("{{signature}}") !== -1) {
    reusable = reusable.trimEnd() + "\n\n{{signature}}";
  }

  return reusable;
}

// combine whatever service chips i clicked with my custom notes box
function getRequestedServicesText() {
  const customNotesInput = byId("custom-notes");
  let customText = "";
  if (customNotesInput) {
    customText = customNotesInput.value.trim();
  }

  const combined = [];
  for (let i = 0; i < appState.selectedServices.length; i++) {
    combined.push(appState.selectedServices[i]);
  }
  if (customText !== "") {
    combined.push(customText);
  }

  if (combined.length === 0) {
    if (appState.mode === "quote") {
      return "[customer concerns]";
    }
    return "[details / inquiry]";
  }

  return combined.join(", ");
}

// put together the subject line and email body live as i type
function updateEmailPreview() {
  const advisorNameEl = byId("advisor-name-input");
  const customerNameEl = byId("customer-name");
  const customerPhoneEl = byId("customer-phone");
  const customerNumberEl = byId("customer-number");
  const customerVinEl = byId("customer-vin");

  let advisorName = "[Service Advisor]";
  if (advisorNameEl && advisorNameEl.value.trim() !== "") {
    advisorName = advisorNameEl.value.trim();
  }

  let customerName = "[Customer Name]";
  if (customerNameEl && customerNameEl.value.trim() !== "") {
    customerName = customerNameEl.value.trim();
  }

  let phoneNumber = "[Phone Number]";
  if (customerPhoneEl && customerPhoneEl.value.trim() !== "") {
    phoneNumber = customerPhoneEl.value.trim();
  }

  let customerNumber = "";
  if (customerNumberEl && customerNumberEl.value.trim() !== "") {
    customerNumber = customerNumberEl.value.trim();
  }

  let vinValue = "[VIN]";
  if (customerVinEl && customerVinEl.value.trim() !== "") {
    vinValue = customerVinEl.value.trim().toUpperCase();
  }

  const serviceDetails = getRequestedServicesText();
  let subjectCustomer = customerName;
  if (customerNumber !== "") {
    subjectCustomer = customerNumber + " " + customerName;
  }

  let subjectLine = "";
  let openingLine = "";

  if (appState.mode === "quote") {
    subjectLine = "PRICE QUOTE: " + subjectCustomer;
    openingLine = "Could you please provide a price quote for the request below?";
  } else if (appState.mode === "status") {
    subjectLine = "STATUS UPDATE: " + subjectCustomer;
    openingLine = "Could you please provide a status update for the customer below?";
  } else {
    subjectLine = "CALLBACK: " + subjectCustomer;
    openingLine = "Could you please give the customer below a call back?";
  }

  const bodyLines = [
    "Hello " + advisorName + ",",
    "",
    openingLine,
    "",
    "Customer Name: " + customerName
  ];

  if (customerNumber !== "") {
    bodyLines.push("Customer #: " + customerNumber);
  }

  bodyLines.push("Phone Number: " + phoneNumber);
  bodyLines.push("VIN: " + vinValue);
  bodyLines.push("Customer Concerns: " + serviceDetails);
  if (appState.signature && appState.signature.trim() !== "") {
    bodyLines.push("");
    bodyLines.push(appState.signature);
  }

  const previewSubject = byId("preview-subject");
  const previewBody = byId("preview-body");
  let previewSubjectValue = subjectLine;
  let previewBodyValue = bodyLines.join("\n");
  const modeTemplates = getTemplatesForMode(appState.mode);
  const activeTemplate = modeTemplates.find(function (template) { return template.id === appState.activeTemplateId; }) || modeTemplates[0] || null;
  if (activeTemplate && !appState.previewEdited) {
    appState.activeTemplateId = activeTemplate.id;
    let signatureTrimmed = "";
    if (appState.signature) {
      signatureTrimmed = appState.signature.trim();
    }
    const replacements = {
      customerName: customerName,
      customerNumber: customerNumber,
      customerNumberLine: "",
      customerPhone: phoneNumber,
      vin: vinValue,
      advisorName: advisorName,
      serviceDetails: serviceDetails,
      customerAndNumber: subjectCustomer,
      signature: signatureTrimmed
    };
    if (customerNumber) {
      replacements.customerNumberLine = "Customer #: " + customerNumber;
    }
    const fill = function (text) {
      const renderedLines = [];
      const rawLines = String(text || "").replace(/\r\n/g, "\n").split("\n");
      for (let i = 0; i < rawLines.length; i++) {
        const line = rawLines[i];
        const trimmedLine = line.trim();
        if (trimmedLine === "{{customerNumberLine}}" && customerNumber === "") {
          continue;
        }
        if (trimmedLine === "{{signature}}" && signatureTrimmed === "") {
          continue;
        }
        const replaced = line.replace(/{{\s*([a-zA-Z]+)\s*}}/g, function (match, key) {
          if (Object.prototype.hasOwnProperty.call(replacements, key)) {
            return replacements[key];
          }
          return match;
        });
        renderedLines.push(replaced);
      }
      return renderedLines.join("\n").replace(/\n{3,}/g, "\n\n").trimEnd();
    };
    previewSubjectValue = fill(activeTemplate.subject);
    previewBodyValue = fill(activeTemplate.body);
  }

  if (!appState.previewEdited) {
    setValue(previewSubject, previewSubjectValue);
    setValue(previewBody, previewBodyValue);
  }
}

let previewFrame = 0;

// however fast i type, the preview is only rebuilt once per frame
function scheduleEmailPreview() {
  if (previewFrame === 0) {
    previewFrame = window.requestAnimationFrame(function () {
      previewFrame = 0;
      updateEmailPreview();
    });
  }
}

// catch up before anything reads the preview, like the copy buttons
function flushEmailPreview() {
  if (previewFrame !== 0) {
    window.cancelAnimationFrame(previewFrame);
    previewFrame = 0;
    updateEmailPreview();
  }
}

// grab just the last 7 characters of the vin so i can paste it into awp
function extractLast7Vin(rawVin) {
  const cleaned = rawVin.replace(/[^a-zA-Z0-9]/g, "").toUpperCase();
  if (cleaned.length <= 7) {
    return cleaned;
  }
  return cleaned.slice(cleaned.length - 7);
}

const VIN_TRANSLITERATION = {
  A: 1, B: 2, C: 3, D: 4, E: 5, F: 6, G: 7, H: 8,
  J: 1, K: 2, L: 3, M: 4, N: 5, P: 7, R: 9,
  S: 2, T: 3, U: 4, V: 5, W: 6, X: 7, Y: 8, Z: 9
};
const VIN_WEIGHTS = [8, 7, 6, 5, 4, 3, 2, 10, 0, 9, 8, 7, 6, 5, 4, 3, 2];
const VIN_LOOKALIKE_DIGITS = { B: "8", S: "5", Z: "2", G: "6", D: "0", T: "7", L: "1" };
const VIN_VDS_SWAPS = { B: "8", 8: "B", S: "5", 5: "S", G: "6", 6: "G", D: "0", 0: "D", Z: "2", 2: "Z", L: "1", 1: "L" };
const VIN_FIELD_STOP_REGEX = /\b(?:customer|vehicle|cust\.?|client|account|acct\.?|name|phone|tel|cell|mobile|email|advisor|repair\s+order|tag|plate|mileage|odometer|model|year|status|date|time|service|concern|notes|home|work|primary|fax|ref|invoice)\b|\bro\s*[:#]|\|/i;
const VIN_EXTENDED_PREFIXES = KNOWN_VIN_PREFIXES.concat(["SUX", "SYM", "SUM", "W8A", "W8S", "W8W", "W8X", "W8Y"]);
const VIN_PREFIX_FLEX_REGEX = new RegExp(
  "(?:^|[^A-Za-z0-9])((?:" +
    VIN_EXTENDED_PREFIXES.map(function (p) {
      return p.split("").join("[ \\t:\\-]*");
    }).join("|") +
  ")[A-Za-z0-9 \\t:\\-.\n]{12,42})",
  "gi"
);
// an explicit vin label, with stray spaces, colons, dots, and up to 2 line wraps before its value
const VIN_LABEL_REGEX = /\b(?:v[ \t.]*[i1l][ \t.]*n\.?|vehicle[ \t]+id(?:entification)?(?:[ \t]*(?:no\.?|num\.?|number|#))?|chassis(?:[ \t]*(?:no\.?|#))?)(?:[ \t]*(?:no\.?|num\.?|number|#))?(?:[ \t]*\(?last[ \t]*7(?:[ \t]*digits)?\)?)?(?:[ \t:;#=\-\u2013\u2014•]*\r?\n?){1,2}[ \t:;#=\-\u2013\u2014•]*(?:\|[ \t:;#=-]*)?/gi;
// awp screens label the short vin as "Last 7" or "AWP" instead of "VIN"
const LAST7_LABEL_REGEX = /\b(last[ \t]*(?:7|seven)(?:[ \t]*(?:digits|of|vin))*|awp(?:[ \t]*(?:#|no\.?|vin|last[ \t]*7))*)[ \t:;#=-]*\n?[ \t:;#=-]*(?:\|[ \t:;#=-]*)?([A-Za-z0-9]{7}|[A-Za-z0-9]{1,6}[ \t-]+[A-Za-z0-9]{1,6})(?![A-Za-z0-9])/gi;
const VIN_TOKEN_REGEX = /\b([A-Za-z0-9]{17})\b/g;

function replaceDigitLookalikes(text) {
  return text.replace(/[BSZGDTL]/g, function (ch) { return VIN_LOOKALIKE_DIGITS[ch]; });
}

function computeVinCheckDigit(vin17) {
  const v = String(vin17 || "").toUpperCase();
  if (!/^[A-HJ-NPR-Z0-9]{17}$/.test(v)) {
    return "";
  }
  let sum = 0;
  for (let i = 0; i < 17; i++) {
    const ch = v.charAt(i);
    let val;
    if (ch >= "0" && ch <= "9") {
      val = ch.charCodeAt(0) - 48;
    } else if (Object.prototype.hasOwnProperty.call(VIN_TRANSLITERATION, ch)) {
      val = VIN_TRANSLITERATION[ch];
    } else {
      return "";
    }
    sum += val * VIN_WEIGHTS[i];
  }
  const rem = sum % 11;
  return rem === 10 ? "X" : String(rem);
}

function isValidVinCheckDigit(vin17) {
  const v = String(vin17 || "").toUpperCase();
  if (v.length !== 17) {
    return false;
  }
  const expected = computeVinCheckDigit(v);
  return expected !== "" && expected === v.charAt(8);
}

function findLowercaseLIndices(rawAlnum) {
  const indices = [];
  let otherLowerCount = 0;
  for (let i = 0; i < rawAlnum.length; i++) {
    const ch = rawAlnum.charAt(i);
    if (ch === "l") {
      indices.push(i);
    } else if (ch >= "a" && ch <= "z") {
      otherLowerCount++;
    }
  }
  if (indices.length > 0 && otherLowerCount <= 1) {
    return indices;
  }
  return [];
}

// repair ocr lookalikes, but only when the iso 3779 check digit proves the result
function tryRepairVinByCheckDigit(fixed, lowerLIndices, allowVdsRepair) {
  const digitSerial = fixed.slice(0, 12) + replaceDigitLookalikes(fixed.slice(12));
  if (isValidVinCheckDigit(digitSerial)) {
    return digitSerial;
  }
  if (isValidVinCheckDigit(fixed)) {
    return fixed;
  }

  // a lowercase l in an uppercase vin is almost always a 1, so later repairs build on that reading first
  const bases = [];
  if (Array.isArray(lowerLIndices) && lowerLIndices.length > 0) {
    const chars = fixed.split("");
    for (let i = 0; i < lowerLIndices.length; i++) {
      const idx = lowerLIndices[i];
      if (idx >= 0 && idx < chars.length) {
        chars[idx] = "1";
      }
    }
    bases.push(chars.join(""));
  }
  bases.push(fixed);
  const unrepaired = bases[0];

  for (let b = 0; b < bases.length; b++) {
    // no real vin starts with BMW; it is a misread 3MW
    bases[b] = bases[b].replace(/^BMW/, "3MW");
    if (isValidVinCheckDigit(bases[b])) {
      return bases[b];
    }
  }

  // the last 5 characters are always digits. never alter index 11 (plant code), where B is legitimate.
  const fixCheckDigit = function (vin) {
    const digit = VIN_LOOKALIKE_DIGITS[vin.charAt(8)];
    return digit ? vin.slice(0, 8) + digit + vin.slice(9) : vin;
  };
  for (let b = 0; b < bases.length; b++) {
    const serialFixed = bases[b].slice(0, 12) + replaceDigitLookalikes(bases[b].slice(12));
    const candidates = [serialFixed, fixCheckDigit(serialFixed), fixCheckDigit(bases[b])];
    for (let c = 0; c < candidates.length; c++) {
      if (isValidVinCheckDigit(candidates[c])) {
        return candidates[c];
      }
    }
    bases[b] = candidates[1];
  }

  // last resort: one lookalike swap in positions 3..7, and only if a single swap fits the check digit
  if (allowVdsRepair) {
    const vdsCandidates = [];
    for (let pos = 3; pos <= 7; pos++) {
      const swap = VIN_VDS_SWAPS[bases[0].charAt(pos)];
      if (swap) {
        const cand = bases[0].slice(0, pos) + swap + bases[0].slice(pos + 1);
        if (isValidVinCheckDigit(cand)) {
          vdsCandidates.push(cand);
        }
      }
    }
    if (vdsCandidates.length === 1) {
      return vdsCandidates[0];
    }
  }
  return unrepaired;
}

function scoreVinCandidate(vin, isLabeled) {
  if (!vin) {
    return -1;
  }
  if (vin.length === 17) {
    let score = 100;
    if (isValidVinCheckDigit(vin)) {
      score += 100;
    }
    if (KNOWN_VIN_PREFIXES.indexOf(vin.slice(0, 3)) !== -1) {
      score += 60;
    }
    if (isLabeled) {
      score += 40;
    }
    if (/[A-HJ-NPR-TV-Y1-9]/.test(vin.charAt(9))) {
      score += 15;
    }
    if (/^[0-9]{5}$/.test(vin.slice(12, 17))) {
      score += 10;
    }
    return score;
  }

  if (isLabeled && vin.length >= 7 && vin.length < 17) {
    let score = 25;
    if (vin.length === 7 && /^[0-9]{5}$/.test(vin.slice(2))) {
      score += 10;
    }
    return score;
  }
  return -1;
}

// clean up a vin candidate and fix common ocr lookalikes (O/Q -> 0, I -> 1, SUX -> 5UX, W8A -> WBA)
function normalizeVinCandidate(rawToken, allowShort, options) {
  if (!rawToken) {
    return "";
  }

  const rawAlnum = String(rawToken).replace(/[^a-zA-Z0-9]/g, "");
  if (rawAlnum.length === 0) {
    return "";
  }

  const compact = rawAlnum.toUpperCase();
  const rawDigitMatches = compact.match(/[0-9]/g);
  const rawDigitCount = rawDigitMatches ? rawDigitMatches.length : 0;
  const isKnownPrefixLike = KNOWN_VIN_PREFIXES.indexOf(compact.slice(0, 3)) !== -1
    || /^S(?:UX|YM|UM)/.test(compact)
    || /^W8[ABSWXY]/.test(compact);

  // iso 3779 vins never use I, O, or Q, so map those ocr mistakes back to digits when digits or known prefixes exist
  let fixed = compact;
  if (rawDigitCount >= 1 || isKnownPrefixLike) {
    fixed = compact.replace(/[OQ]/g, "0").replace(/I/g, "1");
  }

  // fix common bmw/mini/rr prefix ocr confusions at positions 0..2
  if (fixed.length === 17) {
    if (/^S(?:UX|YM|UM)/.test(fixed)) {
      fixed = "5" + fixed.slice(1);
    } else if (/^W8[ABSWXY]/.test(fixed)) {
      fixed = "WB" + fixed.slice(2);
    }
  }

  const fixedDigitMatches = fixed.match(/[0-9]/g);
  const fixedDigitCount = fixedDigitMatches ? fixedDigitMatches.length : 0;

  if (fixed.length === 17) {
    if (/^[A-HJ-NPR-Z0-9]{17}$/.test(fixed) && rawDigitCount >= 1 && fixedDigitCount >= 3 && !/^\d{17}$/.test(fixed)) {
      const allowVdsRepair = Boolean(options && options.fromOcr)
        && (Boolean(options.isLabeled) || KNOWN_VIN_PREFIXES.indexOf(fixed.slice(0, 3)) !== -1);
      return tryRepairVinByCheckDigit(fixed, findLowercaseLIndices(rawAlnum), allowVdsRepair);
    }
    return "";
  }

  if (allowShort && fixed.length >= 7 && fixed.length < 17) {
    // an awp last 7 always ends in 5 digits
    if (fixed.length === 7 && fixedDigitCount >= 3 && /^[0-9]{5}$/.test(replaceDigitLookalikes(fixed.slice(2)))) {
      fixed = fixed.slice(0, 2) + replaceDigitLookalikes(fixed.slice(2));
    }
    if (/^[A-HJ-NPR-Z0-9]{7,16}$/.test(fixed) && rawDigitCount >= 2 && fixedDigitCount >= 3) {
      return fixed;
    }
  }

  return "";
}

function sliceSpanForExactAlnumCount(spanText, count) {
  let seen = 0;
  for (let i = 0; i < spanText.length; i++) {
    if (/[A-Za-z0-9]/.test(spanText.charAt(i))) {
      seen++;
      if (seen === count) {
        return spanText.slice(0, i + 1);
      }
    }
  }
  return spanText;
}

function truncateAtVinStopToken(slice) {
  const stopMatch = slice.match(VIN_FIELD_STOP_REGEX);
  if (stopMatch && typeof stopMatch.index === "number") {
    return slice.slice(0, stopMatch.index);
  }
  return slice;
}

function extractRawChunks(text) {
  const chunks = [];
  const regex = /[A-Za-z0-9]+/g;
  let match = regex.exec(text);
  while (match !== null) {
    chunks.push({
      text: match[0],
      start: match.index,
      end: match.index + match[0].length
    });
    match = regex.exec(text);
  }
  return chunks;
}

// extract a bmw, mini, rolls-royce, or general 17-char (or labeled 7-char) vin from messy ocr/pasted text
function extractAndCleanVin(rawText) {
  const result = {
    vin: "",
    score: -1,
    winningToken: "",
    matchedTokens: []
  };
  if (!rawText || rawText.trim() === "") {
    return result;
  }

  const text = String(rawText);
  const seenSpans = {};
  let best = null;

  function addCandidate(rawSpan, cleanedVin, isLabeled, isMessyUnlabeled) {
    if (!cleanedVin) {
      return;
    }
    const hasKnownPrefix = KNOWN_VIN_PREFIXES.indexOf(cleanedVin.slice(0, 3)) !== -1;
    if (isMessyUnlabeled && !isValidVinCheckDigit(cleanedVin) && !hasKnownPrefix) {
      return;
    }
    if (!isLabeled && cleanedVin.length === 17 && !hasKnownPrefix) {
      const rawSpanText = String(rawSpan || "");
      const serialDigits = cleanedVin.slice(12, 17).match(/[0-9]/g) || [];
      if (
        VIN_FIELD_STOP_REGEX.test(rawSpanText) ||
        PHONE_EXTRACT_REGEX.test(rawSpanText) ||
        !/[A-HJ-NPR-TV-Y1-9]/.test(cleanedVin.charAt(9)) ||
        serialDigits.length < 4
      ) {
        return;
      }
    }
    const score = scoreVinCandidate(cleanedVin, isLabeled);
    if (score < 0) {
      return;
    }
    const trimmedSpan = String(rawSpan || "").trim();
    if (trimmedSpan && !Object.prototype.hasOwnProperty.call(seenSpans, trimmedSpan)) {
      seenSpans[trimmedSpan] = true;
      result.matchedTokens.push(trimmedSpan);
    }
    if (best === null || score > best.score) {
      best = {
        vin: cleanedVin,
        score: score,
        rawSpan: trimmedSpan,
        isLabeled: isLabeled,
        hasKnownPrefix: hasKnownPrefix,
        isValid: isValidVinCheckDigit(cleanedVin)
      };
    }
  }

  function finish() {
    if (best !== null) {
      result.vin = best.vin;
      result.score = best.score;
      result.winningToken = best.rawSpan;
    }
    return result;
  }

  // Pass 1: explicitly labeled VIN
  VIN_LABEL_REGEX.lastIndex = 0;
  let labeledMatch = VIN_LABEL_REGEX.exec(text);
  while (labeledMatch !== null) {
    const startIdx = labeledMatch.index + labeledMatch[0].length;
    const rawWindow = text.slice(startIdx, startIdx + 70);
    const boundedWindow = truncateAtVinStopToken(rawWindow);
    const chunks = extractRawChunks(boundedWindow);
    let found17ForLabel = false;
    // "Vincent 48291" is a name, not a vin label glued to its value
    const isInsideWord = /[A-Za-z]$/.test(labeledMatch[0]) && /^[A-Za-z]/.test(rawWindow);

    for (let s = 0; s < chunks.length && s <= 2; s++) {
      let compact = "";
      let newlineCount = 0;
      for (let e = s; e < chunks.length; e++) {
        if (e > s) {
          const between = boundedWindow.slice(chunks[e - 1].end, chunks[e].start);
          if (/[^ \t:\-.\r\n]/.test(between)) {
            break;
          }
          newlineCount += (between.match(/\n/g) || []).length;
          if (newlineCount > 2) {
            break;
          }
        }
        compact += chunks[e].text;
        if (compact.length >= 17) {
          const spanText = boundedWindow.slice(chunks[s].start, chunks[e].end);
          const trimmedTo17 = sliceSpanForExactAlnumCount(spanText, 17);
          const clean17 = normalizeVinCandidate(trimmedTo17, false, { fromOcr: true, isLabeled: true });
          if (clean17 !== "") {
            addCandidate(trimmedTo17, clean17, true, false);
            found17ForLabel = true;
          }
          break;
        }
      }
      if (found17ForLabel) {
        break;
      }
    }

    if (!found17ForLabel && !isInsideWord && chunks.length > 0) {
      let shortSpan = chunks[0].text;
      if (chunks[0].text.length < 7 && chunks.length > 1) {
        const between01 = boundedWindow.slice(chunks[0].end, chunks[1].start);
        if (!/[^ \t:\-.]/.test(between01) && (chunks[0].text + chunks[1].text).length <= 16) {
          shortSpan = boundedWindow.slice(chunks[0].start, chunks[1].end);
        }
      }
      const cleanShort = normalizeVinCandidate(shortSpan, true);
      if (cleanShort !== "") {
        addCandidate(shortSpan, cleanShort, true, false);
      }
    }

    labeledMatch = VIN_LABEL_REGEX.exec(text);
  }

  // nothing later can outrank a labeled bmw/mini/rr vin that passes its check digit
  if (best !== null && best.isValid && best.isLabeled && best.hasKnownPrefix) {
    return finish();
  }

  LAST7_LABEL_REGEX.lastIndex = 0;
  let last7Match = LAST7_LABEL_REGEX.exec(text);
  while (last7Match !== null) {
    const last7 = normalizeVinCandidate(last7Match[2], true);
    const isAllDigits = /^[0-9]+$/.test(last7);
    if (/^[A-Z0-9]{2}[0-9]{5}$/.test(last7) && (!isAllDigits || /last/i.test(last7Match[1]))) {
      addCandidate(last7Match[2], last7, true, false);
    }
    last7Match = LAST7_LABEL_REGEX.exec(text);
  }

  // Pass 2: resilient scan anchored on known BMW/MINI/RR prefixes (handles spaces, colons, or line breaks)
  VIN_PREFIX_FLEX_REGEX.lastIndex = 0;
  let prefixMatch = VIN_PREFIX_FLEX_REGEX.exec(text);
  while (prefixMatch !== null) {
    const rawSpan = truncateAtVinStopToken(prefixMatch[1]);
    const compactSpan = rawSpan.replace(/[^A-Za-z0-9]/g, "");
    if (compactSpan.length >= 17) {
      const trimmedSpan = sliceSpanForExactAlnumCount(rawSpan, 17);
      const newlineCount = (trimmedSpan.match(/\n/g) || []).length;
      if (newlineCount <= 2) {
        const cleanedPrefixVin = normalizeVinCandidate(trimmedSpan, false, { fromOcr: true });
        if (cleanedPrefixVin !== "" && KNOWN_VIN_PREFIXES.indexOf(cleanedPrefixVin.slice(0, 3)) !== -1) {
          addCandidate(trimmedSpan, cleanedPrefixVin, false, false);
        }
      }
    }
    prefixMatch = VIN_PREFIX_FLEX_REGEX.exec(text);
  }

  // the unlabeled scans below never beat a valid bmw/mini/rr vin
  if (best !== null && best.isValid && best.hasKnownPrefix) {
    return finish();
  }

  // Pass 3: contiguous standalone 17-character alphanumeric tokens
  VIN_TOKEN_REGEX.lastIndex = 0;
  let tokenMatch = VIN_TOKEN_REGEX.exec(text);
  while (tokenMatch !== null) {
    const rawToken = tokenMatch[1];
    const cleaned = normalizeVinCandidate(rawToken, false, { fromOcr: true });
    if (cleaned !== "") {
      addCandidate(rawToken, cleaned, false, false);
    }
    tokenMatch = VIN_TOKEN_REGEX.exec(text);
  }

  // Pass 4: unlabeled messy/spaced/colon-broken generic 17-char VINs (must pass check digit or known WMI)
  // one walk over the whole text covers every line and every pair of neighboring lines
  const chunks = extractRawChunks(text);
  for (let e = 0; e < chunks.length; e++) {
    const chunk = chunks[e];
    chunk.isStop = chunk.text.length > 17 || VIN_FIELD_STOP_REGEX.test(chunk.text) || /^(?=.*[a-z])[A-Za-z]{4,}$/.test(chunk.text);
    if (e > 0) {
      const between = text.slice(chunks[e - 1].end, chunk.start);
      chunk.joinsPrevious = between.length <= 5 && /^[ \t:\-.\n]+$/.test(between);
      chunk.newlinesBefore = between.split("\n").length - 1;
    }
  }
  for (let s = 0; s < chunks.length; s++) {
    let length = 0;
    let newlines = 0;
    for (let e = s; e < chunks.length && e < s + 6; e++) {
      if (chunks[e].isStop) {
        break;
      }
      if (e > s) {
        newlines += chunks[e].newlinesBefore;
        if (!chunks[e].joinsPrevious || newlines > 1) {
          break;
        }
      }
      length += chunks[e].text.length;
      if (length === 17) {
        const spanText = text.slice(chunks[s].start, chunks[e].end);
        const cleaned = normalizeVinCandidate(spanText, false, { fromOcr: true });
        if (cleaned !== "") {
          addCandidate(spanText, cleaned, false, true);
        }
      }
      if (length >= 17) {
        break;
      }
    }
  }
  return finish();
}

// normalize a variable-length customer # token (2-7 digits, preserves internal dashes, strips #, brackets, spaces, stray colons)
function cleanCustomerNumberToken(rawToken, allowOcrDigitFixes) {
  if (!rawToken) {
    return "";
  }

  let cleaned = String(rawToken)
    .replace(/[#\s()[\],.:]+/g, "")
    .replace(/[\u2010-\u2015\u2212]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-+|-+$/g, "");

  if (allowOcrDigitFixes) {
    const rawDigits = cleaned.match(/[0-9]/g);
    if (rawDigits && rawDigits.length >= 2 && /^[0-9OoQqIil|\-]+$/.test(cleaned)) {
      cleaned = cleaned.replace(/[OoQq]/g, "0").replace(/[Iil|]/g, "1");
    }
  }

  if (!/^[0-9]+(?:-[0-9]+)*$/.test(cleaned)) {
    return "";
  }

  const digitsOnly = cleaned.replace(/\D/g, "");
  if (digitsOnly.length < 2 || digitsOnly.length > 7) {
    return "";
  }

  return cleaned;
}

// verify a candidate customer # isn't a standalone 4-digit car model year unless explicitly wrapped or labeled
function isAcceptableCustomerNumber(rawWithWrapper, explicitContext) {
  const hasMarker = /[#(\[\]]/.test(String(rawWithWrapper));
  const cleaned = cleanCustomerNumberToken(rawWithWrapper, Boolean(explicitContext || hasMarker));
  if (cleaned === "") {
    return false;
  }

  if (!explicitContext && !hasMarker && /^\d{4}$/.test(cleaned)) {
    const yearNum = parseInt(cleaned, 10);
    if (yearNum >= 1990 && yearNum <= 2035) {
      return false;
    }
  }

  return true;
}

// reject vehicle labels, street addresses, and crm column headers mistaken for a customer name
function isNonCustomerNameText(text, options) {
  const value = String(text || "").trim();
  if (NON_NAME_WORD_REGEX.test(value)) {
    return true;
  }
  if (options && options.isLabeled) {
    return false;
  }
  return FIELD_LABEL_WORD_REGEX.test(value)
    || VEHICLE_PHRASE_REGEX.test(value)
    || AMBIGUOUS_SINGLE_WORD_REGEX.test(value)
    || TRAILING_STREET_WORD_REGEX.test(value);
}

// spot street, unit, and postal code lines so a house number is never read as a customer #
function isAddressText(text) {
  const value = String(text || "");
  return CITY_PROVINCE_REGEX.test(value)
    || UNIT_OR_POSTAL_REGEX.test(value)
    || NUMBERED_STREET_REGEX.test(value)
    || (FULL_STREET_WORD_REGEX.test(value) && /\d/.test(value));
}

// capitalize each part of hyphenated and apostrophe names (MARY-ANNE -> Mary-Anne, O'CONNOR -> O'Connor)
function titleCaseNameWord(word) {
  return word.toLowerCase().replace(/(^|[-'.])([a-z])(?=([a-z]?))/g, function (match, lead, letter, next) {
    return lead === "'" && next === "" ? match : lead + letter.toUpperCase();
  });
}

// clean up all-caps names from tekion (e.g. SMITH, JOHN M -> John M Smith)
function normalizeCustomerName(rawName) {
  let cleaned = rawName.replace(/[\u2018\u2019`]/g, "'").replace(/\s+/g, " ").trim();
  // remove trailing punctuation and brackets left after stripping customer #
  cleaned = cleaned.replace(/[\s\-–—,#(\[\]:]+$/g, "").replace(/^[\s\-–—,#)\]\]:]+/g, "").trim();
  if (cleaned === "") {
    return "";
  }

  // handle "LAST, FIRST MIDDLE" format
  const commaParts = cleaned.split(",");
  if (commaParts.length >= 2) {
    const lastPart = commaParts[0].trim();
    const firstPart = commaParts.slice(1).join(" ").trim();
    if (firstPart !== "" && lastPart !== "") {
      cleaned = firstPart + " " + lastPart;
    }
  }

  // convert pure uppercase or pure lowercase names to title case
  const isAllUpper = cleaned === cleaned.toUpperCase();
  const isAllLower = cleaned === cleaned.toLowerCase();
  if (isAllUpper || isAllLower) {
    const words = cleaned.split(" ");
    const titled = [];
    for (let i = 0; i < words.length; i++) {
      const word = words[i];
      if (word.length > 0) {
        titled.push(titleCaseNameWord(word));
      }
    }
    return titled.join(" ");
  }

  return cleaned;
}

// a customer # with a marker, like "(4829)", "[48-2910]", or "#482 910", and one that is only digits
const MARKED_NUMBER_SOURCE = "(?:\\([^()]+\\)|\\[[^\\[\\]]+\\]|#[ \\t]*[0-9OoQqIil|]+(?:[ \\t:\\-\\u2010-\\u2015\\u2212]+[0-9OoQqIil|]+)*)";
const PLAIN_NUMBER_SOURCE = "\\d+(?:[ \\t:\\-\\u2010-\\u2015\\u2212]+\\d+|\\-\\d+)*";
const ANY_NUMBER_SOURCE = "(?:" + MARKED_NUMBER_SOURCE + "|" + PLAIN_NUMBER_SOURCE + ")";
const TRAILING_NUMBER_REGEX = new RegExp("^(.*?[A-Za-z]\\.?)(?:[,\\s:\\-\\u2013\\u2014]*(" + MARKED_NUMBER_SOURCE + ")|[,\\s:\\-\\u2013\\u2014]+(" + PLAIN_NUMBER_SOURCE + "))$");
const LEADING_NUMBER_REGEX = new RegExp("^(" + ANY_NUMBER_SOURCE + ")[,\\s:\\-\\u2013\\u2014]+([A-Za-z][A-Za-z\\s.,'-]+)$");
const INLINE_NUMBER_REGEX = new RegExp("^([A-Za-z][A-Za-z\\s.,'-]{1,40}?)(?:[,\\s:\\-\\u2013\\u2014]+|(?=[#(\\[]))(" + ANY_NUMBER_SOURCE + ")(?=$|[\\s|;,:])");

// separate a variable-length customer number (with optional dashes, brackets, colons, spaces, or #) attached to the customer's name
function splitNameAndCustomerNumber(rawInput, options) {
  const result = {
    name: "",
    customerNumber: ""
  };
  if (!rawInput || rawInput.trim() === "") {
    return result;
  }

  const text = rawInput.replace(/\s+/g, " ").trim();

  const splitInto = function (candidateName, rawNum) {
    if (!/[A-Za-z]{2}/.test(candidateName) || /\d/.test(candidateName)) {
      return false;
    }
    if (isNonCustomerNameText(candidateName, options) || !isAcceptableCustomerNumber(rawNum, false)) {
      return false;
    }
    result.name = normalizeCustomerName(candidateName);
    result.customerNumber = cleanCustomerNumberToken(rawNum, /[#(\[\]]/.test(rawNum));
    return true;
  };

  // case 1: trailing customer # (e.g. "John Smith (4829)", "Jane Doe : : [48-2910]", "SMITH, JOHN - 12345678").
  // a bare number must be separated from the name, so a short vin like "DF12345" stays whole.
  const trailingMatch = text.match(TRAILING_NUMBER_REGEX);
  if (trailingMatch && splitInto(trailingMatch[1], trailingMatch[2] || trailingMatch[3])) {
    return result;
  }

  // case 2: leading customer # (e.g. "#9821 Alex Brown", "(48291O) John Smith", "[48-2910] : - Jane Doe")
  const leadingMatch = text.match(LEADING_NUMBER_REGEX);
  if (leadingMatch && splitInto(leadingMatch[2], leadingMatch[1])) {
    return result;
  }

  // case 3: inline "Name [482910] | Active" with extra ocr columns/labels afterward; never match unclosed brackets
  const inlineMatch = text.match(INLINE_NUMBER_REGEX);
  if (inlineMatch && splitInto(inlineMatch[1], inlineMatch[2])) {
    return result;
  }

  // a digit inside the name means ocr misread it, so leave it for a cleaner pass
  if (/[A-Za-z]{2}/.test(text) && !/\d/.test(text)) {
    result.name = normalizeCustomerName(text);
  }
  return result;
}

// format raw, dashed, dotted, or bracketed phone numbers into XXX-XXX-XXXX
function formatPhoneNumber(rawPhone) {
  if (!rawPhone) {
    return "";
  }
  let digits = rawPhone.replace(/\D/g, "");
  if (digits.length === 11 && digits.charAt(0) === "1") {
    digits = digits.slice(1);
  }
  if (digits.length === 10 && digits.charAt(0) >= "2") {
    return digits.slice(0, 3) + "-" + digits.slice(3, 6) + "-" + digits.slice(6);
  }
  return "";
}

// north american area codes and exchanges both start with 2-9
function formatValidPhone(digitsText) {
  const formatted = formatPhoneNumber(digitsText);
  return /^[2-9]\d{2}-[2-9]/.test(formatted) ? formatted : "";
}

// read the phone right after a label, tolerating ocr lookalikes and stray spaces inside digit groups
function readLabeledPhone(text, start, pipeIsDigit) {
  let digits = "";
  let realDigitCount = 0;
  let firstIdx = -1;
  for (let i = start; i < text.length && i < start + 44; i++) {
    const ch = text.charAt(i);
    let digit = "";
    if (ch >= "0" && ch <= "9") {
      digit = ch;
      realDigitCount++;
    } else if (Object.prototype.hasOwnProperty.call(PHONE_OCR_DIGITS, ch)) {
      digit = PHONE_OCR_DIGITS[ch];
    } else if (ch === "|" && pipeIsDigit && digits.length > 0 && digits.length < 9) {
      digit = "1";
    } else if (ch === "\n" ? !/^1?(?:\d{3}|\d{6})$/.test(digits) : !/[ \t.:+()[\]\/-]/.test(ch)) {
      return null;
    }
    if (digit === "") {
      continue;
    }
    if (firstIdx === -1) {
      firstIdx = i;
    }
    digits += digit;
    if (digits.length === (digits.charAt(0) === "1" ? 11 : 10)) {
      const formatted = formatValidPhone(digits);
      if (formatted === "" || realDigitCount < 7 || /\d/.test(text.charAt(i + 1))) {
        return null;
      }
      return { formatted: formatted, rawToken: text.slice(firstIdx, i + 1) };
    }
  }
  return null;
}

// find the customer's phone. a labeled phone always beats loose numbers such as the dealership's own line.
function extractPhoneFromText(rawText, vinTokens) {
  const text = String(rawText || "");
  const candidates = [];
  const addCandidate = function (phone, index, isLabeled) {
    const lineStart = text.lastIndexOf("\n", index - 1) + 1;
    const lineEnd = text.indexOf("\n", index);
    const line = text.slice(lineStart, lineEnd === -1 ? text.length : lineEnd);
    let score = isLabeled ? 100 : 40;
    if (DEALERSHIP_LINE_REGEX.test(line)) {
      score -= 30;
    }
    candidates.push({ formatted: phone.formatted, rawToken: phone.rawToken, isLabeled: isLabeled, score: score });
  };

  PHONE_LABEL_REGEX.lastIndex = 0;
  let labelMatch = PHONE_LABEL_REGEX.exec(text);
  while (labelMatch !== null) {
    const start = labelMatch.index + labelMatch[0].length;
    let phone = readLabeledPhone(text, start, false) || readLabeledPhone(text, start, true);
    if (!phone && !/^(?:home|work|primary|contact)$/i.test(labelMatch[1])) {
      const strictMatch = text.slice(start).split(/[|\n]/)[0].match(PHONE_EXTRACT_REGEX);
      const formatted = strictMatch ? formatValidPhone(strictMatch[1]) : "";
      if (formatted !== "") {
        phone = { formatted: formatted, rawToken: strictMatch[1] };
      }
    }
    if (phone) {
      addCandidate(phone, labelMatch.index, true);
    }
    labelMatch = PHONE_LABEL_REGEX.exec(text);
  }

  // blank out vins and reference numbers (same length, so positions still line up) before trusting unlabeled digits
  const blank = function (match) { return match.replace(/[^\n]/g, " "); };
  let loose = text.replace(/\b[A-HJ-NPR-Z0-9]{17}\b/gi, blank).replace(NON_PHONE_ID_REGEX, blank);
  (vinTokens || []).forEach(function (token) {
    loose = loose.split(token).join(blank(token));
  });
  PHONE_EXTRACT_ALL_REGEX.lastIndex = 0;
  let looseMatch = PHONE_EXTRACT_ALL_REGEX.exec(loose);
  while (looseMatch !== null) {
    const formatted = formatValidPhone(looseMatch[1]);
    const isTimestamp = /^20[0-3]\d(?:0[1-9]|1[0-2])(?:0[1-9]|[12]\d|3[01])\d{2}$/.test(looseMatch[1]);
    if (formatted !== "" && !isTimestamp) {
      addCandidate({ formatted: formatted, rawToken: looseMatch[1] }, looseMatch.index + looseMatch[0].length - 1, false);
    }
    looseMatch = PHONE_EXTRACT_ALL_REGEX.exec(loose);
  }

  if (candidates.length === 0) {
    return null;
  }
  const best = candidates.reduce(function (top, candidate) {
    return candidate.score > top.score ? candidate : top;
  });
  return {
    formatted: best.formatted,
    rawToken: best.rawToken,
    isLabeled: best.isLabeled,
    allTokens: candidates.map(function (candidate) { return candidate.rawToken; })
  };
}

// strip leading 2-letter avatar circle initials like "(CF) Coni Farrell" or "SR Saied Rakhshandeh"
function stripLeadingAvatarInitials(text) {
  if (!text) {
    return "";
  }
  return String(text).replace(/^[([{\s]*[A-Z]{2}[)\]}\s]+(?=[A-Z][a-z].*\s+[A-Z][a-z])/, "").trim();
}

// clean ocr icon artifacts from an unlabeled tekion name candidate and validate a full name
function extractCleanPersonNameCandidate(rawSegment) {
  if (!rawSegment || /[A-Za-z0-9]@[A-Za-z0-9]/.test(rawSegment) || /\b(?:19|20)\d{2}\b/.test(rawSegment) || /[A-Za-z]\d+[A-Za-z]/.test(rawSegment) || isAddressText(rawSegment) || isNonCustomerNameText(rawSegment)) {
    return "";
  }

  const lastFirst = String(rawSegment).match(/^[^A-Za-z]*([A-Za-z][A-Za-z' -]+),\s*([A-Za-z][A-Za-z' .-]+)$/);
  const ordered = lastFirst ? lastFirst[2] + " " + lastFirst[1] : String(rawSegment);
  const tokens = ordered.trim().split(/\s+/);
  while (tokens.length > 2 && !/^(?:[A-Za-z][a-z][A-Za-z'.-]+|[A-Z][a-z])$/.test(tokens[0])) {
    tokens.shift();
  }
  while (tokens.length > 2) {
    const lastTok = tokens[tokens.length - 1];
    if (/[^A-Za-z'.-]/.test(lastTok) || /^[A-Za-z]$/.test(lastTok) || /^[A-Z]{2}$/.test(lastTok)) {
      tokens.pop();
    } else {
      break;
    }
  }

  const cleanedTokens = [];
  for (let i = 0; i < tokens.length; i++) {
    const t = tokens[i].replace(/^[^A-Za-z]+/, "").replace(/[^A-Za-z'.-]+$/, "");
    if (t !== "") {
      cleanedTokens.push(t);
    }
  }

  const cand = cleanedTokens.join(" ").trim();
  if (cand === "" || /\d|@|\//.test(cand) || isNonCustomerNameText(cand)) {
    return "";
  }

  const words = cand.split(/\s+/);
  if (words.length < 2 || words.length > 6) {
    return "";
  }

  let longWordCount = 0;
  let capCount = 0;
  const fixedWords = [];
  for (let i = 0; i < words.length; i++) {
    const w = words[i];
    if (/^[a-z]$/.test(w)) {
      return "";
    }
    if (/^(?:de|van|von|la|le|da|del)$/i.test(w)) {
      fixedWords.push(w.toLowerCase());
    } else if (/^[A-Za-z][A-Za-z'.-]{1,}$/.test(w)) {
      longWordCount++;
      if (/^[A-Z]/.test(w)) {
        capCount++;
        fixedWords.push(w);
      } else {
        fixedWords.push(w.charAt(0).toUpperCase() + w.slice(1));
      }
    } else if (/^[A-Z]\.?$/.test(w)) {
      fixedWords.push(w);
    } else {
      return "";
    }
  }

  if (longWordCount < 2 || capCount < 1) {
    return "";
  }

  return normalizeCustomerName(fixedWords.join(" "));
}

// strip non-customer tokens (emails, vins, phones, RO#, Tag#, stock codes, mileage, dates) before matching name or customer #
function scrubNonCustomerText(rawText, matchedTokens, winningVinRegex) {
  let scrubbed = String(rawText || "")
    .replace(/\S+@\S+\.\S+/g, " ")
    .replace(/\b[A-HJ-NPR-Z0-9]{17}\b/gi, " ")
    .replace(PHONE_SCRUB_REGEX, "$1 ")
    .replace(/\bRO(?:[ \t:;#=\-\u2013\u2014]|\r?\n(?=[\s:;#=\-\u2013\u2014]*\d))*[ \t:;#=\-\u2013\u2014]*(?:\|[ \t]*)?\d[\d\-]*/gi, " ")
    .replace(/\bRepair\s+Order(?:[ \t:;#=\-\u2013\u2014]|\r?\n(?=[\s:;#=\-\u2013\u2014]*\d))*[ \t:;#=\-\u2013\u2014]*(?:\|[ \t]*)?\d[\d\-]*/gi, " ")
    .replace(/\bTag(?:[ \t:;#=\-\u2013\u2014]|\r?\n(?=[\s:;#=\-\u2013\u2014]*\d))*[ \t:;#=\-\u2013\u2014]*(?:\|[ \t]*)?\d[\d\-]*/gi, " ")
    .replace(/\bStock(?:\s*(?:no\.?|num\.?|number|#))?[ \t:;#=\-\u2013\u2014|]+[A-Za-z0-9\-]*\d[A-Za-z0-9\-]*/gi, " ")
    .replace(/\b(?=[A-Z0-9]?[A-Z])[A-HJ-NPR-Z0-9]{2}\d{5}\b/gi, " ")
    .replace(/\b[A-Z]{1,4}[-\u2013\u2014]\d{3,8}\b/g, " ")
    .replace(/\b\d{1,3}(?:,\d{3})+\s*(?:km|mi|miles)?\b/gi, " ")
    .replace(/\b\d+\s*(?:km|mi|miles)\b/gi, " ")
    .replace(/\b(?:Mon|Tue|Wed|Thu|Fri|Sat|Sun)\b[^\r\n|]*/gi, " ")
    .replace(/\b\d{1,2}:\d{2}\s*(?:AM|PM)?\b/gi, " ");

  (matchedTokens || []).forEach(function (token) {
    if (token) {
      scrubbed = scrubbed.split(token).join(" ");
    }
  });
  return winningVinRegex ? scrubbed.replace(winningVinRegex, " ") : scrubbed;
}

// match the winning vin however it is spaced or punctuated elsewhere in the text
function buildSpacedVinRegex(token) {
  const compact = String(token || "").replace(/[^A-Za-z0-9]/g, "");
  if (compact.length < 7 || compact.length > 24) {
    return null;
  }
  return new RegExp(compact.split("").join("[\\s:\\-.\u2013\u2014]*"), "gi");
}

function advisorNameKey(name) {
  return normalizeCustomerName(String(name || "")).toLowerCase().replace(/[^a-z]+/g, " ").trim();
}

const ADVISOR_LABEL_REGEX = /\b(?:service[ \t]+)?(?:advisor|adviser|technician)(?:[ \t]+name)?(?:[ \t]*[:#=-][ \t]*(?:\|[ \t]*)?\n?|[ \t]*\|[ \t]*|[ \t]*\n|[ \t]+)(?:(?!\b(?:customer|cust|client|name|phone|mobile|cell|tel|email|vin|vehicle|ro|tag|status|id)\b)[^|\n])*/gi;

let advisorMatcherCache = { signature: null, keys: [], regexes: [] };

// the advisor list rarely changes, so its name keys and regexes are only built when it does
function getAdvisorMatchers(advisorNames) {
  const names = advisorNames || [];
  const signature = names.join("\n");
  if (advisorMatcherCache.signature === signature) {
    return advisorMatcherCache;
  }
  const regexes = [];
  names.forEach(function (name) {
    const words = String(name || "").trim().split(/\s+/).map(escapeRegExp);
    if (words.length < 2) {
      return;
    }
    const lastFirst = words[words.length - 1] + "[ \\t]*,[ \\t]*" + words.slice(0, -1).join("[ \\t]+");
    regexes.push(new RegExp("(^|[^\\w'-])(?:" + words.join("[ \\t]+") + "|" + lastFirst + ")(?![\\w'-]|[ \\t]+(?:jr|sr|ii|iii)\\b)(?:[ \\t]*[#(\\[]?[ \\t]*\\d{2,7}(?![\\d.-])[)\\]]?)?", "gi"));
  });
  advisorMatcherCache = { signature: signature, keys: names.map(advisorNameKey), regexes: regexes };
  return advisorMatcherCache;
}

// take service advisors out of the text so they are never read as the customer
function scrubAdvisorText(text, advisorRegexes) {
  let scrubbed = String(text || "").replace(ADVISOR_LABEL_REGEX, function (match) {
    return match.indexOf("\n") === -1 ? " | " : " | \n";
  });
  advisorRegexes.forEach(function (regex) {
    scrubbed = scrubbed.replace(regex, "$1 | ");
  });
  return scrubbed;
}

// find the best unlabeled 2-4 word person name in scrubbed text, preferring lines adjacent to a phone number
function findBestUnlabeledPersonName(rawBlock, scrubbedBlock, phoneInfo, isAdvisor) {
  const rawLines = String(rawBlock || "").split(/\r?\n/);
  const phoneLineIndices = [];
  if (phoneInfo && phoneInfo.rawToken) {
    const hasCustomerPhone = rawLines.some(function (line) { return line.indexOf(phoneInfo.rawToken) !== -1; });
    for (let r = 0; r < rawLines.length; r++) {
      if (hasCustomerPhone ? rawLines[r].indexOf(phoneInfo.rawToken) !== -1 : PHONE_EXTRACT_REGEX.test(rawLines[r])) {
        phoneLineIndices.push(r);
      }
    }
  }

  let firstCandidate = "";
  let phoneAdjacentCandidate = "";
  const scrubbedLines = String(scrubbedBlock || "").split(/\r?\n/);
  for (let i = 0; i < scrubbedLines.length; i++) {
    const segments = scrubbedLines[i].split(/[|\t•]+/);
    for (let s = 0; s < segments.length; s++) {
      const candName = extractCleanPersonNameCandidate(segments[s]);
      if (candName === "" || (isAdvisor && isAdvisor(candName))) {
        continue;
      }
      if (firstCandidate === "") {
        firstCandidate = candName;
      }
      for (let p = 0; p < phoneLineIndices.length; p++) {
        if (Math.abs(i - phoneLineIndices[p]) <= 2) {
          phoneAdjacentCandidate = candName;
          break;
        }
      }
      if (phoneAdjacentCandidate !== "") {
        break;
      }
    }
    if (phoneAdjacentCandidate !== "") {
      break;
    }
  }

  if (phoneAdjacentCandidate !== "") {
    return phoneAdjacentCandidate;
  }
  return firstCandidate;
}

// find a loose customer # on the customer's own line, or up to 2 lines away
function findBestUnlabeledCustomerNumber(rawText, customerName) {
  const lines = String(rawText || "").split(/\r?\n/);
  const nameWords = String(customerName || "").toLowerCase().split(/\s+/).filter(Boolean);
  const candidates = [];
  const excludedContext = /\b(?:vin|phone|mobile|tel|cell|fax|ext|extension|odometer|mileage|model|year|ro|repair order|order|ref|reference|invoice|po|job|tag|plate|appointment|date|time|stock|total|amount|balance|qty|hours)\b|\$/i;
  const numberRegex = /(?:^|[^\dA-Za-z])([#(\[]?\s*\d+(?:[-\u2013\u2014]\d+)*\s*[)\]]?)(?=$|[^\dA-Za-z])/g;

  // each line is a neighbor of up to 4 others, so remember the answer
  const nameChecks = new Array(lines.length);
  const hasName = function (index) {
    if (nameChecks[index] === undefined) {
      const lower = lines[index].toLowerCase();
      nameChecks[index] = nameWords.length === 0
        ? extractCleanPersonNameCandidate(lines[index]) !== ""
        : nameWords.every(function (word) { return lower.indexOf(word) !== -1; });
    }
    return nameChecks[index];
  };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    // a line without two digits in it has no customer # to offer
    if (!/\d\D*\d/.test(line) || excludedContext.test(line) || isAddressText(line)) {
      continue;
    }

    let score = 0;
    if (/\b(?:customer|cust|account|client)\b/i.test(line)) {
      score = 120;
    } else if (hasName(i)) {
      score = 90;
    } else {
      for (let distance = 1; distance <= 2 && score === 0; distance++) {
        const isNear = [i - distance, i + distance].some(function (n) {
          return n >= 0 && n < lines.length && !excludedContext.test(lines[n]) && hasName(n);
        });
        if (isNear) {
          score = distance === 1 ? 55 : 40;
        }
      }
    }
    if (score === 0) {
      continue;
    }

    numberRegex.lastIndex = 0;
    let match = numberRegex.exec(line);
    while (match !== null) {
      const cleanedNumber = cleanCustomerNumberToken(match[1]);
      if (cleanedNumber !== "" && isAcceptableCustomerNumber(match[1], false)) {
        candidates.push({ value: cleanedNumber, score: score, position: i });
      }
      match = numberRegex.exec(line);
    }
  }

  candidates.sort(function (a, b) {
    return b.score - a.score || a.position - b.position;
  });
  if (candidates.length > 0) {
    return candidates[0].value;
  }
  return "";
}

// extract customer # after an explicit label, tolerating arbitrary spaces, colons, up to 2 line wraps, and OCR digit lookalikes
function extractLabeledCustomerNumber(scrubbedText) {
  const text = String(scrubbedText || "");
  const labelRegex = /(?:\b(?:customer|cust\.?|account|acct\.?|client|member|profile|dms)(?:[ \t:.\-]*\r?\n?[ \t:.\-]*)?(?:id|no\.?|num\.?|number|#)|(?:^|[\n|])[ \t]*id(?=[ \t]*[:#|]))(?=$|[\s:;#=\-\u2010-\u2015\u2212•|(0-9\[])/gi;
  // ocr columns arrive as "Customer # | 482910", so one divider may sit between the label and its value
  const sepRegex = /^(?:[ \t:;#=\-\u2010-\u2015\u2212•]*\r?\n?){1,2}[ \t:;#=\-\u2010-\u2015\u2212•]*(?:\|[ \t:;#=-]*)?/;
  const valueRegex = /^([#(\[]*[ \t]*[0-9OoQqIil|]+(?:[ \t:\-\u2010-\u2015\u2212]+[ \t]*[0-9OoQqIil|]+)*[ \t]*[)\]]*)/;
  const phoneStartRegex = /^(?:\+?1[-.:\s\u2010-\u2015]*)?[\[(]?[2-9][0-9]{2}[\])]?[-.:\s\u2010-\u2015]*[0-9]{3}[-.:\s\u2010-\u2015]*[0-9]{4}\b/;
  const timeTokenRegex = /^[0-9]{1,2}:[0-9]{2}[ \t]*(?:AM|PM)?$/i;

  let match = labelRegex.exec(text);
  while (match !== null) {
    const afterLabel = text.slice(match.index + match[0].length);
    const sepMatch = afterLabel.match(sepRegex);
    const sepLen = sepMatch ? sepMatch[0].length : 0;
    const remainder = afterLabel.slice(sepLen);
    const lineEnd = remainder.search(/[\r\n|;]/);
    const valueLine = (lineEnd === -1 ? remainder : remainder.slice(0, lineEnd)).trim();

    if (valueLine !== "" && !phoneStartRegex.test(valueLine)) {
      const valueMatch = valueLine.match(valueRegex);
      if (valueMatch) {
        const rawCandidate = valueMatch[1];
        if (!timeTokenRegex.test(rawCandidate.trim())) {
          const rawDigitsOnly = rawCandidate.replace(/[^0-9]/g, "");
          if (rawDigitsOnly.length <= 7 && isAcceptableCustomerNumber(rawCandidate, true)) {
            const cleaned = cleanCustomerNumberToken(rawCandidate, true);
            if (cleaned !== "") {
              return cleaned;
            }
          }
        }
      }
    }

    match = labelRegex.exec(text);
  }
  return "";
}

// tidy the text after a "Customer Name" label: first column only, without neighboring fields or [edit] links
function cleanLabeledNameValue(rawValue) {
  return rawValue
    .replace(/^[\s|]+/, "")
    .split("|")[0]
    .replace(/\s+(?:Vehicle|Phone|Email|VIN|Last\s+Visit|Appointment|Upcoming|Notify|Cancel|Edit|RO\s*#|Tag\s*#)\b.*/i, "")
    .replace(/\s+(?:Customer|Cust\.?|Client|Account|Acct\.?|Profile|DMS|ID|Mobile|Cell|Tel|Home|Work)\s*(?:ID|No\.?|Number)?\s*[:#].*/i, "")
    .replace(/\s*\[\s*(?:edit|view|copy)\s*\]/gi, "")
    .replace(/\s*[(\[][^0-9)\]]{0,12}[)\]]\s*$/g, "")
    .replace(/\s*[^\w)\]]+\s*$/, "")
    .trim()
    // first and last name with a stray mark between them, or no space at all
    .replace(/^([A-Za-z'.]+)[ \t]+[:\-][ \t]+([A-Za-z'.]+)$/, "$1 $2")
    .replace(/^(?!(?:Mac|Van|Von|Fitz|Del|Des)[A-Z])([A-Z][a-z]{2,})([A-Z][a-z]{2,})$/, "$1 $2");
}

const NAME_LABEL_REGEX = /\b(?:(?:customer|cust\.?|client)[ \t:.\-]*name|(?:customer|client)(?![ \t:.\-\r\n|]*(?:(?:id|no\.?|num\.?|number)(?![A-Za-z])|#))|name)(?:(?:[ \t]*[:#=\-][ \t]*)+(?:\|[ \t]*)?(?:\r?\n[ \t]*)?|[ \t]*\|[ \t]*|\r?\n[ \t]*)([^\r\n]+)/gi;

// read the vin, phone, customer #, and name out of one block of text without touching the page.
// options.advisorNames are never returned as the customer; options.preferredNameText is searched first for a loose name.
function extractFieldsFromText(rawText, options) {
  const settings = options || {};
  const text = cleanOcrText(rawText);
  const fields = {
    vin: "",
    vinScore: -1,
    phone: "",
    phoneLabeled: false,
    name: "",
    nameLabeled: false,
    customerNumber: "",
    customerNumberLabeled: false
  };
  if (text === "") {
    return fields;
  }

  const advisors = getAdvisorMatchers(settings.advisorNames);
  const isAdvisor = function (name) {
    return advisors.keys.length > 0 && advisors.keys.indexOf(advisorNameKey(name)) !== -1;
  };

  const vinInfo = extractAndCleanVin(text);
  fields.vin = vinInfo.vin;
  fields.vinScore = vinInfo.score;

  const phoneInfo = extractPhoneFromText(text, vinInfo.matchedTokens);
  if (phoneInfo) {
    fields.phone = phoneInfo.formatted;
    fields.phoneLabeled = phoneInfo.isLabeled;
  }

  const usedTokens = vinInfo.matchedTokens.concat(phoneInfo ? phoneInfo.allTokens : []);
  const winningVinRegex = buildSpacedVinRegex(vinInfo.winningToken);
  const scrub = function (block) {
    return scrubNonCustomerText(scrubAdvisorText(block, advisors.regexes), usedTokens, winningVinRegex);
  };
  const scrubbedText = scrub(text);

  // explicit customer number label (allows 2-7 digits, brackets, hyphens, #, stray spaces/colons, line breaks, OCR digit fixes)
  fields.customerNumber = extractLabeledCustomerNumber(scrubbedText);
  fields.customerNumberLabeled = fields.customerNumber !== "";

  // labeled customer name first, splitting out any attached variable-length customer #
  NAME_LABEL_REGEX.lastIndex = 0;
  let nameMatch = NAME_LABEL_REGEX.exec(scrubbedText);
  while (nameMatch !== null && fields.name === "") {
    const labeledValue = cleanLabeledNameValue(nameMatch[1]);
    if (!/^(?:(?:customer|cust\.?|client|account|acct\.?|phone|mobile|tel|cell|vin|repair|tag|email|address|advisor|vehicle|model|year|id|name)\b|ro[ \t]*(?:$|[:#\d]))/i.test(labeledValue)) {
      const split = splitNameAndCustomerNumber(labeledValue, { isLabeled: true });
      const labeledName = stripLeadingAvatarInitials(split.name);
      if (labeledName !== "" && !isNonCustomerNameText(labeledName, { isLabeled: true }) && !isAdvisor(labeledName)) {
        fields.name = labeledName;
        fields.nameLabeled = true;
      }
      if (split.customerNumber !== "" && fields.customerNumber === "") {
        fields.customerNumber = split.customerNumber;
        fields.customerNumberLabeled = true;
      }
    }
    nameMatch = NAME_LABEL_REGEX.exec(scrubbedText);
  }

  // fallback: tekion/awp header format like "John Smith (4829)" or "SMITH, JOHN [48-2910]"
  if (fields.name === "" || fields.customerNumber === "") {
    const segments = scrubbedText.split(/[|\t•\n]+/);
    for (let i = 0; i < segments.length; i++) {
      const seg = segments[i].trim();
      if (seg === "" || isAddressText(seg) || /\b(?:vin|phone|tel|cell|fax|odometer|mileage)\b/i.test(seg)) {
        continue;
      }
      const split = splitNameAndCustomerNumber(seg);
      const segName = stripLeadingAvatarInitials(split.name);
      const wordCount = segName.split(/\s+/).length;
      if (split.customerNumber !== "" && wordCount >= 2 && wordCount <= 5 && !isAdvisor(segName)) {
        if (fields.name === "") {
          fields.name = segName;
        }
        if (fields.customerNumber === "") {
          fields.customerNumber = split.customerNumber;
        }
        break;
      }
    }
  }

  // unlabeled tekion RO header bars: rightmost banner column first when there is one, then the full text
  if (fields.name === "" && settings.preferredNameText) {
    const preferredText = cleanOcrText(settings.preferredNameText);
    fields.name = findBestUnlabeledPersonName(preferredText, scrub(preferredText), phoneInfo, isAdvisor);
  }
  if (fields.name === "") {
    fields.name = findBestUnlabeledPersonName(text, scrubbedText, phoneInfo, isAdvisor);
  }

  if (fields.customerNumber === "") {
    fields.customerNumber = findBestUnlabeledCustomerNumber(scrubbedText, fields.name);
  }
  return fields;
}

// combine separate ocr passes field by field, so one garbled pass cannot spoil a cleaner read.
// each pass is { fields, isRecovery, only }; a close-up only counts for the field it zoomed in on, and the recovery pass only reads uppercase ids, so it only fills the vin and customer #.
function mergeExtractedFields(passes) {
  const pickBest = function (key, scoreFields) {
    const totals = {};
    let best = "";
    passes.forEach(function (pass) {
      const value = pass.fields[key];
      if (value === "" || (pass.only && pass.only.indexOf(key) === -1)
        || (pass.isRecovery && key !== "vin" && key !== "customerNumber")) {
        return;
      }
      // passes that agree back each other up, but never enough to outrank a better kind of match
      const score = scoreFields(pass.fields) - (pass.isRecovery && key === "customerNumber" ? 60 : 0);
      totals[value] = totals[value] === undefined ? score : Math.max(totals[value], score) + 5;
      if (best === "" || totals[value] > totals[best]) {
        best = value;
      }
    });
    return best;
  };

  return {
    vin: pickBest("vin", function (fields) { return fields.vinScore; }),
    phone: pickBest("phone", function (fields) { return fields.phoneLabeled ? 100 : 40; }),
    name: pickBest("name", function (fields) {
      const words = fields.name.split(" ");
      const isClean = words.length >= 2 && words.every(function (word) {
        return /^(?:[A-Z][a-z]*\.?|de|van|von|la|le|da|del|(?:[A-Z][a-z]*['-]?)+[a-z]\.?)$/.test(word);
      });
      return (fields.nameLabeled ? 100 : 40) + (isClean ? 30 : 0);
    }),
    customerNumber: pickBest("customerNumber", function (fields) { return fields.customerNumberLabeled ? 100 : 40; })
  };
}

// say which core fields a read is still missing
function assessOcrExtraction(source, options) {
  const fields = typeof source === "string" ? extractFieldsFromText(source, options) : source;
  return {
    hasVin17: fields.vin.length === 17,
    hasValidVin: isValidVinCheckDigit(fields.vin),
    hasCustNum: fields.customerNumber !== "",
    hasName: fields.name !== "",
    hasPhone: fields.phone !== ""
  };
}

function getAdvisorNames() {
  return appState.advisors.map(function (advisor) { return advisor.name; });
}

// put the extracted fields on the form
function applyExtractedFields(fields, options) {
  const targets = {
    "customer-vin": fields.vin,
    "customer-phone": fields.phone,
    "customer-name": fields.name,
    "customer-number": fields.customerNumber
  };
  const clearPrevious = Boolean(options && options.clearPrevious);
  let matchedCount = 0;
  Object.keys(targets).forEach(function (id) {
    const input = byId(id);
    if (!input) {
      return;
    }
    if (targets[id] !== "") {
      input.value = targets[id];
      matchedCount = matchedCount + 1;
    } else if (clearPrevious) {
      input.value = "";
    }
  });

  const vinHelper = byId("vin-helper-text");
  if (vinHelper && fields.vin !== "") {
    vinHelper.textContent = "awp last 7 digits: " + extractLast7Vin(fields.vin);
  } else if (vinHelper && clearPrevious) {
    vinHelper.textContent = "paste full vin or 7 chars for awp";
  }

  updateEmailPreview();
  showToast("auto-filled " + matchedCount + " field(s) from pasted info.");
}

// pull out the vin, phone, customer #, and name from pasted tekion text
function parseTekionOrAwpText(rawText, options) {
  if (cleanOcrText(rawText) === "") {
    showToast("no text found to parse.");
    return;
  }
  const extractOptions = { advisorNames: getAdvisorNames() };
  const versions = [rawText];
  if (rawText.indexOf("\t") !== -1) {
    // tabs come from copied tables, so also try them as column dividers
    versions.unshift(rawText.replace(/[ \t]*\t[ \t]*/g, " | "));
  }
  applyExtractedFields(mergeExtractedFields(versions.map(function (version) {
    return { fields: extractFieldsFromText(version, extractOptions) };
  })), options);
}

// drop the screenshot and free the memory behind its preview
function releaseScreenshot() {
  appState.screenshotBlob = null;
  const imgEl = byId("screenshot-img");
  if (imgEl) {
    imgEl.onerror = null;
    imgEl.removeAttribute("src");
  }
  if (screenshotUrl !== "") {
    URL.revokeObjectURL(screenshotUrl);
    screenshotUrl = "";
  }
}

// show my pasted screenshot in the middle column
function handleScreenshotBlob(blob) {
  if (!blob) {
    return;
  }
  if (blob.size > MAX_SCREENSHOT_FILE_SIZE_BYTES) {
    showToast("image is too large to scan. please use an image under 20 mb.");
    return;
  }
  clearScreenshotPreview("loading screenshot...", { isReplacing: true });
  appState.screenshotBlob = blob;
  screenshotUrl = URL.createObjectURL(blob);

  const imgEl = byId("screenshot-img");
  const previewWrap = byId("screenshot-preview-wrap");
  const placeholder = byId("paste-placeholder");
  const clearBtn = byId("clear-screenshot-btn");
  if (imgEl) {
    imgEl.onerror = function () {
      clearScreenshotPreview("could not read screenshot. please try again.");
      showToast("could not read screenshot. please try again.");
    };
    imgEl.src = screenshotUrl;
  }
  if (previewWrap) {
    previewWrap.classList.remove("hidden");
  }
  if (placeholder) {
    placeholder.classList.add("hidden");
  }
  if (clearBtn) {
    clearBtn.disabled = false;
  }
  showToast("screenshot pasted - running auto-ocr...");
  runScreenshotOcr();
}

// the largest single image tesseract is given; bigger screenshots are read in bands of this size
const MAX_OCR_PIXEL_COUNT = 2200000;
// the most a whole screenshot is enlarged to, counting every band
const MAX_OCR_PAGE_PIXELS = 8000000;
const OCR_PAD = 24;
const PAGE_REPLACED = "replaced by a newer screenshot";
const EMAIL_IMAGE_WIDTH = 720;
const MAX_SCREENSHOT_FILE_SIZE_BYTES = 20 * 1024 * 1024;
// every character that normally shows up on tekion/awp screens; leaving one out makes tesseract guess a wrong one
const OCR_CHAR_WHITELIST = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789 #:;.,-_/\\()[]{}|+=@'\"&*%$!?<>~";
const OCR_VIN_ID_WHITELIST = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789:#- ()[]";

// turn rgba rows into one byte of gray per pixel, starting at an offset in the output, and count the dark ones
function writeGrayRows(rgba, pixelCount, gray, offset) {
  let darkPixelCount = 0;
  for (let p = 0, i = 0; p < pixelCount; p++, i += 4) {
    let lum = (rgba[i] * 77 + rgba[i + 1] * 150 + rgba[i + 2] * 29 + 128) >> 8;
    const alpha = rgba[i + 3];
    if (alpha < 255) {
      lum = Math.round((lum * alpha + 255 * (255 - alpha)) / 255);
    }
    gray[offset + p] = lum;
    if (lum < 128) {
      darkPixelCount++;
    }
  }
  return darkPixelCount;
}

function invertGray(gray) {
  for (let p = 0; p < gray.length; p++) {
    gray[p] = 255 - gray[p];
  }
}

// remove isolated single-pixel impulse noise without blurring thin 1px UI text strokes
function despeckleGrayscale3x3(gray, width, height) {
  const out = new Uint8Array(gray);
  const diffThreshold = 35;
  for (let y = 1; y < height - 1; y++) {
    const row = y * width;
    for (let x = 1; x < width - 1; x++) {
      const idx = row + x;
      const c = gray[idx];
      const w = gray[idx - 1];
      const towardWest = c - w;
      // most pixels match their neighbor, so this one check skips nearly all of them
      if (towardWest <= diffThreshold && towardWest >= -diffThreshold) {
        continue;
      }
      const e = gray[idx + 1];
      const n = gray[idx - width];
      const s = gray[idx + width];
      const min = Math.min(n, s, w, e);
      const max = Math.max(n, s, w, e);
      if (c - max > diffThreshold || min - c > diffThreshold) {
        out[idx] = (n + s + w + e - min - max) * 0.5;
      }
    }
  }
  return out;
}

// mild 3x3 Gaussian unsharp mask to sharpen anti-aliased or blurry UI text.
// only 3 blurred rows are kept at a time, so out may be the same array as gray.
function unsharpMaskGrayscale(gray, width, height, amount, out) {
  const strength = typeof amount === "number" ? amount : 0.65;
  const result = out || new Uint8Array(width * height);
  const blurRow = function (y, target) {
    const row = y * width;
    for (let x = 0; x < width; x++) {
      const left = gray[row + (x > 0 ? x - 1 : 0)];
      const right = gray[row + (x + 1 < width ? x + 1 : x)];
      target[x] = left + 2 * gray[row + x] + right;
    }
  };

  let above = new Uint16Array(width);
  let middle = new Uint16Array(width);
  let below = new Uint16Array(width);
  blurRow(0, middle);
  above.set(middle);
  for (let y = 0; y < height; y++) {
    if (y + 1 < height) {
      blurRow(y + 1, below);
    } else {
      below.set(middle);
    }
    const row = y * width;
    for (let x = 0; x < width; x++) {
      const c = gray[row + x];
      const val = c + strength * (c - (above[x] + 2 * middle[x] + below[x]) / 16);
      result[row + x] = val < 0 ? 0 : (val > 255 ? 255 : val + 0.5);
    }
    const spare = above;
    above = middle;
    middle = below;
    below = spare;
  }
  return result;
}

// stretch faded screenshots to full contrast, in place. clean ones already use the full range, so they are left
// alone: clipping them would turn soft letter edges and pale table lines solid black.
function stretchContrastGrayscale(gray) {
  const pixelCount = gray.length;
  if (pixelCount === 0) {
    return gray;
  }
  const histogram = new Uint32Array(256);
  for (let p = 0; p < pixelCount; p++) {
    histogram[gray[p]]++;
  }
  const percentileGray = function (percentile) {
    const target = Math.max(1, Math.floor(pixelCount * percentile));
    let total = 0;
    for (let bin = 0; bin < 256; bin++) {
      total += histogram[bin];
      if (total >= target) {
        return bin;
      }
    }
    return 255;
  };

  let lowGray = percentileGray(0.003);
  const highGray = percentileGray(0.98);
  // when there is very little text, the 0.3% point can land on pale borders, so use the real ink level
  const inkGray = percentileGray(0.0002);
  if (lowGray - inkGray > 40) {
    lowGray = inkGray;
  }
  const contrastRange = highGray - lowGray;
  if (contrastRange >= 170) {
    return gray;
  }

  // there are only 256 possible inputs, so work each one out once
  const lookup = new Uint8ClampedArray(256);
  for (let v = 0; v < 256; v++) {
    lookup[v] = contrastRange >= 32 ? (v - lowGray) * 255 / contrastRange : (v - 128) * 1.32 + 128;
  }
  for (let p = 0; p < pixelCount; p++) {
    gray[p] = lookup[gray[p]];
  }
  return gray;
}

// Bradley-Roth local adaptive thresholding with a flat-background floor.
// running column sums give the same window averages as a full integral image, in one row of memory instead of a page.
function adaptiveThresholdBradleyRoth(gray, width, height, windowRadius, tPercent, out) {
  const radius = typeof windowRadius === "number" && windowRadius >= 1
    ? Math.round(windowRadius)
    : Math.max(8, Math.round(Math.min(width, height) * 0.03));
  const factor = 1 - (typeof tPercent === "number" ? tPercent : 0.12);
  const minLocalDrop = 14;
  const result = out || new Uint8Array(width * height);
  const columnSums = new Uint32Array(width);
  const moveRow = function (y, sign) {
    const row = y * width;
    for (let x = 0; x < width; x++) {
      columnSums[x] += sign * gray[row + x];
    }
  };

  for (let y = 0; y < Math.min(radius, height); y++) {
    moveRow(y, 1);
  }
  for (let y = 0; y < height; y++) {
    if (y + radius < height) {
      moveRow(y + radius, 1);
    }
    if (y - radius - 1 >= 0) {
      moveRow(y - radius - 1, -1);
    }
    const rowCount = Math.min(height - 1, y + radius) - Math.max(0, y - radius) + 1;
    const row = y * width;
    let sum = 0;
    for (let x = 0; x < Math.min(radius, width); x++) {
      sum += columnSums[x];
    }
    for (let x = 0; x < width; x++) {
      if (x + radius < width) {
        sum += columnSums[x + radius];
      }
      if (x - radius - 1 >= 0) {
        sum -= columnSums[x - radius - 1];
      }
      const columnCount = Math.min(width - 1, x + radius) - Math.max(0, x - radius) + 1;
      const mean = sum / (columnCount * rowCount);
      const val = gray[row + x];
      result[row + x] = (val < mean * factor && val < mean - minLocalDrop) ? 0 : 255;
    }
  }
  return result;
}

// estimate skew angle in [-6, +6] degrees (0.5 deg steps) via horizontal projection variance; returns 0 for straight snips
function estimateSkewAngleDegrees(gray, width, height) {
  if (width < 40 || height < 20) {
    return 0;
  }

  const maxDim = 320;
  const dsScale = Math.min(1, maxDim / Math.max(width, height));
  const dw = Math.max(20, Math.round(width * dsScale));
  const dh = Math.max(12, Math.round(height * dsScale));
  const ds = new Uint8Array(dw * dh);

  for (let y = 0; y < dh; y++) {
    const sy0 = Math.min(height - 1, Math.floor(y / dsScale));
    const sy1 = Math.min(height, Math.max(sy0 + 1, Math.floor((y + 1) / dsScale)));
    for (let x = 0; x < dw; x++) {
      const sx0 = Math.min(width - 1, Math.floor(x / dsScale));
      const sx1 = Math.min(width, Math.max(sx0 + 1, Math.floor((x + 1) / dsScale)));
      let sum = 0;
      for (let sy = sy0; sy < sy1; sy++) {
        const rowOff = sy * width;
        for (let sx = sx0; sx < sx1; sx++) {
          sum += gray[rowOff + sx];
        }
      }
      ds[y * dw + x] = Math.round(sum / ((sy1 - sy0) * (sx1 - sx0)));
    }
  }

  const localRad = Math.max(4, Math.round(Math.min(dw, dh) * 0.08));
  const ink = adaptiveThresholdBradleyRoth(ds, dw, dh, localRad, 0.12);
  const inkX = [];
  const inkY = [];
  for (let y = 1; y < dh - 1; y++) {
    const row = y * dw;
    for (let x = 1; x < dw - 1; x++) {
      if (ink[row + x] === 0) {
        inkX.push(x - dw * 0.5);
        inkY.push(y - dh * 0.5);
      }
    }
  }

  if (inkX.length < 30) {
    return 0;
  }

  const maxBins = dh + dw;
  const centerBin = Math.floor(maxBins * 0.5);
  const bins = new Uint32Array(maxBins);

  const scoreAngle = function (deg) {
    bins.fill(0);
    const rad = deg * Math.PI / 180;
    const sinA = Math.sin(rad);
    const cosA = Math.cos(rad);
    for (let i = 0; i < inkX.length; i++) {
      // Matches Canvas ctx.rotate(-rad) direction so rotating by -bestAngle levels skewed text.
      const bin = Math.round(-inkX[i] * sinA + inkY[i] * cosA) + centerBin;
      if (bin >= 0 && bin < maxBins) {
        bins[bin]++;
      }
    }
    let varianceSum = 0;
    for (let b = 0; b < maxBins; b++) {
      varianceSum += bins[b] * bins[b];
    }
    return varianceSum;
  };

  const zeroScore = scoreAngle(0);
  if (zeroScore <= 0) {
    return 0;
  }
  // level text scores clearly higher at 0 than just to either side, so straight snips stop here
  if (zeroScore > Math.max(scoreAngle(-1.5), scoreAngle(1.5)) * 1.12) {
    return 0;
  }

  let bestAngle = 0;
  let bestScore = zeroScore;
  for (let deg = -6; deg <= 6; deg += 0.5) {
    if (deg === 0) {
      continue;
    }
    const sc = scoreAngle(deg);
    if (sc > bestScore) {
      bestScore = sc;
      bestAngle = deg;
    }
  }

  if (bestAngle !== 0 && bestScore >= zeroScore * 1.12) {
    return bestAngle;
  }
  return 0;
}

// detect full-height gray vertical divider lines inside wide short banners.
// expects the original grayscale; contrast stretching would push the pale lines out of range.
function detectVerticalBannerDividers(rawGray, width, height, scale) {
  const dividers = [];
  const yStart = Math.floor(height * 0.1);
  const yEnd = Math.ceil(height * 0.9);
  const sampleRows = Math.max(1, yEnd - yStart);
  const xMin = Math.floor(width * 0.05);
  const xMax = Math.ceil(width * 0.95);
  const minGap = Math.max(80 * scale, Math.floor(width * 0.14));
  const reach = Math.max(3, Math.round(4 * scale));

  const columnTotal = new Uint32Array(width);
  for (let y = yStart; y < yEnd; y++) {
    const row = y * width;
    for (let x = 0; x < width; x++) {
      columnTotal[x] += rawGray[row + x];
    }
  }

  for (let x = xMin; x < xMax; x++) {
    const avg = columnTotal[x] / sampleRows;
    // a divider is a thin line, so the page on both sides must be lighter (skips gray panels and backgrounds)
    const left = columnTotal[Math.max(0, x - reach)] / sampleRows;
    const right = columnTotal[Math.min(width - 1, x + reach)] / sampleRows;
    if (avg >= 242 || avg > left - 5 || avg > right - 5) {
      continue;
    }
    let grayCount = 0;
    for (let y = yStart; y < yEnd; y++) {
      const g = rawGray[y * width + x];
      if (g >= 140 && g <= 240) {
        grayCount++;
      }
    }
    if (grayCount / sampleRows >= 0.7 && (dividers.length === 0 || x - dividers[dividers.length - 1] >= minGap)) {
      dividers.push(x);
    }
  }
  return dividers;
}

// enlarge small tekion fonts to about 25-30px (tesseract reads 11-13px text poorly)
function computeOcrScale(width, height) {
  let scale = 2;
  if (height < 160) {
    scale = Math.min(4, Math.max(3, Math.ceil(240 / height)));
    const maxScaleForWidth = Math.floor(3600 / width) || 1;
    scale = Math.max(1, Math.min(scale, maxScaleForWidth));
  }
  return Math.min(scale, Math.sqrt(MAX_OCR_PAGE_PIXELS / (width * height)));
}

// no single image may go over the pixel limit, however far it is zoomed
function fitOcrZoom(rect, zoom) {
  return Math.min(zoom, Math.sqrt(MAX_OCR_PIXEL_COUNT / (rect.width * rect.height)));
}

// split a page into full-width bands that each fit the pixel limit, cutting between lines of text and dropping blank ones.
// gray is a small copy of the page; everything returned is in page pixels.
function planOcrBands(gray, width, height, page, zoom) {
  const toPage = page.height / height;
  const maxRows = Math.max(1, Math.floor(MAX_OCR_PIXEL_COUNT / (page.width * zoom * zoom) / toPage));
  const edges = new Uint32Array(height);
  for (let y = 0; y < height; y++) {
    const row = y * width;
    for (let x = 1; x < width; x++) {
      const step = gray[row + x] - gray[row + x - 1];
      if (step > 24 || step < -24) {
        edges[y]++;
      }
    }
  }

  const bands = [];
  let top = 0;
  while (top < height) {
    let bottom = Math.min(height, top + maxRows);
    if (bottom < height) {
      let quietest = bottom;
      for (let y = bottom; y > bottom - maxRows * 0.3 && y > top + 1; y--) {
        if (edges[y] < edges[quietest]) {
          quietest = y;
        }
      }
      bottom = quietest;
    }
    let ink = 0;
    for (let y = top; y < bottom; y++) {
      ink += edges[y];
    }
    if (ink >= 40 || height <= maxRows) {
      bands.push({ x: 0, y: top * toPage, width: page.width, height: (bottom - top) * toPage });
    }
    top = bottom;
  }
  return bands.length > 0 ? bands : [{ x: 0, y: 0, width: page.width, height: page.height }];
}

// go by what most pixels are, since a black header or sidebar can drag down the average of a light page
function isMostlyDark(darkPixelCount, pixelCount) {
  return darkPixelCount > pixelCount / 2;
}

// draw one part of the page at some zoom and read it back as gray.
// it goes through a short canvas a few rows at a time, so a full-size one never has to exist.
function rasterizeOcrRect(page, rect, zoom, makeCanvas) {
  const width = Math.max(1, Math.round(rect.width * zoom));
  const height = Math.max(1, Math.round(rect.height * zoom));
  const gray = new Uint8Array(width * height);
  const stripRows = Math.min(height, 128);
  const canvas = makeCanvas(width, stripRows);
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) {
    throw new Error("could not create image canvas for OCR");
  }
  let darkPixelCount = 0;
  try {
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.fillStyle = page.background;
    for (let top = 0; top < height; top += stripRows) {
      const rows = Math.min(stripRows, height - top);
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.fillRect(0, 0, width, stripRows);
      ctx.setTransform(zoom, 0, 0, zoom, -rect.x * zoom, -rect.y * zoom - top);
      ctx.translate(page.width * 0.5, page.height * 0.5);
      ctx.rotate(-page.angle * Math.PI / 180);
      ctx.drawImage(page.source, -page.sourceWidth * 0.5, -page.sourceHeight * 0.5);
      const rgba = ctx.getImageData(0, 0, width, rows).data;
      darkPixelCount += writeGrayRows(rgba, width * rows, gray, top * width);
    }
  } finally {
    canvas.width = 0;
    canvas.height = 0;
  }
  return { gray: gray, width: width, height: height, isDarkBackground: isMostlyDark(darkPixelCount, gray.length) };
}

// wrap gray pixels in a white border and a pgm header, which tesseract reads directly with no png to encode or decode
function buildPaddedPgm(gray, width, height, pad) {
  const outWidth = width + pad * 2;
  const outHeight = height + pad * 2;
  const header = "P5\n" + outWidth + " " + outHeight + "\n255\n";
  const pgm = new Uint8Array(header.length + outWidth * outHeight).fill(255);
  for (let i = 0; i < header.length; i++) {
    pgm[i] = header.charCodeAt(i);
  }
  for (let y = 0; y < height; y++) {
    pgm.set(gray.subarray(y * width, (y + 1) * width), header.length + (y + pad) * outWidth + pad);
  }
  return pgm;
}

// look the screenshot over once at normal size: straighten it, then decide which parts to read and how far to zoom in
function openOcrPage(source, sourceWidth, sourceHeight, makeCanvas) {
  const page = {
    source: source,
    sourceWidth: sourceWidth,
    sourceHeight: sourceHeight,
    width: sourceWidth,
    height: sourceHeight,
    angle: 0,
    background: "#ffffff"
  };
  const takeOverview = function () {
    const whole = { x: 0, y: 0, width: page.width, height: page.height };
    return rasterizeOcrRect(page, whole, fitOcrZoom(whole, 1), makeCanvas);
  };

  let overview = takeOverview();
  page.angle = estimateSkewAngleDegrees(overview.gray, overview.width, overview.height);
  if (page.angle !== 0) {
    const absCos = Math.abs(Math.cos(page.angle * Math.PI / 180));
    const absSin = Math.abs(Math.sin(page.angle * Math.PI / 180));
    page.width = Math.ceil(sourceWidth * absCos + sourceHeight * absSin);
    page.height = Math.ceil(sourceWidth * absSin + sourceHeight * absCos);
    page.background = overview.isDarkBackground ? "#000000" : "#ffffff";
    overview = takeOverview();
  }
  if (overview.isDarkBackground) {
    invertGray(overview.gray);
  }

  page.zoom = computeOcrScale(page.width, page.height);
  page.parts = [];
  page.isSplitByColumn = false;
  if (sourceWidth / sourceHeight >= 3.2) {
    const toPage = page.width / overview.width;
    const dividers = detectVerticalBannerDividers(overview.gray, overview.width, overview.height, 1 / toPage);
    const bounds = [0].concat(dividers.map(function (x) { return x * toPage; }), [page.width]);
    for (let b = 0; b < bounds.length - 1; b++) {
      const left = b === 0 ? 0 : bounds[b] + 4;
      const right = b === bounds.length - 2 ? page.width : bounds[b + 1] - 4;
      if (right - left >= 60) {
        page.parts.push({ x: left, y: 0, width: right - left, height: page.height });
      }
    }
    page.isSplitByColumn = page.parts.length >= 2;
  }
  if (!page.isSplitByColumn) {
    page.parts = planOcrBands(overview.gray, overview.width, overview.height, page, page.zoom);
  }
  // later passes look at everything again, so they use at most two bands
  page.wholeZoom = Math.min(page.zoom, Math.sqrt(2 * MAX_OCR_PIXEL_COUNT / (page.width * page.height)));
  page.wholeParts = planOcrBands(overview.gray, overview.width, overview.height, page, page.wholeZoom);
  return page;
}

// the parts of a page that the scan needs to know about; the image itself stays behind
function describeOcrPage(page) {
  return {
    width: page.width,
    height: page.height,
    zoom: page.zoom,
    parts: page.parts,
    isSplitByColumn: page.isSplitByColumn,
    wholeZoom: page.wholeZoom,
    wholeParts: page.wholeParts,
    deskewAngleDeg: page.angle
  };
}

// "clean" is what the first pass reads. "sharpened" and "binarized" are only made if a later pass asks for them.
function renderOcrImage(page, variant, rect, zoom, makeCanvas) {
  const image = rasterizeOcrRect(page, rect, fitOcrZoom(rect, zoom), makeCanvas);
  let gray = image.gray;
  // tesseract reads dark text on a light background best, so dark mode is flipped
  if (image.isDarkBackground) {
    invertGray(gray);
  }
  if (variant === "binarized") {
    // the first buffer is done with once it has been despeckled, so the result goes back into it
    const despeckled = despeckleGrayscale3x3(gray, image.width, image.height);
    adaptiveThresholdBradleyRoth(despeckled, image.width, image.height, undefined, undefined, gray);
  } else {
    if (variant === "sharpened") {
      gray = despeckleGrayscale3x3(gray, image.width, image.height);
      unsharpMaskGrayscale(gray, image.width, image.height, 0.65, gray);
    }
    stretchContrastGrayscale(gray);
  }
  return buildPaddedPgm(gray, image.width, image.height, OCR_PAD);
}

// runs inside the image worker: holds one open screenshot and hands back pieces of it
function runImageWorker() {
  let page = null;
  let latestOpen = 0;
  const makeCanvas = function (width, height) { return new OffscreenCanvas(width, height); };
  const closePage = function () {
    if (page) {
      page.source.close();
      page = null;
    }
  };

  self.onmessage = async function (event) {
    const request = event.data;
    try {
      if (request.type === "open") {
        latestOpen = request.id;
        closePage();
        const bitmap = await createImageBitmap(request.blob);
        if (latestOpen !== request.id) {
          bitmap.close();
          throw new Error(PAGE_REPLACED);
        }
        page = openOcrPage(bitmap, bitmap.width, bitmap.height, makeCanvas);
        page.id = request.id;
        self.postMessage({ id: request.id, result: describeOcrPage(page) });
      } else if (request.type === "render") {
        if (!page || page.id !== request.pageId) {
          throw new Error("this screenshot is no longer open");
        }
        const image = renderOcrImage(page, request.variant, request.rect, request.zoom, makeCanvas);
        self.postMessage({ id: request.id, result: image }, [image.buffer]);
      } else if (request.type === "close" && request.pageId === latestOpen) {
        latestOpen = 0;
        closePage();
      }
    } catch (err) {
      self.postMessage({ id: request.id, error: String(err && err.message || err) });
    }
  };
}

// chrome won't start a worker from a separate file over file://, so the worker is built out of the functions above
function buildImageWorkerSource() {
  const constants = "const MAX_OCR_PIXEL_COUNT = " + MAX_OCR_PIXEL_COUNT + ", MAX_OCR_PAGE_PIXELS = " + MAX_OCR_PAGE_PIXELS + ", OCR_PAD = " + OCR_PAD + ", PAGE_REPLACED = " + JSON.stringify(PAGE_REPLACED) + ";";
  return ["\"use strict\";", constants].concat([
    writeGrayRows, invertGray, despeckleGrayscale3x3, unsharpMaskGrayscale, stretchContrastGrayscale,
    adaptiveThresholdBradleyRoth, estimateSkewAngleDegrees, detectVerticalBannerDividers, computeOcrScale,
    fitOcrZoom, planOcrBands, isMostlyDark, rasterizeOcrRect, buildPaddedPgm, openOcrPage, describeOcrPage, renderOcrImage,
    runImageWorker
  ].map(String), ["runImageWorker();"]).join("\n");
}

const imageWorker = { worker: null, requests: new Map(), lastId: 0, isUnavailable: false };

function askImageWorker(request, options) {
  if (!imageWorker.worker) {
    const url = URL.createObjectURL(new Blob([buildImageWorkerSource()], { type: "text/javascript" }));
    try {
      imageWorker.worker = new Worker(url);
    } finally {
      URL.revokeObjectURL(url);
    }
    imageWorker.worker.onmessage = function (event) {
      const waiting = imageWorker.requests.get(event.data.id);
      if (!waiting) {
        return;
      }
      imageWorker.requests.delete(event.data.id);
      if (event.data.error) {
        waiting.reject(new Error(event.data.error));
      } else {
        waiting.resolve(event.data.result);
      }
    };
    imageWorker.worker.onerror = function () {
      imageWorker.isUnavailable = true;
      stopImageWorker();
    };
  }
  imageWorker.lastId += 1;
  const id = imageWorker.lastId;
  imageWorker.worker.postMessage(Object.assign({ id: id }, request));
  if (options && options.noReply) {
    return Promise.resolve();
  }
  return new Promise(function (resolve, reject) {
    imageWorker.requests.set(id, { resolve: resolve, reject: reject });
  });
}

function stopImageWorker() {
  if (imageWorker.worker) {
    imageWorker.worker.terminate();
    imageWorker.worker = null;
  }
  imageWorker.requests.forEach(function (waiting) {
    waiting.reject(new Error("the image worker stopped"));
  });
  imageWorker.requests.clear();
}

async function openPageInWorker(blob) {
  const opening = askImageWorker({ type: "open", blob: blob });
  const pageId = imageWorker.lastId;
  const page = await opening;
  page.render = function (variant, rect, zoom) {
    return askImageWorker({ type: "render", pageId: pageId, variant: variant, rect: rect, zoom: zoom });
  };
  page.close = function () {
    if (imageWorker.worker) {
      askImageWorker({ type: "close", pageId: pageId }, { noReply: true });
    }
  };
  return page;
}

// for browsers without OffscreenCanvas: the same steps on the main thread
async function openPageOnMainThread(blob) {
  const url = URL.createObjectURL(blob);
  const img = new Image();
  try {
    await new Promise(function (resolve, reject) {
      img.onload = resolve;
      img.onerror = function () { reject(new Error("could not load screenshot for OCR")); };
      img.src = url;
    });
  } finally {
    img.onload = null;
    img.onerror = null;
    URL.revokeObjectURL(url);
  }
  const makeCanvas = function (width, height) {
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    return canvas;
  };
  const page = openOcrPage(img, img.naturalWidth, img.naturalHeight, makeCanvas);
  return Object.assign(describeOcrPage(page), {
    render: async function (variant, rect, zoom) {
      return renderOcrImage(page, variant, rect, zoom, makeCanvas);
    },
    close: function () {
      page.source = null;
      img.removeAttribute("src");
    }
  });
}

// open a screenshot for scanning. its pieces are cleaned up one at a time, only when a pass needs them.
async function preprocessImageForOcr(blob) {
  const canUseWorker = !imageWorker.isUnavailable && typeof Worker === "function"
    && typeof OffscreenCanvas === "function" && typeof createImageBitmap === "function";
  if (canUseWorker) {
    try {
      return await openPageInWorker(blob);
    } catch (err) {
      if (err.message === PAGE_REPLACED) {
        throw err;
      }
      console.warn("Preparing the screenshot on the main thread instead.", err);
    }
  }
  return openPageOnMainThread(blob);
}

// collect line objects from tesseract v5 data whether exposed via data.lines or data.blocks
function collectOcrLines(data) {
  if (!data) {
    return [];
  }
  if (Array.isArray(data.lines) && data.lines.length > 0) {
    return data.lines;
  }
  const collected = [];
  if (Array.isArray(data.blocks)) {
    for (let b = 0; b < data.blocks.length; b++) {
      const paras = data.blocks[b] && data.blocks[b].paragraphs;
      if (!Array.isArray(paras)) {
        continue;
      }
      for (let p = 0; p < paras.length; p++) {
        const lines = paras[p] && paras[p].lines;
        if (!Array.isArray(lines)) {
          continue;
        }
        for (let l = 0; l < lines.length; l++) {
          collected.push(lines[l]);
        }
      }
    }
  }
  return collected;
}

// rebuild ocr lines while inserting " | " across wide horizontal column gaps
function extractStructuredTextFromOcrData(data) {
  if (!data) {
    return "";
  }
  const lines = collectOcrLines(data);
  if (lines.length === 0) {
    return cleanOcrText(data.text || "");
  }

  const outLines = [];
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (Array.isArray(line.words) && line.words.length > 0) {
      let lineHeight = 16;
      if (line.bbox && typeof line.bbox.y1 === "number" && typeof line.bbox.y0 === "number") {
        lineHeight = Math.max(10, line.bbox.y1 - line.bbox.y0);
      }
      const gapThreshold = Math.max(32, lineHeight * 2.2);
      let lineStr = "";
      for (let w = 0; w < line.words.length; w++) {
        const word = line.words[w];
        let wordText = "";
        if (word && word.text) {
          wordText = String(word.text).trim();
        }
        if (wordText === "") {
          continue;
        }
        if (lineStr === "") {
          lineStr = wordText;
        } else {
          const prev = line.words[w - 1];
          const hasBoxes = prev && prev.bbox && word.bbox && typeof prev.bbox.x1 === "number" && typeof word.bbox.x0 === "number";
          let gap = 0;
          if (hasBoxes) {
            gap = word.bbox.x0 - prev.bbox.x1;
          }
          if (gap > gapThreshold) {
            lineStr = lineStr + " | " + wordText;
          } else {
            lineStr = lineStr + " " + wordText;
          }
        }
      }
      if (lineStr !== "") {
        outLines.push(lineStr);
      }
    } else if (line.text && String(line.text).trim() !== "") {
      outLines.push(String(line.text).trim());
    }
  }

  if (outLines.length > 0) {
    return cleanOcrText(outLines.join("\n"));
  }
  return cleanOcrText(data.text || "");
}

function cleanOcrText(rawText) {
  return String(rawText || "")
    .replace(/\r\n?/g, "\n")
    .replace(/[\uFF01-\uFF5E]/g, function (ch) {
      return String.fromCharCode(ch.charCodeAt(0) - 0xFEE0);
    })
    .replace(/[\u2010-\u2015\u2212]/g, "-")
    .replace(/[\u200B-\u200F\u202A-\u202E\u2060\uFEFF\u00AD\uFFFD\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, "")
    .replace(/[\u00A0\u1680\u2000-\u200A\u202F\u205F\u3000]/g, " ")
    .replace(/@{2,}/g, " ")
    .replace(/(^|[\s|])@(?=$|[\s|])/gm, "$1")
    .replace(/(?:[ \t]*:[ \t]*){2,}/g, ": ")
    .replace(/[-=_*~]{2,}/g, " - ")
    .replace(/_(?![^\s@]*@)/g, " ")
    .replace(/"[ \t]*([,;])[ \t]*"/g, "$1 ")
    .replace(/^[ \t]*"|"[ \t]*$/gm, "")
    .replace(/[ \t]+/g, " ")
    .replace(/[ \t]*\|[ \t]*/g, " | ")
    .replace(/^(?:[ \t:;•|]|- )+|(?:[ \t:;•|]| -(?=[ \t:;•|-]*$))+$/gm, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

// the ocr library only downloads the first time an image is scanned, so text-only sessions never load it
const TESSERACT_BASE_URL = "https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/";
// after this long without a scan, both workers are closed to give their memory back
const OCR_IDLE_MS = 150000;
const OCR_CONFIDENT = 78;
// letter heights in pixels to zoom close-ups to. a misread at one size usually comes out right at the other.
const CLOSE_UP_LETTER_HEIGHTS = { clean: 21, sharpened: 32 };
const SCAN_CANCELLED = { name: "ScanCancelled" };

let tesseractLoading = null;
let ocrEngine = null;
let ocrIdleTimer = 0;

function loadTesseract() {
  if (window.Tesseract) {
    return Promise.resolve(window.Tesseract);
  }
  if (!tesseractLoading) {
    tesseractLoading = new Promise(function (resolve, reject) {
      const script = document.createElement("script");
      script.src = TESSERACT_BASE_URL + "tesseract.min.js";
      script.onload = function () { resolve(window.Tesseract); };
      script.onerror = function () {
        script.remove();
        tesseractLoading = null;
        reject(new Error("could not download the ocr library"));
      };
      document.head.appendChild(script);
    });
  }
  return tesseractLoading;
}

// tesseract never closes a worker that fails to start, so this one closes itself
function buildOcrWorkerSource() {
  return [
    "const send = self.postMessage.bind(self);",
    "self.postMessage = function (packet) {",
    "  send(packet);",
    "  if (packet && packet.status === \"reject\" && /^(?:load|loadLanguage|initialize)$/.test(packet.action)) self.close();",
    "};",
    "try { importScripts(\"" + TESSERACT_BASE_URL + "worker.min.js\"); }",
    "catch (err) { setTimeout(function () { self.close(); }); throw err; }"
  ].join("\n");
}

async function createOcrWorker() {
  const tesseract = await loadTesseract();
  const url = URL.createObjectURL(new Blob([buildOcrWorkerSource()], { type: "text/javascript" }));
  try {
    return await new Promise(function (resolve, reject) {
      // a failed language download is only reported through errorHandler
      tesseract.createWorker("eng", 1, { workerPath: url, workerBlobURL: false, errorHandler: reject }).then(resolve, reject);
    });
  } finally {
    URL.revokeObjectURL(url);
  }
}

// one tesseract worker is shared by every scan
function startOcrEngine() {
  clearTimeout(ocrIdleTimer);
  if (!ocrEngine) {
    const engine = { worker: null, ready: null, isDictionaryOff: false };
    engine.ready = createOcrWorker().then(function (worker) {
      engine.worker = worker;
      return engine;
    }, function (err) {
      if (ocrEngine === engine) {
        ocrEngine = null;
      }
      throw Object.assign(new Error("could not start ocr"), { cause: err, isOffline: true });
    });
    ocrEngine = engine;
  }
  return ocrEngine.ready;
}

// close the worker, or have it closed as soon as it finishes starting
function stopOcrEngine() {
  clearTimeout(ocrIdleTimer);
  const engine = ocrEngine;
  ocrEngine = null;
  if (engine) {
    screenshotOcrTermination = engine.ready.then(function () {
      return engine.worker.terminate();
    }).catch(function (err) {
      if (!err.isOffline) {
        console.error("Could not stop the OCR worker.", err);
      }
    });
  }
  return screenshotOcrTermination;
}

function stopOcrWhenIdle() {
  clearTimeout(ocrIdleTimer);
  ocrIdleTimer = setTimeout(function () {
    stopOcrEngine();
    stopImageWorker();
  }, OCR_IDLE_MS);
}

// a recognition can't be interrupted, so cancelling one closes the worker.
// a new screenshot replacing the old one keeps it: the old result is just ignored.
function cancelScreenshotOcr(options) {
  const run = activeScreenshotOcrRun;
  activeScreenshotOcrRun = null;
  if (!run) {
    return screenshotOcrTermination;
  }
  run.isCancelled = true;
  run.cancel(SCAN_CANCELLED);
  if (options && options.isReplacing) {
    return Promise.resolve();
  }
  const stopping = stopOcrEngine();
  stopOcrWhenIdle();
  return stopping;
}

function createOcrRun() {
  const run = { worker: null, isCancelled: false, cancel: null, passCount: 0, confidenceTotal: 0, confidenceCount: 0 };
  const cancelled = new Promise(function (resolve, reject) { run.cancel = reject; });
  cancelled.catch(function () {});
  // wait for something, but stop waiting the moment the scan is cancelled
  run.step = function (promise) { return Promise.race([promise, cancelled]); };
  run.confidence = function () {
    return run.confidenceCount > 0 ? run.confidenceTotal / run.confidenceCount : 100;
  };
  return run;
}

// word positions, converted from the zoomed image back to the screenshot
function collectPageLines(data, rect, zoom) {
  const toPage = function (box) {
    return {
      x0: rect.x + (box.x0 - OCR_PAD) / zoom,
      y0: rect.y + (box.y0 - OCR_PAD) / zoom,
      x1: rect.x + (box.x1 - OCR_PAD) / zoom,
      y1: rect.y + (box.y1 - OCR_PAD) / zoom
    };
  };
  return collectOcrLines(data).map(function (line) {
    return (line.words || []).filter(function (word) {
      return word && word.text && word.bbox;
    }).map(function (word) {
      return Object.assign(toPage(word.bbox), { text: String(word.text) });
    });
  }).filter(function (words) { return words.length > 0; });
}

// labels are matched against a word and the one after it
const CLOSE_UP_LABELS = {
  vin: /^\W*v[i1l|]n\b/i,
  phone: /^\W*(?:phone|ph|mobile|cell(?:ular)?|tel(?:ephone)?)\b/i,
  customerNumber: /^\W*(?:customer|cust|client|account|acct)\W*(?:#|no\b|num|id\b)/i,
  name: /^\W*(?:(?:customer|cust|client)\W+name\b|name\b|(?:customer|client)\s*:)/i
};

// guess whether a word is a garbled version of the field
function looksLikeFieldValue(field, text) {
  const letters = text.replace(/[^A-Za-z]/g, "").length;
  const digits = text.replace(/[^0-9]/g, "").length;
  if (field === "vin") {
    return letters + digits >= 14 && letters + digits <= 20 && digits >= 4 && letters >= 2;
  }
  return field === "phone" && digits >= 8 && digits <= 11 && letters <= 2 && !/^\W*\d+\W*$/.test(text);
}

// where to take a closer look for a field: around a garbled value, or beside and below its label
function findCloseUps(pageLines, field, page, letterHeight) {
  const values = [];
  const labels = [];
  pageLines.forEach(function (words) {
    words.forEach(function (word, index) {
      const next = words[index + 1];
      const height = Math.max(8, word.y1 - word.y0);
      if (looksLikeFieldValue(field, word.text)) {
        values.push({ x0: word.x0 - height, y0: word.y0 - height * 0.5, x1: word.x1 + height, y1: word.y1 + height * 0.5, height: height });
      } else if (CLOSE_UP_LABELS[field].test(word.text + (next ? " " + next.text : ""))) {
        labels.push({ x0: word.x0 - height, y0: word.y0 - height * 0.6, x1: word.x0 + height * 22, y1: word.y1 + height * 2.2, height: height });
      }
    });
  });
  return values.concat(labels).slice(0, 2).map(function (box) {
    const x = Math.max(0, box.x0);
    const y = Math.max(0, box.y0);
    return {
      rect: { x: x, y: y, width: Math.min(page.width, box.x1) - x, height: Math.min(page.height, box.y1) - y },
      zoom: Math.min(4, Math.max(1.2, letterHeight / box.height))
    };
  }).filter(function (closeUp) {
    return closeUp.rect.width >= 8 && closeUp.rect.height >= 8;
  });
}

const DICTIONARY_OFF = { load_system_dawg: "0", load_freq_dawg: "0" };

function getOcrParams(mode, isRecovery) {
  const params = {
    tessedit_pageseg_mode: mode,
    preserve_interword_spaces: "1",
    user_defined_dpi: "300",
    tessedit_char_whitelist: isRecovery ? OCR_VIN_ID_WHITELIST : OCR_CHAR_WHITELIST
  };
  return isRecovery ? Object.assign(params, DICTIONARY_OFF) : params;
}

// read a screenshot with as few passes as it takes, and return what each pass found
async function scanScreenshotPage(run, engine, page) {
  const extractOptions = { advisorNames: getAdvisorNames() };
  const passes = [];
  const pageLines = [];
  const triedCloseUps = new Set();
  // pieces of the first read, until they are joined into one pass
  let firstReads = [];

  // read one rectangle of the screenshot. images are only made when they're about to be read.
  const readPart = async function (variant, rect, zoom, mode, isRecovery) {
    const image = await run.step(page.render(variant, rect, zoom));
    // the dictionary switches only take effect while tesseract initializes, so setParameters alone ignores them
    if (engine.isDictionaryOff !== Boolean(isRecovery) && typeof engine.worker.reinitialize === "function") {
      engine.isDictionaryOff = Boolean(isRecovery);
      await run.step(engine.worker.reinitialize("eng", 1, isRecovery ? DICTIONARY_OFF : {}));
    }
    await run.step(engine.worker.setParameters(getOcrParams(mode, isRecovery)));
    const result = await run.step(engine.worker.recognize(image, {}, { text: true, blocks: true, hocr: false, tsv: false }));
    run.passCount += 1;
    return result && result.data || { text: "" };
  };

  const countConfidence = function (data) {
    if (typeof data.confidence === "number" && isFinite(data.confidence)) {
      run.confidenceTotal += data.confidence;
      run.confidenceCount += 1;
    }
  };

  const parse = function (label, text, options) {
    const settings = options || {};
    return {
      label: label,
      text: text,
      isRecovery: Boolean(settings.isRecovery),
      only: settings.only,
      fields: extractFieldsFromText(text, Object.assign({ preferredNameText: settings.preferredNameText || "" }, extractOptions))
    };
  };

  const mergeSoFar = function () { return mergeExtractedFields(firstReads.concat(passes)); };
  const missingFields = function () {
    const status = assessOcrExtraction(mergeSoFar());
    const isFound = { vin: status.hasValidVin, customerNumber: status.hasCustNum, name: status.hasName, phone: status.hasPhone };
    return Object.keys(isFound).filter(function (field) { return !isFound[field]; });
  };
  const needsMore = function () {
    return missingFields().length > 0 || run.confidence() < OCR_CONFIDENT;
  };
  const canZoomInOn = function (field) {
    return findCloseUps(pageLines, field, page, 1).length > 0;
  };

  // read the whole screenshot again some other way
  const runWholePass = async function (label, variant, mode, options) {
    const texts = [];
    for (let i = 0; i < page.wholeParts.length; i++) {
      const rect = page.wholeParts[i];
      const data = await readPart(variant, rect, page.wholeZoom, mode, options && options.isRecovery);
      countConfidence(data);
      if (variant === "clean") {
        pageLines.push.apply(pageLines, collectPageLines(data, rect, fitOcrZoom(rect, page.wholeZoom)));
      }
      texts.push(extractStructuredTextFromOcrData(data));
    }
    passes.push(parse(label, texts.join("\n"), options));
  };

  // zoom in on each missing field. two sizes are tried, since each one makes different mistakes.
  const runCloseUps = async function () {
    const variants = Object.keys(CLOSE_UP_LETTER_HEIGHTS);
    for (let v = 0; v < variants.length; v++) {
      const missing = missingFields();
      for (let f = 0; f < missing.length; f++) {
        const closeUps = findCloseUps(pageLines, missing[f], page, CLOSE_UP_LETTER_HEIGHTS[variants[v]]);
        for (let c = 0; c < closeUps.length && missingFields().indexOf(missing[f]) !== -1; c++) {
          const rect = closeUps[c].rect;
          const key = [variants[v], missing[f], Math.round(rect.x / 8), Math.round(rect.y / 8)].join();
          if (triedCloseUps.has(key)) {
            continue;
          }
          triedCloseUps.add(key);
          const data = await readPart(variants[v], rect, closeUps[c].zoom, "6");
          passes.push(parse("close-up, " + missing[f], extractStructuredTextFromOcrData(data), { only: [missing[f]] }));
        }
      }
    }
  };

  // first read: top to bottom, stopping as soon as every field has been found.
  // banner columns are pieces of one line, so those are always read together.
  for (let i = 0; i < page.parts.length; i++) {
    const data = await readPart("clean", page.parts[i], page.zoom, "6");
    countConfidence(data);
    pageLines.push.apply(pageLines, collectPageLines(data, page.parts[i], fitOcrZoom(page.parts[i], page.zoom)));
    firstReads.push(parse("clean, mode 6", extractStructuredTextFromOcrData(data)));
    if (!page.isSplitByColumn) {
      if (missingFields().every(canZoomInOn)) {
        await runCloseUps();
      }
      if (!needsMore()) {
        break;
      }
    }
  }
  const pieces = firstReads;
  firstReads = [];
  if (pieces.length === 1) {
    passes.unshift(pieces[0]);
  } else {
    passes.unshift(parse("clean, mode 6", pieces.map(function (piece) { return piece.text; }).join("\n"), {
      preferredNameText: page.isSplitByColumn ? pieces[pieces.length - 1].text : ""
    }));
    // a value found in one piece still counts if joining the pieces hid it
    missingFields().forEach(function (field) {
      pieces.forEach(function (piece) { passes.push(Object.assign({}, piece, { label: "", only: [field] })); });
    });
  }
  await runCloseUps();

  // splitting into columns can cut a field in half, so scan the whole image if anything is missing
  if (page.isSplitByColumn && missingFields().length > 0) {
    await runWholePass("clean, full image", "clean", "6");
  }
  if (needsMore()) {
    await runWholePass("clean, mode 11", "clean", "11");
    await runCloseUps();
  }

  // some passes only help when a field is there but unreadable, not when the screenshot doesn't include it
  const hasUnreadableField = function () {
    return run.confidence() < OCR_CONFIDENT || missingFields().some(function (field) {
      return mergeSoFar()[field] !== "" || canZoomInOn(field);
    });
  };
  // uneven lighting, colored badges, or low-confidence reads. small snips are quick to try again; full pages aren't.
  const isQuick = page.wholeParts.length === 1;
  if (needsMore() && (isQuick || hasUnreadableField())) {
    await runWholePass("sharpened", "sharpened", "6");
  }
  if (needsMore() && (isQuick || hasUnreadableField())) {
    await runWholePass("binarized, mode 6", "binarized", "6");
  }
  if (needsMore() && hasUnreadableField()) {
    await runWholePass("binarized, mode 11", "binarized", "11");
  }
  const missing = missingFields();
  if ((missing.indexOf("vin") !== -1 || missing.indexOf("customerNumber") !== -1) && hasUnreadableField()) {
    await runWholePass("vin and id recovery", "binarized", "11", { isRecovery: true });
  }
  return passes;
}

// run tesseract ocr on my screenshot to auto-fill the form
async function runScreenshotOcr() {
  const blob = appState.screenshotBlob;
  if (!blob) {
    showToast("paste a screenshot first before running ocr.");
    return;
  }

  const statusText = byId("ocr-status-text");
  const ocrBtn = byId("run-ocr-btn");
  cancelScreenshotOcr({ isReplacing: true });
  const run = createOcrRun();
  activeScreenshotOcrRun = run;
  if (ocrBtn) {
    ocrBtn.disabled = true;
  }
  if (statusText) {
    statusText.textContent = "scanning screenshot with ocr... please wait a moment.";
  }

  let opening = null;
  try {
    // open the screenshot while the ocr worker is starting
    opening = preprocessImageForOcr(blob);
    opening.catch(function () {});
    const engine = await run.step(startOcrEngine());
    run.worker = engine.worker;
    const page = await run.step(opening);
    const passes = await scanScreenshotPage(run, engine, page);

    applyExtractedFields(mergeExtractedFields(passes), { clearPrevious: true });
    const rawText = passes.filter(function (pass) { return pass.label !== ""; }).map(function (pass) {
      return "[" + pass.label + "]\n" + pass.text;
    }).join("\n\n");
    setRawOcrText(rawText);
    if (statusText) {
      statusText.setAttribute("data-last-ocr", rawText.slice(0, 600));
      statusText.setAttribute("data-ocr-passes", String(run.passCount));
      statusText.setAttribute("data-ocr-deskew", String(page.deskewAngleDeg || 0));
      statusText.textContent = "ocr done \u2014 check fields.";
    }
  } catch (err) {
    if (err !== SCAN_CANCELLED && !run.isCancelled) {
      console.error("OCR scan failed.", err);
      // whatever went wrong, the next scan starts with a fresh worker
      stopOcrEngine();
      if (statusText) {
        statusText.textContent = err && err.isOffline
          ? "ocr is not available offline. paste copied text with ctrl+v or type the fields directly."
          : "ocr scan encountered an error. you can still copy the screenshot with your email.";
      }
    }
  } finally {
    if (opening) {
      opening.then(function (page) { page.close(); }, function () {});
    }
    if (activeScreenshotOcrRun === run) {
      activeScreenshotOcrRun = null;
      stopOcrWhenIdle();
      if (ocrBtn) {
        ocrBtn.disabled = false;
      }
    }
  }
}

// show or hide the raw ocr text so misreads are easy to check
function setRawOcrOpen(isOpen) {
  const toggle = byId("raw-ocr-toggle");
  const panel = byId("raw-ocr-panel");
  if (toggle && panel) {
    toggle.setAttribute("aria-expanded", String(isOpen));
    panel.classList.toggle("hidden", !isOpen);
  }
}

function setRawOcrText(text) {
  const output = byId("raw-ocr-text");
  const toggle = byId("raw-ocr-toggle");
  if (output) {
    output.value = text;
  }
  if (toggle) {
    toggle.disabled = text === "";
  }
  if (text === "") {
    setRawOcrOpen(false);
  }
}

// clean up special characters before building html for the clipboard
function escapeHtml(rawStr) {
  return rawStr
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function readAsDataUrl(blob) {
  return new Promise(function (resolve, reject) {
    const reader = new FileReader();
    reader.onload = function () { resolve(reader.result); };
    reader.onerror = function () { reject(reader.error); };
    reader.readAsDataURL(blob);
  });
}

// shrink the screenshot to the size it's shown at in the email. only done when i copy, since most are never emailed.
async function buildEmailScreenshot(blob) {
  try {
    const bitmap = await createImageBitmap(blob);
    const canvas = document.createElement("canvas");
    try {
      if (bitmap.width <= EMAIL_IMAGE_WIDTH) {
        return await readAsDataUrl(blob);
      }
      canvas.width = EMAIL_IMAGE_WIDTH;
      canvas.height = Math.max(1, Math.round(bitmap.height * EMAIL_IMAGE_WIDTH / bitmap.width));
      const ctx = canvas.getContext("2d");
      ctx.imageSmoothingQuality = "high";
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      const shrunk = await new Promise(function (resolve) { canvas.toBlob(resolve, "image/png"); });
      return await readAsDataUrl(shrunk);
    } finally {
      bitmap.close();
      canvas.width = 0;
    }
  } catch (err) {
    console.warn("Could not shrink the screenshot, so the original is copied.", err);
    return readAsDataUrl(blob);
  }
}

// copy both the email text and the screenshot together so i can ctrl+v once in outlook
async function copyRichEmailWithScreenshot() {
  flushEmailPreview();
  const previewBody = byId("preview-body");
  let plainText = "";
  if (previewBody) {
    plainText = previewBody.value;
  }

  const htmlParagraphs = escapeHtml(plainText).replace(/\n/g, "<br>");
  let fullHtml = "<div style=\"font-family: Calibri, Arial, sans-serif; font-size: 11pt;\">" + htmlParagraphs;

  const screenshotDataUrl = appState.screenshotBlob ? await buildEmailScreenshot(appState.screenshotBlob) : "";
  if (screenshotDataUrl !== "") {
    fullHtml = fullHtml + "<br><br><img src=\"" + screenshotDataUrl + "\" alt=\"Tekion AWP Screenshot\" style=\"max-width: 720px; border: 1px solid #cccccc;\" />";
  }
  fullHtml = fullHtml + "</div>";

  try {
    if (window.ClipboardItem && navigator.clipboard && navigator.clipboard.write) {
      const htmlBlob = new Blob([fullHtml], { type: "text/html" });
      const textBlob = new Blob([plainText], { type: "text/plain" });
      const item = new ClipboardItem({
        "text/html": htmlBlob,
        "text/plain": textBlob
      });
      await navigator.clipboard.write([item]);
      showToast("copied rich email + screenshot! press ctrl+v inside outlook email body.");
      return;
    }
  } catch (err) {
    // if the browser blocks html clipboard, fall back to plain text
  }

  await navigator.clipboard.writeText(plainText);
  showToast("copied plain text body to clipboard.");
}

// reset the screenshot box and action buttons
function clearScreenshotPreview(statusMessage, options) {
  cancelScreenshotOcr(options);
  setRawOcrText("");
  releaseScreenshot();
  const previewWrap = byId("screenshot-preview-wrap");
  const placeholder = byId("paste-placeholder");
  const ocrBtn = byId("run-ocr-btn");
  const clearBtn = byId("clear-screenshot-btn");
  const fileInput = byId("file-upload-input");
  const statusText = byId("ocr-status-text");

  if (fileInput) {
    fileInput.value = "";
  }
  if (previewWrap) {
    previewWrap.classList.add("hidden");
  }
  if (placeholder) {
    placeholder.classList.remove("hidden");
  }
  if (ocrBtn) {
    ocrBtn.disabled = true;
  }
  if (clearBtn) {
    clearBtn.disabled = true;
  }
  if (statusText) {
    statusText.textContent = statusMessage;
  }
}

// wipe the form clean when the next customer calls in
function resetCallForm() {
  const fieldIds = [
    "customer-name",
    "customer-phone",
    "customer-number",
    "customer-vin",
    "custom-notes"
  ];

  for (let i = 0; i < fieldIds.length; i++) {
    const el = byId(fieldIds[i]);
    if (el) {
      el.value = "";
    }
  }

  appState.selectedServices = [];
  highlightSelectedServices();

  clearScreenshotPreview("waiting for paste (ctrl+v)...");

  const vinHelper = byId("vin-helper-text");
  if (vinHelper) {
    vinHelper.textContent = "paste full vin or 7 chars for awp";
  }

  appState.previewEdited = false;
  updateEmailPreview();
  showToast("cleared form for new incoming call.");
}

// hook up all the buttons and inputs once the page loads
function initializeDashboardEvents() {
  loadSavedSettings();
  listenForChipClicks();
  if (appState.advisors.length > 0) {
    appState.selectedAdvisorIndex = 0;
    setValue(byId("advisor-name-input"), appState.advisors[0].name);
  }
  renderAdvisorPills();
  renderSettingsAdvisorList();
  renderTemplateManagement();
  renderServiceManagement();

  const sigInput = byId("signature-input");
  if (sigInput) {
    sigInput.value = appState.signature;
  }

  // switching between price quote, status update, and callback
  const modeButtons = getModeButtons();
  for (let i = 0; i < modeButtons.length; i++) {
    modeButtons[i].addEventListener("click", function () {
      const nextMode = modeButtons[i].getAttribute("data-mode");
      setActiveModeUi(nextMode);
      const modeTemplates = getTemplatesForMode(nextMode);
      appState.activeTemplateId = "";
      if (modeTemplates.length > 0) {
        appState.activeTemplateId = modeTemplates[0].id;
      }
      appState.previewEdited = false;
      renderTemplateVariationPills();
      updateEmailPreview();
    });
  }

  const serviceSearch = byId("service-search");
  if (serviceSearch) serviceSearch.addEventListener("input", filterServiceChips);

  const rawOcrToggle = byId("raw-ocr-toggle");
  if (rawOcrToggle) {
    rawOcrToggle.addEventListener("click", function () {
      setRawOcrOpen(rawOcrToggle.getAttribute("aria-expanded") !== "true");
    });
  }
  const copyRawOcrBtn = byId("copy-raw-ocr-btn");
  if (copyRawOcrBtn) {
    copyRawOcrBtn.addEventListener("click", async function () {
      await navigator.clipboard.writeText(byId("raw-ocr-text").value);
      showToast("copied raw ocr text.");
    });
  }

  const quickAddAdvisorBtn = byId("quick-add-advisor-btn");
  if (quickAddAdvisorBtn) {
    quickAddAdvisorBtn.addEventListener("click", function () {
      const nameEl = byId("advisor-name-input");
      if (nameEl) {
        addOrSelectAdvisorByName(nameEl.value);
      }
    });
  }

  const saveTemplateBtn = byId("save-template-btn");
  if (saveTemplateBtn) saveTemplateBtn.addEventListener("click", function () {
    flushEmailPreview();
    const active = getActiveTemplate();
    const template = {
      id: "",
      mode: appState.mode,
      name: "",
      subject: makeReusableTemplateText(byId("preview-subject").value, true),
      body: makeReusableTemplateText(byId("preview-body").value, false)
    };
    if (active) {
      template.id = active.id;
      template.mode = inferTemplateMode(active);
      template.name = active.name;
    }
    openTemplateEditor(template, { closeModalOnSave: true });
  });
  const newTemplateBtn = byId("new-template-btn");
  if (newTemplateBtn) newTemplateBtn.addEventListener("click", function () {
    openTemplateEditor({ id: "", mode: appState.mode, name: "", subject: "", body: "" });
  });
  const templateListSearch = byId("settings-template-search");
  if (templateListSearch) templateListSearch.addEventListener("input", renderSettingsTemplateList);
  const serviceListSearch = byId("settings-service-search");
  if (serviceListSearch) serviceListSearch.addEventListener("input", renderSettingsServiceList);

  function persistTemplateFromEditor(forceNew) {
    const name = byId("template-name-input").value.trim();
    if (!name) { showToast("enter a template name."); return; }
    const modeSelect = byId("template-mode-input");
    let mode = appState.mode || "quote";
    if (modeSelect) {
      mode = modeSelect.value;
    }
    const useExistingId = !forceNew && appState.editingTemplateId;
    const template = {
      id: "template-" + Date.now(),
      mode: mode,
      name: name,
      subject: byId("template-subject-input").value,
      body: byId("template-body-input").value
    };
    if (useExistingId) {
      template.id = appState.editingTemplateId;
    }
    let existing = -1;
    if (useExistingId) {
      existing = appState.templates.findIndex(function (item) { return item.id === template.id; });
    }
    if (existing === -1) appState.templates.push(template);
    else appState.templates[existing] = template;
    setActiveModeUi(mode);
    appState.activeTemplateId = template.id;
    appState.previewEdited = false;
    saveSettingsToStorage();
    byId("template-editor").classList.add("hidden");
    if (appState.closeModalAfterTemplateSave) {
      const settingsModalEl = byId("settings-modal");
      if (settingsModalEl) settingsModalEl.classList.add("hidden");
      appState.closeModalAfterTemplateSave = false;
    }
    renderTemplateManagement();
    updateEmailPreview();
    showToast("saved template: " + name + ".");
  }

  const saveTemplateEditorBtn = byId("save-template-editor-btn");
  if (saveTemplateEditorBtn) saveTemplateEditorBtn.addEventListener("click", function () {
    persistTemplateFromEditor(false);
  });
  const saveAsNewTemplateBtn = byId("save-as-new-template-btn");
  if (saveAsNewTemplateBtn) saveAsNewTemplateBtn.addEventListener("click", function () {
    persistTemplateFromEditor(true);
  });
  const cancelTemplateEditorBtn = byId("cancel-template-editor-btn");
  if (cancelTemplateEditorBtn) cancelTemplateEditorBtn.addEventListener("click", function () {
    byId("template-editor").classList.add("hidden");
    if (appState.closeModalAfterTemplateSave) {
      const settingsModalEl = byId("settings-modal");
      if (settingsModalEl) settingsModalEl.classList.add("hidden");
      appState.closeModalAfterTemplateSave = false;
    }
  });
  const addServiceBtn = byId("add-service-btn");
  if (addServiceBtn) addServiceBtn.addEventListener("click", function () {
    const nameInput = byId("new-service-name");
    const categoryInput = byId("new-service-category");
    const name = nameInput.value.trim();
    if (!name) { showToast("enter a service or problem."); return; }
    const category = categoryInput.value.trim() || "Other";
    if (!appState.categories.includes(category)) appState.categories.push(category);
    appState.services.push({ name: name, category: category });
    nameInput.value = "";
    categoryInput.value = "";
    saveSettingsToStorage();
    renderServiceManagement();
    renderTemplateManagement();
    showToast("added service or problem: " + name + ".");
  });
  const addCategoryBtn = byId("add-category-btn");
  if (addCategoryBtn) addCategoryBtn.addEventListener("click", function () {
    const input = byId("new-category-name");
    const category = input.value.trim();
    if (!category) { showToast("enter a category name."); return; }
    if (!appState.categories.some(function (item) { return item.toLowerCase() === category.toLowerCase(); })) appState.categories.push(category);
    input.value = "";
    saveSettingsToStorage();
    renderTemplateManagement();
    showToast("added category: " + category + ".");
  });

  // update the email preview whenever i type in any text box
  const liveFieldIds = [
    "advisor-name-input",
    "customer-name",
    "customer-phone",
    "customer-number",
    "customer-vin",
    "custom-notes"
  ];

  for (let i = 0; i < liveFieldIds.length; i++) {
    const inputEl = byId(liveFieldIds[i]);
    if (inputEl) {
      inputEl.addEventListener("input", function () {
        appState.previewEdited = false;
        if (liveFieldIds[i] === "customer-vin") {
          const last7 = extractLast7Vin(inputEl.value);
          const helper = byId("vin-helper-text");
          setText(helper, last7.length > 0 ? "awp last 7 digits: " + last7 : "paste full vin or 7 chars for awp");
        }
        scheduleEmailPreview();
      });
    }
  }

  ["preview-subject", "preview-body"].forEach(function (id) {
    const input = byId(id);
    if (input) input.addEventListener("input", function () { appState.previewEdited = true; });
  });

  // auto-split variable-length customer # when pasted or typed onto the customer name box
  const customerNameInput = byId("customer-name");
  if (customerNameInput) {
    const splitNameField = function () {
      const parsed = splitNameAndCustomerNumber(customerNameInput.value, { isLabeled: true });
      if (parsed.customerNumber !== "") {
        customerNameInput.value = parsed.name;
        const custNumEl = byId("customer-number");
        if (custNumEl) {
          custNumEl.value = parsed.customerNumber;
        }
        updateEmailPreview();
        showToast("isolated customer # " + parsed.customerNumber + " from name.");
      }
    };
    customerNameInput.addEventListener("blur", splitNameField);
    customerNameInput.addEventListener("paste", function () {
      setTimeout(splitNameField, 0);
    });
  }

  // clean brackets, spaces, or # pasted directly into the customer # box
  const customerNumberInput = byId("customer-number");
  if (customerNumberInput) {
    const normalizeCustomerNumberField = function () {
      const cleaned = cleanCustomerNumberToken(customerNumberInput.value);
      if (cleaned !== "") {
        customerNumberInput.value = cleaned;
        updateEmailPreview();
      }
    };
    customerNumberInput.addEventListener("blur", normalizeCustomerNumberField);
    customerNumberInput.addEventListener("paste", function () {
      setTimeout(normalizeCustomerNumberField, 0);
    });
  }

  // auto-format raw or bracketed phone numbers typed or pasted into phone box
  const customerPhoneInput = byId("customer-phone");
  if (customerPhoneInput) {
    const normalizePhoneField = function () {
      const formatted = formatPhoneNumber(customerPhoneInput.value);
      if (formatted !== "") {
        customerPhoneInput.value = formatted;
        updateEmailPreview();
      }
    };
    customerPhoneInput.addEventListener("blur", normalizePhoneField);
    customerPhoneInput.addEventListener("paste", function () {
      setTimeout(normalizePhoneField, 0);
    });
  }

  // clean up hyphens/spaces/ocr lookalikes pasted into the vin box
  const customerVinInput = byId("customer-vin");
  if (customerVinInput) {
    const normalizeVinField = function () {
      const cleaned = normalizeVinCandidate(customerVinInput.value, true);
      if (cleaned !== "") {
        customerVinInput.value = cleaned;
        const helper = byId("vin-helper-text");
        if (helper) {
          helper.textContent = "awp last 7 digits: " + extractLast7Vin(cleaned);
        }
        updateEmailPreview();
      }
    };
    customerVinInput.addEventListener("blur", normalizeVinField);
    customerVinInput.addEventListener("paste", function () {
      setTimeout(normalizeVinField, 0);
    });
  }

  // button to copy just the last 7 of the vin for awp
  const copyLast7Btn = byId("copy-last7-btn");
  if (copyLast7Btn) {
    copyLast7Btn.addEventListener("click", async function () {
      const vinEl = byId("customer-vin");
      if (!vinEl || vinEl.value.trim() === "") {
        showToast("enter a vin first to copy last 7 digits.");
        return;
      }
      const last7 = extractLast7Vin(vinEl.value);
      await navigator.clipboard.writeText(last7);
      showToast("copied last 7 vin (" + last7 + ") for awp!");
    });
  }

  // listen for ctrl+v anywhere on the page to grab screenshots or pasted tekion text
  window.addEventListener("paste", function (event) {
    if (!event.clipboardData) {
      return;
    }
    const items = event.clipboardData.items;
    if (items) {
      for (let i = 0; i < items.length; i++) {
        if (items[i].type.indexOf("image") !== -1) {
          const blob = items[i].getAsFile();
          handleScreenshotBlob(blob);
          event.preventDefault();
          return;
        }
      }
    }

    // if pasting plain text outside an input box, extract customer fields right away
    const activeEl = document.activeElement;
    let isTypingField = false;
    if (activeEl) {
      const tag = activeEl.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") {
        isTypingField = true;
      }
    }
    if (!isTypingField) {
      const pastedText = event.clipboardData.getData("text/plain");
      if (pastedText && pastedText.trim() !== "") {
        parseTekionOrAwpText(pastedText);
        event.preventDefault();
      }
    }
  });

  // manual image upload if i pick a file instead of pasting
  const fileUploadInput = byId("file-upload-input");
  if (fileUploadInput) {
    fileUploadInput.addEventListener("change", function (event) {
      if (event.target.files && event.target.files[0]) {
        handleScreenshotBlob(event.target.files[0]);
      }
    });
  }

  // ocr scan and remove screenshot buttons
  const runOcrBtn = byId("run-ocr-btn");
  if (runOcrBtn) {
    runOcrBtn.addEventListener("click", function () {
      runScreenshotOcr();
    });
  }

  const clearScreenshotBtn = byId("clear-screenshot-btn");
  if (clearScreenshotBtn) {
    clearScreenshotBtn.addEventListener("click", function () {
      clearScreenshotPreview("screenshot removed.");
    });
  }

  // buttons for copying subject line, body, and opening mailto
  const copySubjectBtn = byId("copy-subject-btn");
  if (copySubjectBtn) {
    copySubjectBtn.addEventListener("click", async function () {
      flushEmailPreview();
      const subjEl = byId("preview-subject");
      if (subjEl) {
        await navigator.clipboard.writeText(subjEl.value);
        showToast("copied subject line to clipboard!");
      }
    });
  }

  const copyRichBtn = byId("copy-rich-email-btn");
  if (copyRichBtn) {
    copyRichBtn.addEventListener("click", function () {
      copyRichEmailWithScreenshot();
    });
  }

  const copyPlainBtn = byId("copy-plain-body-btn");
  if (copyPlainBtn) {
    copyPlainBtn.addEventListener("click", async function () {
      flushEmailPreview();
      const bodyEl = byId("preview-body");
      if (bodyEl) {
        await navigator.clipboard.writeText(bodyEl.value);
        showToast("copied plain email body to clipboard.");
      }
    });
  }

  const openMailtoBtn = byId("open-mailto-btn");
  if (openMailtoBtn) {
    openMailtoBtn.addEventListener("click", function () {
      flushEmailPreview();
      const subjEl = byId("preview-subject");
      const bodyEl = byId("preview-body");

      let subject = "";
      if (subjEl) {
        subject = encodeURIComponent(subjEl.value);
      }
      let body = "";
      if (bodyEl) {
        body = encodeURIComponent(bodyEl.value);
      }

      const mailtoUrl = "mailto:?subject=" + subject + "&body=" + body;
      window.location.href = mailtoUrl;
      showToast("opened default mail client. press ctrl+v in body if pasting screenshot.");
    });
  }

  // toggle between dark mode and light mode
  const themeToggleBtn = byId("theme-toggle-btn");
  if (themeToggleBtn) {
    themeToggleBtn.addEventListener("click", function () {
      const isLight = document.body.classList.contains("light-theme");
      if (isLight) {
        document.body.classList.remove("light-theme");
        document.body.classList.add("dark-theme");
        themeToggleBtn.textContent = "light mode";
        localStorage.setItem(STORAGE_KEYS.THEME, "dark");
      } else {
        document.body.classList.remove("dark-theme");
        document.body.classList.add("light-theme");
        themeToggleBtn.textContent = "dark mode";
        localStorage.setItem(STORAGE_KEYS.THEME, "light");
      }
    });
  }

  // open and close the advisor settings popup
  const manageAdvisorsBtn = byId("manage-advisors-btn");
  const closeSettingsBtn = byId("close-settings-btn");
  const settingsModal = byId("settings-modal");

  if (manageAdvisorsBtn) {
    manageAdvisorsBtn.addEventListener("click", openSettingsModal);
  }

  if (closeSettingsBtn && settingsModal) {
    closeSettingsBtn.addEventListener("click", function () {
      if (sigInput) {
        appState.signature = sigInput.value;
      }
      saveSettingsToStorage();
      updateEmailPreview();
      settingsModal.classList.add("hidden");
      showToast("saved advisor directory and signature settings.");
    });
  }

  // add a new advisor to my saved list
  const addAdvisorBtn = byId("add-advisor-btn");
  if (addAdvisorBtn) {
    addAdvisorBtn.addEventListener("click", function () {
      const nameEl = byId("new-advisor-name");
      if (!nameEl) {
        return;
      }
      if (addOrSelectAdvisorByName(nameEl.value)) {
        nameEl.value = "";
      }
    });
  }

  // export portable advisors.json backup file
  const exportConfigBtn = byId("export-config-btn");
  if (exportConfigBtn) {
    exportConfigBtn.addEventListener("click", function () {
      const payload = JSON.stringify(buildConfigPayload(), null, 2);
      const blob = new Blob([payload], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "advisors.json";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      showToast("exported advisors.json config file.");
    });
  }

  // save portable advisors-config.js directly to usb for direct file:// index.html fallback
  const exportJsConfigBtn = byId("export-js-config-btn");
  if (exportJsConfigBtn) {
    exportJsConfigBtn.addEventListener("click", async function () {
      const jsContent = "// portable usb config loaded directly when double-clicking index.html over file://\r\n" +
        "window.USB_SAVED_CONFIG = " + JSON.stringify(buildConfigPayload(), null, 2) + ";\r\n";

      if (window.showSaveFilePicker) {
        try {
          const handle = await window.showSaveFilePicker({
            suggestedName: "advisors-config.js",
            types: [{ description: "JavaScript Config", accept: { "application/javascript": [".js"] } }]
          });
          const writable = await handle.createWritable();
          await writable.write(jsContent);
          await writable.close();
          showToast("saved advisors-config.js directly!");
          return;
        } catch (err) {
          if (err && err.name === "AbortError") {
            return;
          }
        }
      }

      const blob = new Blob([jsContent], { type: "application/javascript" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "advisors-config.js";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      showToast("downloaded advisors-config.js — copy it to your usb folder.");
    });
  }

  // import portable advisors.json backup file
  const importConfigInput = byId("import-config-input");
  if (importConfigInput) {
    importConfigInput.addEventListener("change", function (event) {
      if (!event.target.files || !event.target.files[0]) {
        return;
      }
      const file = event.target.files[0];
      const reader = new FileReader();
      reader.onload = function (loadEvent) {
        try {
          const parsed = JSON.parse(loadEvent.target.result);
          if (applyConfigObject(parsed)) {
            if (sigInput) {
              sigInput.value = appState.signature;
            }
            saveSettingsToStorage();
            renderAdvisorPills();
            renderSettingsAdvisorList();
            renderTemplateManagement();
            renderServiceManagement();
            updateEmailPreview();
            showToast("imported portable config successfully.");
          }
        } catch (err) {
          showToast("could not parse json config file.");
        }
        importConfigInput.value = "";
      };
      reader.readAsText(file);
    });
  }

  // reset button and alt+r shortcut for when a new call comes in
  const resetBtn = byId("reset-form-btn");
  if (resetBtn) {
    resetBtn.addEventListener("click", function () {
      resetCallForm();
    });
  }

  window.addEventListener("keydown", function (event) {
    if (event.altKey && (event.key === "r" || event.key === "R")) {
      event.preventDefault();
      resetCallForm();
    }
  });

  // don't lose an edit that is still waiting to be written when the window closes
  window.addEventListener("pagehide", function () {
    if (usbSyncTimer !== 0) {
      postConfigToUsbServer(true);
    }
  });

  updateEmailPreview();
  syncConfigFromUsbServer();
}

document.addEventListener("DOMContentLoaded", initializeDashboardEvents);
