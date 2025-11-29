// LinkedIn Smart Acceptor - Content Script
// This script runs on linkedin.com/mynetwork/* pages

console.log("[LinkedIn Smart Acceptor] Content script loaded");

let isProcessing = false;
let processedInvitations = new Set();

// Run initial scan when page loads
runInitialScan();

// Initialize the MutationObserver for infinite scroll
initializeMutationObserver();

// Listen for messages from popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === "scanPage") {
    scanAndProcessInvitations().then((found) => {
      sendResponse({ found: found });
    });
    return true; // Keep message channel open for async response
  }
});

// Run initial scan after page loads
function runInitialScan() {
  // Wait for page to fully load, then scan
  const checkAndScan = () => {
    const cards = document.querySelectorAll(
      'div[role="listitem"][data-view-name="pending-invitation"], div[data-view-name="pending-invitation"]'
    );
    if (cards.length > 0) {
      console.log(
        "[LinkedIn Smart Acceptor] Initial scan triggered - found cards on page"
      );
      scanAndProcessInvitations();
    } else {
      // Retry after a short delay (LinkedIn loads content dynamically)
      setTimeout(checkAndScan, 1000);
    }
  };

  // Start checking after DOM is ready
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => {
      setTimeout(checkAndScan, 2000); // Wait 2s for LinkedIn to load content
    });
  } else {
    setTimeout(checkAndScan, 2000); // Page already loaded, wait for dynamic content
  }
}

// Initialize MutationObserver to watch for new invitations as user scrolls
function initializeMutationObserver() {
  // Wait for the main container to load
  const observer = new MutationObserver(async (mutations) => {
    // Debounce: only scan after mutations stop for 500ms
    clearTimeout(observer.timeout);
    observer.timeout = setTimeout(() => {
      if (!isProcessing) {
        scanAndProcessInvitations();
      }
    }, 500);
  });

  // Wait for the container to exist
  const checkContainer = setInterval(() => {
    const container = findInvitationContainer();
    if (container) {
      clearInterval(checkContainer);
      observer.observe(container, {
        childList: true,
        subtree: true,
        characterData: false,
        attributes: false,
      });
      console.log("[LinkedIn Smart Acceptor] Mutation observer attached");
    }
  }, 1000);
}

// Find the main invitation container
function findInvitationContainer() {
  // LinkedIn uses various container classes, try common ones
  const selectors = [
    ".mn-invitations-container",
    '[data-test-id="mn-invitations-container"]',
    ".invitations-container",
    "main",
  ];

  for (const selector of selectors) {
    const element = document.querySelector(selector);
    if (element) return element;
  }

  return null;
}

// Find all invitation cards on the page
function findInvitationCards() {
  // LinkedIn invitation cards - try multiple selectors based on actual DOM
  // Primary selector: role="listitem" with data-view-name="pending-invitation"
  const selectors = [
    'div[role="listitem"][data-view-name="pending-invitation"]',
    'li[data-view-name="pending-invitation"]',
    'div[data-view-name="pending-invitation"]',
    '[data-test-id="invitation-card"]',
    ".mn-invitation-card",
    'li[data-test-id*="invitation"]',
    'div[class*="invitation-card"]',
    'article[class*="invitation"]',
  ];

  for (const selector of selectors) {
    const cards = document.querySelectorAll(selector);
    if (cards.length > 0) {
      console.log(
        `[LinkedIn Smart Acceptor] Found ${cards.length} cards with selector: ${selector}`
      );
      // Filter to only invitation cards (not other types of cards)
      const filtered = Array.from(cards).filter((card) => {
        const text = card.innerText.toLowerCase();
        return (
          text.includes("accept") ||
          text.includes("ignore") ||
          text.includes("pending")
        );
      });

      if (filtered.length > 0) {
        console.log(
          `[LinkedIn Smart Acceptor] Filtered to ${filtered.length} invitation cards`
        );
        return filtered;
      }
    }
  }

  // Fallback: Look for elements containing Accept buttons in mynetwork context
  console.log(
    "[LinkedIn Smart Acceptor] Trying fallback: searching for elements with Accept buttons"
  );
  const acceptButtons = document.querySelectorAll(
    'button[aria-label*="Accept"], button[aria-label*="accept"]'
  );

  if (acceptButtons.length > 0) {
    console.log(
      `[LinkedIn Smart Acceptor] Found ${acceptButtons.length} Accept buttons`
    );
    // Get the parent card elements
    const cards = Array.from(acceptButtons)
      .map((btn) => {
        // Walk up the DOM to find the card container
        let parent = btn.parentElement;
        for (let i = 0; i < 10; i++) {
          if (!parent) break;
          const text = parent.innerText;
          if (text && text.includes("Accept") && text.length < 1000) {
            return parent;
          }
          parent = parent.parentElement;
        }
        return null;
      })
      .filter((card) => card !== null);

    if (cards.length > 0) {
      console.log(
        `[LinkedIn Smart Acceptor] Found ${cards.length} cards via Accept button fallback`
      );
      return cards;
    }
  }

  console.warn("[LinkedIn Smart Acceptor] No invitation cards found");
  return [];
}

// Extract profile data from invitation card
function extractProfileData(card) {
  try {
    // Get the name from strong tag (appears as "Pulkit Garg" in the actual DOM)
    let name = "";
    const strongElement = card.querySelector("strong");
    if (strongElement && strongElement.innerText) {
      name = strongElement.innerText.trim();
    }

    // Fallback: look for LinkedIn profile link
    if (!name) {
      const link = card.querySelector("a[href*='/in/']");
      if (link && link.innerText && link.innerText.length < 100) {
        name = link.innerText.trim();
      }
    }

    // Get the headline/position from paragraph tags
    // In the actual DOM, the second paragraph contains the headline like "ML and Python Developer | AI Enthusiast"
    let headline = "";
    const paragraphs = card.querySelectorAll("p");
    if (paragraphs.length >= 2) {
      // The second paragraph (index 1) usually contains the headline
      headline = paragraphs[1].innerText.trim();
    }

    // If that didn't work, try to get any paragraph that isn't the connection text
    if (!headline) {
      for (const p of paragraphs) {
        const text = p.innerText.trim();
        // Skip the first descriptive paragraph
        if (
          !text.includes("inviting you to connect") &&
          !text.includes("mutual connection") &&
          !text.includes("Today") &&
          text.length > 5 &&
          text.length < 300
        ) {
          headline = text;
          break;
        }
      }
    }

    console.log(
      `[LinkedIn Smart Acceptor] Extracted - Name: "${name}", Headline: "${headline}"`
    );
    return { name, headline, card };
  } catch (error) {
    console.error(
      "[LinkedIn Smart Acceptor] Error extracting profile data:",
      error
    );
    return null;
  }
}

// Find the accept button for a specific invitation card
function findAcceptButton(card) {
  // Try multiple selectors for the accept button
  const buttonSelectors = [
    'button[aria-label*="Accept"]',
    'button[aria-label*="accept"]',
    'button[data-test-id*="invitation-action-accept"]',
    'button:has-text("Accept")',
  ];

  for (const selector of buttonSelectors) {
    let buttons;
    if (selector.includes(":has-text")) {
      buttons = card.querySelectorAll("button");
      for (const btn of buttons) {
        if (btn.innerText.toLowerCase().includes("accept")) {
          return btn;
        }
      }
    } else {
      const button = card.querySelector(selector);
      if (button) return button;
    }
  }

  // Fallback: find any button that says "Accept"
  const allButtons = card.querySelectorAll("button");
  for (const btn of allButtons) {
    if (
      btn.innerText.toLowerCase().includes("accept") &&
      !btn.innerText.toLowerCase().includes("ignore")
    ) {
      return btn;
    }
  }

  return null;
}

// Main function to scan and process invitations
async function scanAndProcessInvitations() {
  if (isProcessing) return 0;

  try {
    isProcessing = true;

    // Get settings from storage
    const settings = await new Promise((resolve) => {
      chrome.storage.sync.get("settings", (data) => {
        resolve(
          data.settings || {
            filters: [],
            enableAutoAccept: true,
            humanizeClicks: true,
            delaySeconds: 4,
          }
        );
      });
    });

    if (
      !settings.enableAutoAccept ||
      !settings.filters ||
      settings.filters.length === 0
    ) {
      isProcessing = false;
      return 0;
    }

    const cards = findInvitationCards();
    console.log(
      `[LinkedIn Smart Acceptor] Found ${cards.length} invitation card(s)`
    );

    let matchedCount = 0;

    for (const card of cards) {
      // Skip if already processed
      const cardId = card.innerText.substring(0, 50); // Use first 50 chars as unique ID
      if (processedInvitations.has(cardId)) continue;

      const profileData = extractProfileData(card);
      if (!profileData) continue;

      const { name, headline } = profileData;
      const combinedText = `${name} ${headline}`.toLowerCase();

      // Check if any filter matches
      const isMatch = settings.filters.some((keyword) =>
        combinedText.includes(keyword.toLowerCase())
      );

      if (isMatch) {
        console.log(
          `[LinkedIn Smart Acceptor] Match found: ${name} - ${headline}`
        );

        const acceptButton = findAcceptButton(card);
        if (acceptButton) {
          // Mark as processed
          processedInvitations.add(cardId);
          matchedCount++;

          // Calculate delay
          let delay = settings.delaySeconds * 1000;
          if (settings.humanizeClicks) {
            delay = Math.random() * 5000 + 2000; // 2-7 seconds
          }

          // Humanize: wait before clicking
          await new Promise((resolve) => setTimeout(resolve, delay));

          // Click the button
          acceptButton.click();
          console.log(`[LinkedIn Smart Acceptor] Accepted: ${name}`);

          // Small delay between clicks
          await new Promise((resolve) => setTimeout(resolve, 500));
        }
      }
    }

    console.log(
      `[LinkedIn Smart Acceptor] Processed ${matchedCount} matching invitation(s)`
    );
    isProcessing = false;
    return matchedCount;
  } catch (error) {
    console.error("[LinkedIn Smart Smart Acceptor] Error during scan:", error);
    isProcessing = false;
    return 0;
  }
}

// AUTO-SCAN: Watch for new invitation cards being added to the DOM
const observer = new MutationObserver((mutations) => {
  // Debounce: only scan after 500ms of no mutations
  clearTimeout(window.scanTimeout);
  window.scanTimeout = setTimeout(() => {
    console.log(
      "[LinkedIn Smart Acceptor] New cards detected via scroll, rescanning..."
    );
    scanAndProcessInvitations();
  }, 500);
});

// Start observing the main feed container for changes
const feedContainer = document.querySelector("main") || document.body;
observer.observe(feedContainer, {
  childList: true,
  subtree: true,
  attributes: false,
});

console.log("[LinkedIn Smart Acceptor] Auto-scan watcher activated");

// Periodically scan if auto-accept is enabled
setInterval(async () => {
  const data = await new Promise((resolve) => {
    chrome.storage.sync.get("settings", (d) => resolve(d));
  });

  const settings = data.settings || { enableAutoAccept: true };
  if (settings.enableAutoAccept && !isProcessing) {
    await scanAndProcessInvitations();
  }
}, 30000); // Check every 30 seconds

console.log("[LinkedIn Smart Acceptor] Ready and waiting for invitations");
