// DOM Elements
const keywordInput = document.getElementById("keywordInput");
const addBtn = document.getElementById("addBtn");
const filtersList = document.getElementById("filtersList");
const enableAutoAccept = document.getElementById("enableAutoAccept");
const humanizeClicks = document.getElementById("humanizeClicks");
const delaySlider = document.getElementById("delaySlider");
const delayValue = document.getElementById("delayValue");
const scanBtn = document.getElementById("scanBtn");
const resetBtn = document.getElementById("resetBtn");
const statusMessage = document.getElementById("status");

// Initialize UI on popup load
document.addEventListener("DOMContentLoaded", initializeUI);

async function initializeUI() {
  const settings = await getSettings();

  // Load filters
  if (settings.filters && settings.filters.length > 0) {
    settings.filters.forEach((filter) => renderFilter(filter));
  }

  // Load settings
  enableAutoAccept.checked = settings.enableAutoAccept !== false;
  humanizeClicks.checked = settings.humanizeClicks !== false;
  delaySlider.value = settings.delaySeconds || 4;
  updateDelayDisplay();
}

// Add filter event listeners
addBtn.addEventListener("click", addFilter);
keywordInput.addEventListener("keypress", (e) => {
  if (e.key === "Enter") addFilter();
});

delaySlider.addEventListener("input", updateDelayDisplay);
enableAutoAccept.addEventListener("change", saveSettings);
humanizeClicks.addEventListener("change", saveSettings);
delaySlider.addEventListener("change", saveSettings);

scanBtn.addEventListener("click", scanCurrentPage);
resetBtn.addEventListener("click", resetAll);

async function addFilter() {
  const keyword = keywordInput.value.trim();

  if (!keyword) {
    showStatus("Please enter a keyword", "error");
    return;
  }

  const settings = await getSettings();
  if (settings.filters.includes(keyword)) {
    showStatus("This filter already exists", "error");
    return;
  }

  settings.filters.push(keyword);
  await chrome.storage.sync.set({ settings });

  renderFilter(keyword);
  keywordInput.value = "";
  showStatus("Filter added successfully", "success");
}

async function removeFilter(keyword) {
  const settings = await getSettings();
  settings.filters = settings.filters.filter((f) => f !== keyword);
  await chrome.storage.sync.set({ settings });

  filtersList.innerHTML = "";
  settings.filters.forEach((filter) => renderFilter(filter));
  showStatus("Filter removed", "info");
}

function renderFilter(keyword) {
  const tag = document.createElement("div");
  tag.className = "filter-tag";

  const text = document.createElement("span");
  text.textContent = keyword;

  const removeBtn = document.createElement("button");
  removeBtn.textContent = "×";
  removeBtn.addEventListener("click", () => removeFilter(keyword));

  tag.appendChild(text);
  tag.appendChild(removeBtn);
  filtersList.appendChild(tag);
}

function updateDelayDisplay() {
  delayValue.textContent = delaySlider.value;
}

async function saveSettings() {
  const settings = await getSettings();
  settings.enableAutoAccept = enableAutoAccept.checked;
  settings.humanizeClicks = humanizeClicks.checked;
  settings.delaySeconds = parseInt(delaySlider.value);

  await chrome.storage.sync.set({ settings });
  showStatus("Settings saved", "success");
}

async function scanCurrentPage() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

  if (!tab.url.includes("linkedin.com/mynetwork")) {
    showStatus("Please navigate to LinkedIn mynetwork page", "error");
    return;
  }

  showStatus("Scanning page...", "info");

  chrome.tabs.sendMessage(tab.id, { action: "scanPage" }, (response) => {
    if (response && response.found > 0) {
      showStatus(`Found ${response.found} matching connection(s)`, "success");
    } else {
      showStatus("No matching connections found", "info");
    }
  });
}

async function resetAll() {
  if (confirm("Are you sure you want to reset all filters and settings?")) {
    const defaultSettings = {
      filters: [],
      enableAutoAccept: true,
      humanizeClicks: true,
      delaySeconds: 4,
    };

    await chrome.storage.sync.set({ settings: defaultSettings });

    filtersList.innerHTML = "";
    enableAutoAccept.checked = true;
    humanizeClicks.checked = true;
    delaySlider.value = 4;
    updateDelayDisplay();

    showStatus("All settings reset", "success");
  }
}

function showStatus(message, type) {
  statusMessage.textContent = message;
  statusMessage.className = `status-message show ${type}`;

  setTimeout(() => {
    statusMessage.classList.remove("show");
  }, 4000);
}

async function getSettings() {
  const data = await chrome.storage.sync.get("settings");
  return (
    data.settings || {
      filters: [],
      enableAutoAccept: true,
      humanizeClicks: true,
      delaySeconds: 4,
    }
  );
}
