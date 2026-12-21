# Work Slacker

Turn a Tekion or AWP customer screenshot into a clean, ready-to-send Outlook email in seconds — built for BMW, MINI, and Rolls-Royce service desks and runs straight off a USB drive with zero installation or admin rights.

## Highlights

- **Clipboard OCR & smart parsing (`Ctrl + V`):** Paste any screenshot or messy copied text to auto-extract customer name, variable-length customer #, phone number (`XXX-XXX-XXXX`), and full 17-character or 7-character AWP VINs (`WBA...`, `WMW...`, `WMZ...`, `SCA...`, plus unlabeled 17-character VINs). Runs grayscale conversion with dark-mode inversion, upscaling up to 4.5 MP, automatic skew detection/deskew, 3x3 impulse despeckle, unsharp mask sharpening, contrast stretch, and Bradley-Roth adaptive thresholding before running Tesseract at 300 DPI with character whitelisting. If the first grayscale pass misses fields or returns low confidence, it follows up with an adaptive-binarized pass and a dictionary-off uppercase VIN/ID recovery pass. Normalizes stray/repeated colons, erratic spacing, line wraps, and invisible/full-width characters; validates ISO 3779 VIN check digits with lookalike repair (`O`/`Q` -> `0`, `I`/`l` -> `1`, `SUX` -> `5UX`, `W8A` -> `WBA`); extracts customer numbers across arbitrary spacing/colons/line breaks with OCR digit fixes on labeled or bracketed IDs (rejecting model years, pending placeholders, and 8+ digits); cancels overlapping scans; and releases buffers on reset.
- **Live AWP last-7 & email builder:** Computes AWP last 7 digits automatically and updates Subject and Email Body live as you pick an advisor, toggle concerns, or type notes.
- **Reusable email templates & quick picks:** Search and fill saved templates with live placeholders (`{{customerName}}`, `{{customerNumber}}`, `{{vin}}`, `{{advisorName}}`, `{{serviceDetails}}`, and more), edit advisors in one place, and organize custom categories and quick picks (including **Extended Warranty Inquiry**).
- **One-click Outlook copy:** Copy Subject, plain email body, or body + pasted screenshot directly into Outlook, or open in your default mail client (`mailto:`).
- **Portable USB storage (no admin required):** Launches a lightweight local server that auto-saves advisors, templates, and quick picks directly back to `advisors.json` and `advisors-config.js` on your USB drive.

## Screenshots

### Service Desk Dashboard
![Work Slacker service desk dashboard showing customer parsing, AWP last 7 digits, quick service picks, and live email preview](docs/images/dashboard-current.png)

### Advisors, Templates & Settings
![Work Slacker advisors, templates, services, and categories management modal](docs/images/settings-current.png)

## Easy Download & Run (Windows 10/11 — No Install Required)

1. [**Download Work Slacker (ZIP)**](https://github.com/kerwinmok/workslacker/archive/refs/heads/main.zip) *(or clone the repository with `git clone https://github.com/kerwinmok/workslacker.git`)*.
2. Unzip the folder onto your **USB drive** or Desktop.
3. Double-click **`workslacker.bat`**.

It opens a standalone Chrome app window backed by a hidden local PowerShell server (`127.0.0.1:8765`), so any edits you make to advisors, templates, or quick picks save right back to your folder automatically.

### No-Script Fallback (Locked-Down Work PCs)

If your computer blocks `.bat` files or PowerShell:

- **Direct browser launch:** Double-click **`index.html`**. It runs locally over `file://` with zero server required and pre-loads saved settings from `advisors-config.js`. After editing advisors in this mode, click **save advisors-config.js** in **advisors & templates** to update your USB copy.
- **Regular Chrome tab:** After starting `workslacker.bat`, double-click **`open-workslacker.html`** to auto-detect the running server port (`8765`–`8785`) and open it in a normal tab.
- **Pin as an app window:** Open `index.html` in Chrome or Edge and choose **Menu -> Apps -> Install this site as an app**.

## Quick Workflow

1. **Paste (`Ctrl + V`):** Snip a customer profile (`Win + Shift + S`) or copy messy text from Tekion/AWP (even with stray colons, erratic spaces, or line wraps) and press `Ctrl + V` anywhere in the window.
2. **Select advisor, template & concerns:** Click the advisor pill, pick a saved template (or switch between price quote, status update, and callback), select service chips like **Oil Service** or **Extended Warranty Inquiry**, and add brief notes.
3. **Copy into Outlook:** Click **copy subject**, **copy email body**, or **copy body + screenshot**, then paste into Outlook and send. Press `Alt + R` or click **reset** for the next call.

## Troubleshooting

- **Double-clicked `workslacker.bat` and nothing opened:** Double-click `open-workslacker.html`, or open `http://127.0.0.1:8765/` in Chrome (try `8766` if `8765` is busy).
- **IT policy blocks `.bat` or PowerShell:** Open `index.html` directly in Chrome or Edge — everything works offline without the launcher.
- **Still seeing an old version after updating:** Press `Ctrl + F5` in Chrome to force a clean reload.
- **Ejecting your USB drive safely:** `workslacker.bat` runs from `%TEMP%` so it will not lock the drive, though saving new advisor/template edits back to USB requires the drive to be plugged in (or relaunching `workslacker.bat` afterward).
- **More offline help:** Check `HOW-TO-RUN-USB.txt` right inside the unzipped folder.

## Files & Development

- `workslacker.bat` — single-click portable launcher and local config sync server
- `open-workslacker.html` — detects the running local server port or falls back to `index.html`
- `index.html`, `style.css`, `app.js` — dashboard UI, multi-pass OCR preprocessing pipeline, messy text parser, and email builder
- `advisors.json` / `advisors-config.js` — portable saved advisors, CC contacts, templates, and services
- `HOW-TO-RUN-USB.txt` — plain-text USB quick-start guide
- `tests/parser.test.cjs` — OCR preprocessing and messy text parser regression tests

Run the parser tests locally (requires Node.js 18+):

```bash
node --test tests/parser.test.cjs
```
