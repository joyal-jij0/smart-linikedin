# LinkedIn Smart Acceptor - Chrome Extension

**Automatically accept LinkedIn connection requests based on custom keywords with humanized automation to avoid detection.**

This extension is fully private, runs locally in your browser, and uses your existing LinkedIn session. No data is sent to external servers.

---

## 📋 Table of Contents

- [Features](#-features)
- [Prerequisites](#-prerequisites)
- [Installation](#-installation)
  - [Clone the Repository](#1-clone-the-repository)
  - [Load in Chrome](#2-load-the-extension-in-chrome)
- [Quick Start](#-quick-start)
- [Usage Guide](#-usage-guide)
- [How It Works](#-how-it-works)
- [Technical Details](#-technical-details)
- [Troubleshooting](#-troubleshooting)
- [Privacy & Safety](#️-privacy--safety)
- [License](#-license)

---

## 🎯 Features

- ✅ **Smart Keyword Filtering** - Add custom keywords to automatically accept matching connection requests
- ✅ **Humanized Automation** - Random 2-7 second delays between clicks to avoid LinkedIn detection
- ✅ **Infinite Scroll Support** - Automatically processes new invitations as you scroll through your network
- ✅ **100% Private & Local** - All data stored locally in Chrome sync storage, no external servers
- ✅ **One-Click Enable/Disable** - Toggle automation on/off with a single checkbox
- ✅ **Manual Scan Option** - Manually scan and process invitations when needed
- ✅ **Zero Configuration** - Works out of the box with intelligent defaults
- ✅ **Automatic Activation** - Starts processing as soon as you navigate to LinkedIn's "My Network" page

---

## 📦 Prerequisites

Before you begin, ensure you have:

- **Google Chrome** or **Chromium-based browser** (v90+)
- **Git** installed on your system ([Download Git](https://git-scm.com/))
- **Administrator access** to install Chrome extensions (developer mode)

---

## 🔧 Installation

### Step 1: Clone the Repository

Open your terminal and run:

```bash
# Navigate to your desired directory (e.g., Desktop, Documents, or a Projects folder)
cd ~/Developer

# Clone the repository
git clone https://github.com/yourusername/smart-linkedin-acceptor.git

# Navigate into the project folder
cd smart-linkedin-acceptor
```

Or manually download the ZIP file and extract it to your preferred location.

### Step 2: Load the Extension in Chrome

1. **Open Chrome Extensions Page**

   - Open Google Chrome
   - Go to `chrome://extensions/` (or: Menu → More Tools → Extensions)
   - Enable **"Developer mode"** using the toggle in the top-right corner

2. **Load the Extension**

   - Click the **"Load unpacked"** button
   - Navigate to your cloned/downloaded `smart-linkedin-acceptor` folder
   - Click **"Select Folder"** to load the extension

3. **Verify Installation**
   - You should see "LinkedIn Smart Acceptor" in your extensions list
   - The extension icon will appear in your Chrome toolbar (top-right)
   - Click the icon to verify the popup opens correctly

---

## 🚀 Quick Start

### First Time Setup (2 minutes)

1. **Click the extension icon** in your Chrome toolbar
2. **Add your first filter**:
   - Enter a keyword (e.g., "Python", "Recruiter", "Startup")
   - Click "Add Filter"
   - Repeat for additional keywords
3. **Enable automation**:
   - Check "Enable auto-accept"
   - Leave other settings at defaults
4. **Navigate to LinkedIn**:
   - Go to https://www.linkedin.com/mynetwork/
   - The extension automatically starts scanning and accepting matching invitations

---

## 📖 Usage Guide

### Adding Filters

**Keywords to filter connection requests:**

1. Open the extension popup
2. Enter a keyword in the text field:
   - Examples: "Recruiter", "Python Developer", "CTO", "Founder", "AI Engineer"
3. Click "Add Filter"
4. Keywords appear as blue tags below the input
5. Remove filters by clicking the "×" on any tag

**Matching behavior:**

- Keywords are **case-insensitive**
- Searches profile **name** and **headline** (job title)
- Partial matches work ("Python" matches "Python Developer", "Python Enthusiast", etc.)


## 🔍 How It Works

### Processing Flow

```
1. DETECT
   └─ Scans page for LinkedIn invitation cards using DOM selectors

2. EXTRACT
   └─ Extracts profile name and headline from each card

3. MATCH
   └─ Checks if profile data contains any of your keywords

4. HUMANIZE
   └─ Waits random delay (2-7 seconds) to avoid detection

5. ACCEPT
   └─ Clicks the "Accept" button

6. MONITOR
   └─ Watches DOM for new cards via MutationObserver
   └─ Re-scans automatically when new invitations load
```

### What Gets Matched?

The extension searches within:

- **Profile Name** - First and last name of the person
- **Headline** - Current job title, position, or professional description

**Examples:**
| Filter | Matches | Doesn't Match |
|--------|---------|---------------|
| "Python" | "Senior Python Developer", "Python Engineer" | "Java Developer" |
| "Recruiter" | "Tech Recruiter", "HR Recruiter", "Recruiting Manager" | "HR Manager" |
| "Founder" | "Co-founder of...", "Founder & CEO", "Startup Founder" | "Employee" |
| "AI" | "AI Engineer", "AI/ML Specialist", "AI Research" | "Data Analyst" |


---

## 🐛 Troubleshooting

### Extension Icon Doesn't Appear

**Problem**: After loading unpacked, extension icon is not visible in toolbar

**Solutions**:

```bash
# 1. Refresh the extension
chrome://extensions/  # → Click refresh icon

# 2. Check folder path
# Ensure you selected the correct folder containing manifest.json

# 3. Re-enable the extension
chrome://extensions/  # → Toggle extension OFF and back ON

# 4. Clear Chrome cache
# Chrome Menu → Settings → Privacy and security → Clear browsing data
```

### Invitations Not Being Accepted

**Problem**: Auto-accept is enabled but invitations aren't being accepted

**Checklist**:

- [ ] Extension is enabled in `chrome://extensions/`
- [ ] You have at least one filter added
- [ ] "Enable auto-accept" checkbox is checked
- [ ] You're on `https://www.linkedin.com/mynetwork/` page (exact URL)
- [ ] Invitations are loaded (scroll down if list is empty)
- [ ] Profile names/headlines contain your filter keywords

**Debug Steps**:

```bash
# 1. Open DevTools
Press F12 (Windows/Linux) or Cmd+Option+I (Mac)

# 2. Go to Console tab

# 3. Look for messages like:
# "[LinkedIn Smart Acceptor] Found X invitation card(s)"
# "[LinkedIn Smart Acceptor] Extracted - Name: 'John', Headline: 'Python Developer'"

# 4. If no messages appear:
# - Check that content.js is loaded
# - Verify you're on the correct page
# - Try manually clicking "Scan Current Page"
```

### "No Matches Found" Even Though Cards Exist

**Problem**: Extension finds cards but doesn't match any profiles

**Solutions**:

1. **Check your filter keywords** - They must appear in name or headline
2. **Test with broad keywords** - Try "developer", "engineer", "manager"
3. **Inspect the actual profile text**:
   - On LinkedIn, hover over a name to see full headline
   - Ensure your keyword appears in that text
4. **Try manual scan first**:
   - Disable auto-accept
   - Click "Scan Current Page"
   - Check console for extracted data

### Getting LinkedIn Rate Limits

**Problem**: LinkedIn is blocking requests (too many acceptances)

**Solutions**:

1. **Increase delay between clicks**:

   - Move slider to 7-10 seconds
   - This spaces out acceptances more

2. **Take breaks**:

   - Let extension run for 1-2 minutes
   - Close LinkedIn
   - Wait 30 minutes before resuming

3. **Reduce filters**:

   - Use fewer, more selective keywords
   - This processes fewer invitations per session

4. **Monitor acceptance rate**:
   - Check your notifications for rate limit messages
   - Stop the extension if you see warnings

### Extension Stops Working After LinkedIn Update

**Problem**: Extension was working but suddenly stops finding cards

**Troubleshooting**:

1. **Reload extension**: `chrome://extensions/` → Refresh
2. **Hard refresh LinkedIn page**: Ctrl+Shift+R (Windows) or Cmd+Shift+R (Mac)
3. **Check console for errors**: F12 → Console tab
4. **Report issue**: If problem persists, LinkedIn may have changed their DOM

---

## 🛡️ Privacy & Safety

### Data Handling

| Aspect               | Details                                    |
| -------------------- | ------------------------------------------ |
| **Data Location**    | 100% stored locally in Chrome sync storage |
| **External Servers** | None - no data is sent anywhere            |
| **Network Requests** | Only to LinkedIn (standard browsing)       |
| **Data Collection**  | None - extension doesn't track usage       |
| **Third-party APIs** | None used                                  |

### Security Features

- ✅ **No authentication required** - Uses your existing LinkedIn session
- ✅ **No permissions to access other sites** - Only runs on `linkedin.com/mynetwork/*`
- ✅ **No localStorage or cookies** - Uses Chrome's secure sync storage
- ✅ **Open source** - Code is publicly auditable

### LinkedIn ToS Compliance

**What this extension DOES:**

- ✅ Accept connection requests (using LinkedIn's own UI)
- ✅ Automate clicks on existing buttons
- ✅ Process invitations you've already received

**What this extension DOES NOT do:**

- ❌ Send connection requests
- ❌ Access messages or private data
- ❌ Bypass LinkedIn's security
- ❌ Impersonate anyone
- ❌ Violate any LinkedIn policies

**Recommendation**: Review LinkedIn's Terms of Service to ensure automation aligns with your usage.

---
