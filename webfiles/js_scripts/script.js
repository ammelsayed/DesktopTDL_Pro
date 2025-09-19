/*
  DesktopTDL Web — main app logic (all pages except the Plans page).
  - Persists settings & history to localStorage.
  - Where file/OS operations are required, this emits console messages / alerts so pywebview backend can hook into them.
*/

const DEFAULTS = {
  Language: "English",
  ApperanceMode: "Light",
  Theme: "Blue",
  "UI Scaling": "100%",
  position: "Top Right",
  font: "Comic",
  "font size": 14,
  line_spacing: 1,
  font_weight: 0,
  textbox_fontsize: 14,
  text_color: "#ffffff",
  box_color: "#000000",
  text_padding: 30,
  box_padding: 80,
  wrap_length: 60,
  desktop_wallpaper: ""
};

const STORAGE_KEYS = { settings: "desktop_tdl_settings_v1", history: "desktop_tdl_history_v1" };

function loadSettings() {
  const raw = localStorage.getItem(STORAGE_KEYS.settings);
  if (!raw) {
    localStorage.setItem(STORAGE_KEYS.settings, JSON.stringify(DEFAULTS));
    return Object.assign({}, DEFAULTS);
  }
  try { return Object.assign({}, DEFAULTS, JSON.parse(raw)); } catch(e){ console.warn("Failed parsing settings", e); return Object.assign({}, DEFAULTS); }
}
function saveSettings(s){ localStorage.setItem(STORAGE_KEYS.settings, JSON.stringify(s)); }

let SETTINGS = loadSettings();

/* --- UI references --- */
const dateLabel = document.getElementById('date-label');
const tdlTextarea = document.getElementById('tdl');
const clearBtn = document.getElementById('clear-btn');
const saveDesktopBtn = document.getElementById('save-desktop');
const resetDesktopBtn = document.getElementById('reset-desktop');

/* settings elements */
const wallpaperPath = document.getElementById('wallpaper-path');
const changeWallpaperBtn = document.getElementById('change-wallpaper');
const languageSelect = document.getElementById('language-select');
const appearanceSelect = document.getElementById('appearance-select');
const scalingSelect = document.getElementById('scaling-select');
const themeSelect = document.getElementById('theme-select');
const textboxFontsize = document.getElementById('textbox-fontsize');
const fontSelect = document.getElementById('font-select');
const fontSizeInput = document.getElementById('font-size');
const lineSpacingInput = document.getElementById('line-spacing');
const fontWeightInput = document.getElementById('font-weight');
const positionSelect = document.getElementById('position-select');
const textColorDot = document.getElementById('text-color-dot');
const boxColorDot = document.getElementById('box-color-dot');
const textColorChoose = document.getElementById('text-color-choose');
const boxColorChoose = document.getElementById('box-color-choose');
const hiddenTextColor = document.getElementById('hidden-text-color');
const hiddenBoxColor = document.getElementById('hidden-box-color');
const textPaddingInput = document.getElementById('text-padding');
const boxPaddingInput = document.getElementById('box-padding');
const wrapLengthInput = document.getElementById('wrap-length');
const checkUpdatesBtn = document.getElementById('check-updates');
const resetSettingsBtn = document.getElementById('reset-settings');
const currentVersion = document.getElementById('current-version');

/* history */
const historyText = document.getElementById('history-text');
const historySize = document.getElementById('history-size');
const deleteHistoryBtn = document.getElementById('delete-history');

/* initial data */
const MONTHS = [ "January","February","March","April","May","June","July","August","September","October","November","December" ];
const LANGS = ["English","Arabic","Chinese","French","Spanish"]; // placeholder; in original you had translations dict
const THEMES = ["Blue","Dark Blue","Green","Custom Dark","Monokai","Solarized"]; // some options; map to css classes later
const FONTS = ["Arial","Comic Sans MS","Courier New","Georgia","Times New Roman","Verdana","Roboto","Segoe UI"];

/* ----------------- helpers ----------------- */
function ordinalSuffix(d){
  if (d%100 >= 11 && d%100 <=13) return "th";
  switch(d%10){ case 1: return "st"; case 2: return "nd"; case 3: return "rd"; default: return "th"; }
}
function renderDate(){
  const d = new Date();
  const label = `${MONTHS[d.getMonth()]} ${d.getDate()}${ordinalSuffix(d.getDate())}, ${d.getFullYear()}`;
  if (dateLabel) dateLabel.textContent = label;
}

/* init date */
renderDate();

/* --------- To Do List behavior --------- */
function loadHistory(){
  const raw = localStorage.getItem(STORAGE_KEYS.history) || "";
  if (historyText) historyText.value = raw;
  if (tdlTextarea) tdlTextarea.value = raw.split("==================================================\n")[0] || raw;
  updateHistorySize();
}
function updateHistorySize(){
  const raw = localStorage.getItem(STORAGE_KEYS.history) || "";
  if (historySize) historySize.textContent = `History file size: ${new Blob([raw]).size} bytes`;
}

if (clearBtn) clearBtn.addEventListener('click', ()=> { if (tdlTextarea) tdlTextarea.value = ''; });
if (saveDesktopBtn) saveDesktopBtn.addEventListener('click', ()=> {
  // Save to "history" and pretend to "Add to Desktop"
  const content = (tdlTextarea && tdlTextarea.value) || "";
  // Append to history with separator (mimic original)
  const existing = localStorage.getItem(STORAGE_KEYS.history) || "";
  const header = "Saved on " + new Date().toLocaleString() + "\n";
  const separator = "=".repeat(50) + "\n";
  const newHistory = header + content + "\n" + separator + existing;
  localStorage.setItem(STORAGE_KEYS.history, newHistory);
  loadHistory();
  alert("Add to Desktop action: saved to history (web version). In pywebview you can hook this to write files / show on desktop.");
});
if (resetDesktopBtn) resetDesktopBtn.addEventListener('click', ()=> {
  // mimic Remove from Desktop
  alert("Remove from Desktop clicked. Hook this in pywebview to remove desktop overlay if you use it.");
});

/* --------- History behavior --------- */
if (deleteHistoryBtn) deleteHistoryBtn.addEventListener('click', ()=> {
  if (!confirm("Delete history? This cannot be undone.")) return;
  localStorage.removeItem(STORAGE_KEYS.history);
  loadHistory();
});

/* --------- Settings init & behavior --------- */
function populateSettingsUI(){
  if (wallpaperPath) wallpaperPath.value = SETTINGS.desktop_wallpaper || "";
  // language
  if (languageSelect) languageSelect.innerHTML = LANGS.map(l=>`<option>${l}</option>`).join('');
  if (languageSelect) languageSelect.value = SETTINGS.Language || DEFAULTS.Language;

  if (appearanceSelect) appearanceSelect.value = SETTINGS["Apperance Mode"] || "Light";
  if (scalingSelect) scalingSelect.value = SETTINGS["UI Scaling"] || "100%";
  if (themeSelect) themeSelect.innerHTML = THEMES.map(t=>`<option>${t}</option>`).join('');
  let themeKey = SETTINGS.Theme || "Blue";
  if (themeSelect) themeSelect.value = themeKey;

  if (textboxFontsize) textboxFontsize.value = SETTINGS.textbox_fontsize || DEFAULTS.textbox_fontsize;
  if (fontSelect) fontSelect.innerHTML = FONTS.map(f=>`<option>${f}</option>`).join('');
  if (fontSelect) fontSelect.value = SETTINGS.font || DEFAULTS.font;

  if (fontSizeInput) fontSizeInput.value = SETTINGS["font size"] || DEFAULTS["font size"];
  if (lineSpacingInput) lineSpacingInput.value = SETTINGS.line_spacing || DEFAULTS.line_spacing;
  if (fontWeightInput) fontWeightInput.value = SETTINGS.font_weight || DEFAULTS.font_weight;
  if (positionSelect) positionSelect.value = SETTINGS.position || DEFAULTS.position;

  if (textColorDot) textColorDot.style.color = SETTINGS.text_color || DEFAULTS.text_color;
  if (boxColorDot) boxColorDot.style.color = SETTINGS.box_color || DEFAULTS.box_color;

  if (textPaddingInput) textPaddingInput.value = SETTINGS.text_padding || DEFAULTS.text_padding;
  if (boxPaddingInput) boxPaddingInput.value = SETTINGS.box_padding || DEFAULTS.box_padding;
  if (wrapLengthInput) wrapLengthInput.value = SETTINGS.wrap_length || DEFAULTS.wrap_length;

  if (currentVersion) currentVersion.textContent = 'Current Version: 1.0.7';

  applyAppearance(SETTINGS["Apperance Mode"] || "Light");
  applyTheme(SETTINGS.Theme || "Blue");
  applyScaling(SETTINGS["UI Scaling"] || "100%");
  applyTextboxFontsize(SETTINGS.textbox_fontsize || DEFAULTS.textbox_fontsize);
  applyFont(SETTINGS.font || DEFAULTS.font);
}
function applyAppearance(mode){
  const root = document.body;
  if (mode === "System"){
    const dark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    root.setAttribute('data-theme', dark ? 'dark' : 'blue');
  } else if (mode === "Dark"){
    root.setAttribute('data-theme', 'dark');
  } else { // Light
    root.setAttribute('data-theme', SETTINGS.Theme && SETTINGS.Theme.toLowerCase().includes('green') ? 'green' : 'blue');
  }
}
function applyTheme(theme){
  // map some theme names to data-theme
  const map = {
    "Blue":"blue",
    "Dark Blue":"dark-blue",
    "Green":"green"
  };
  const t = map[theme] || (theme.toLowerCase().includes('dark') ? 'dark' : (theme.toLowerCase().includes('green') ? 'green' : 'blue'));
  document.body.setAttribute('data-theme', t);
}
function applyScaling(scaling){
  // scaling is like "100%"
  const val = parseInt(scaling.replace('%',''))/100 || 1;
  document.documentElement.style.setProperty('--ui-scale', val);
  SETTINGS["UI Scaling"] = scaling;
  saveSettings(SETTINGS);
}
function applyTextboxFontsize(sz){
  if (tdlTextarea) tdlTextarea.style.fontSize = (sz || 14) + 'px';
  saveSettings(SETTINGS);
}
function applyFont(font){
  document.documentElement.style.setProperty('--font-family', font + ", " + "var(--font-family)");
  saveSettings(SETTINGS);
}

/* settings events */
if (changeWallpaperBtn) changeWallpaperBtn.addEventListener('click', ()=> {
  // In web context we cannot open OS file picker to choose wallpaper; in pywebview you can open file dialog.
  alert("Change Wallpaper clicked. In pywebview, call the Python file dialog to select a wallpaper and pass path back.");
});
if (languageSelect) languageSelect.addEventListener('change', ()=> { SETTINGS.Language = languageSelect.value; saveSettings(SETTINGS); });
if (appearanceSelect) appearanceSelect.addEventListener('change', ()=> { SETTINGS["Apperance Mode"] = appearanceSelect.value; applyAppearance(appearanceSelect.value); saveSettings(SETTINGS); });
if (scalingSelect) scalingSelect.addEventListener('change', ()=> { SETTINGS["UI Scaling"] = scalingSelect.value; applyScaling(scalingSelect.value); });
if (themeSelect) themeSelect.addEventListener('change', ()=> { SETTINGS.Theme = themeSelect.value; applyTheme(themeSelect.value); saveSettings(SETTINGS); });
if (textboxFontsize) textboxFontsize.addEventListener('change', ()=> { SETTINGS.textbox_fontsize = parseInt(textboxFontsize.value)||14; applyTextboxFontsize(SETTINGS.textbox_fontsize); saveSettings(SETTINGS); });
if (fontSelect) fontSelect.addEventListener('change', ()=> { SETTINGS.font = fontSelect.value; applyFont(fontSelect.value); saveSettings(SETTINGS); });
if (fontSizeInput) fontSizeInput.addEventListener('change', ()=> { SETTINGS["font size"] = parseInt(fontSizeInput.value)||14; saveSettings(SETTINGS); });
if (lineSpacingInput) lineSpacingInput.addEventListener('change', ()=> { SETTINGS.line_spacing = parseFloat(lineSpacingInput.value)||1; saveSettings(SETTINGS); });
if (fontWeightInput) fontWeightInput.addEventListener('change', ()=> { SETTINGS.font_weight = parseInt(fontWeightInput.value)||0; saveSettings(SETTINGS); });
if (positionSelect) positionSelect.addEventListener('change', ()=> { SETTINGS.position = positionSelect.value; saveSettings(SETTINGS); });
if (textColorChoose) textColorChoose.addEventListener('click', ()=> { if (hiddenTextColor) hiddenTextColor.click(); });
if (hiddenTextColor) hiddenTextColor.addEventListener('change', ()=> { SETTINGS.text_color = hiddenTextColor.value; if (textColorDot) textColorDot.style.color = SETTINGS.text_color; saveSettings(SETTINGS); });
if (boxColorChoose) boxColorChoose.addEventListener('click', ()=> { if (hiddenBoxColor) hiddenBoxColor.click(); });
if (hiddenBoxColor) hiddenBoxColor.addEventListener('change', ()=> { SETTINGS.box_color = hiddenBoxColor.value; if (boxColorDot) boxColorDot.style.color = SETTINGS.box_color; saveSettings(SETTINGS); });

if (textPaddingInput) textPaddingInput.addEventListener('change', ()=> { SETTINGS.text_padding = parseInt(textPaddingInput.value)||0; saveSettings(SETTINGS); });
if (boxPaddingInput) boxPaddingInput.addEventListener('change', ()=> { SETTINGS.box_padding = parseInt(boxPaddingInput.value)||0; saveSettings(SETTINGS); });
if (wrapLengthInput) wrapLengthInput.addEventListener('change', ()=> { SETTINGS.wrap_length = parseInt(wrapLengthInput.value)||60; saveSettings(SETTINGS); });

if (checkUpdatesBtn) checkUpdatesBtn.addEventListener('click', ()=> {
  alert("Check for updates clicked. Implement actual update check in pywebview using web.run or HTTP call in your backend.");
});

if (resetSettingsBtn) resetSettingsBtn.addEventListener('click', ()=> {
  if (!confirm("Reset settings to defaults?")) return;
  SETTINGS = Object.assign({}, DEFAULTS);
  saveSettings(SETTINGS);
  populateSettingsUI();
});

/* --- initial boot --- */
function boot(){
  populateSettingsUI();
  loadHistory();
  // Plans-specific initialization intentionally removed from this file.
  renderDate();

  // wire up simple save-on-change for tdl to localstorage (so it cheap-saves)
  if (tdlTextarea) tdlTextarea.addEventListener('input', ()=> {
    // do not overwrite full history; keep current content as first segment
    localStorage.setItem(STORAGE_KEYS.history, tdlTextarea.value);
    updateHistorySize();
    if (historyText) historyText.value = localStorage.getItem(STORAGE_KEYS.history) || "";
  });

  // event: save wallpaper path on change
  if (wallpaperPath) wallpaperPath.addEventListener('change', ()=> { SETTINGS.desktop_wallpaper = wallpaperPath.value; saveSettings(SETTINGS); });

  // fill some selects with default values
  populateExtraSelects();
}

function populateExtraSelects(){
  // language options already inserted, set current
  if (languageSelect) languageSelect.value = SETTINGS.Language || DEFAULTS.Language;
  // theme options already inserted earlier
  if (themeSelect) themeSelect.value = SETTINGS.Theme || DEFAULTS.Theme;
  // font
  if (fontSelect) fontSelect.value = SETTINGS.font || DEFAULTS.font;
  // textbox font size
  if (textboxFontsize) textboxFontsize.value = SETTINGS.textbox_fontsize || DEFAULTS.textbox_fontsize;
  // text & box color dots initial
  if (textColorDot) textColorDot.style.color = SETTINGS.text_color || DEFAULTS.text_color;
  if (boxColorDot) boxColorDot.style.color = SETTINGS.box_color || DEFAULTS.box_color;
}

/* small UX: clicking current-version opens a mock check */
if (currentVersion) currentVersion.addEventListener('click', ()=> { alert("Current Version: 1.0.7"); });

/* Setup initial visible page
   NOTE: page-switching has been removed from this file.
   To enable page-switching, call initPageSwitcher([...]) with the list of page ids.
*/
boot();

/* Expose some functions for pywebview integration (optional)
   If you load this in pywebview you can call:
   window.pywebview.api.someFunction(...) to implement file save, wallpaper change etc.
*/
window.DesktopTDL = {
  getSettings: ()=> SETTINGS,
  setSettings: s => { SETTINGS = Object.assign({}, SETTINGS, s); saveSettings(SETTINGS); populateSettingsUI(); },
  getHistory: ()=> localStorage.getItem(STORAGE_KEYS.history) || "",
  setHistory: h => { localStorage.setItem(STORAGE_KEYS.history, h); loadHistory(); },
  clearHistory: ()=> { localStorage.removeItem(STORAGE_KEYS.history); loadHistory(); }
};
