// LinkedIn Smart Acceptor - Service Worker (Background Script)
// Handles initialization and persists settings

console.log("[LinkedIn Smart Acceptor] Service Worker initialized");

// Initialize default settings when extension is installed
chrome.runtime.onInstalled.addListener(async () => {
  console.log("[LinkedIn Smart Acceptor] Extension installed");

  const defaultSettings = {
    filters: [],
    enableAutoAccept: true,
    humanizeClicks: true,
    delaySeconds: 4,
  };

  const data = await chrome.storage.sync.get("settings");
  if (!data.settings) {
    await chrome.storage.sync.set({ settings: defaultSettings });
    console.log("[LinkedIn Smart Acceptor] Default settings initialized");
  }
});

// Listen for updates to storage
chrome.storage.onChanged.addListener((changes, areaName) => {
  if (areaName === "sync" && changes.settings) {
    console.log(
      "[LinkedIn Smart Acceptor] Settings updated:",
      changes.settings.newValue
    );
  }
});
