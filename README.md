# LinkedIn Smart Acceptor - Chrome Extension

Automatically accept LinkedIn connection requests based on custom keywords. This extension is fully private, runs locally, and uses your existing LinkedIn session.

## 🎯 Features

- **Smart Filtering**: Add keywords to filter connection requests (e.g., "Recruiter", "Python", "CTO")
- **Humanized Automation**: Configurable delays between clicks (2-7 seconds) to avoid LinkedIn's rate limiting
- **Infinite Scroll Support**: Automatically processes new invitations as you scroll
- **Local & Private**: All data stored locally in Chrome sync storage, no external servers
- **Easy Toggle**: Enable/disable automation with a single checkbox
- **Manual Scan**: One-click button to manually scan the current page
- **Zero Configuration**: Works out of the box with sensible defaults

## 📋 Installation

### Quick Setup

1. **Open Chrome Extensions Page**
   - Visit `chrome://extensions/` in your browser
   - Enable "Developer mode" (toggle in top-right corner)

2. **Load the Extension**
   - Click "Load unpacked"
   - Navigate to `/Users/joyaljijo/Developer/smart-linikedin` and select it
   - The extension should now appear in your toolbar

3. **Verify Installation**
   - You should see the "LinkedIn Smart Acceptor" icon in your Chrome toolbar
   - Click it to open the popup

## 🚀 Usage

### Step 1: Add Filters

1. Click the extension icon in your toolbar
2. Enter a keyword in the text field (e.g., "Recruiter", "Python", "Founder")
3. Click "Add Filter"
4. Repeat for multiple keywords
5. Your keywords appear as blue tags below the input

### Step 2: Configure Settings

- **Enable auto-accept**: Checkbox to toggle automation
- **Humanize clicks**: Adds random 2-7 second delays between clicks
- **Delay between clicks**: Slider to set average delay (1-10 seconds)

### Step 3: Start Automating

1. Navigate to https://www.linkedin.com/mynetwork/
2. The extension automatically starts scanning for new invitations
3. Matching profiles will be auto-accepted according to your settings
4. Or click "Scan Current Page" button for manual scanning

## 🔍 How It Works

### What Gets Matched?

The extension searches through:
- Profile name
- Headline (job title, current role)

Examples:
- Filter: "Recruiter" → Matches profiles with "Recruiter" in their headline
- Filter: "Python" → Matches profiles mentioning "Python" in name or headline
- Filter: "Founder" → Matches "Co-founder", "Founder of...", etc.

**Matching is case-insensitive and works with partial text.**

### Automation Process

1. **Scan**: Content script finds all invitation cards on the page
2. **Extract**: Gets name and headline from each card
3. **Match**: Checks if profile data contains any of your keywords
4. **Humanize**: Waits random delay (2-7 seconds)
5. **Accept**: Clicks the "Accept" button
6. **Monitor**: Watches for new invitations via MutationObserver

## ⚙️ Technical Architecture

### Files Overview

- **`manifest.json`** - Extension configuration (Manifest V3)
- **`popup.html`** - UI for settings and filter management
- **`popup.css`** - Styling matching LinkedIn's design
- **`popup.js`** - Settings UI logic and storage management
- **`content.js`** - Main automation logic (runs on LinkedIn pages)
- **`background.js`** - Service worker for persistence

### Storage

All settings saved in Chrome's `sync` storage:
```json
{
  "filters": ["Recruiter", "Python", "CTO"],
  "enableAutoAccept": true,
  "humanizeClicks": true,
  "delaySeconds": 4
}
```

Syncs across all your devices where you're logged into Chrome.

## 🛡️ Privacy & Safety

- ✅ No data is sent to external servers
- ✅ All processing happens locally in your browser
- ✅ Only accesses `linkedin.com/mynetwork/*` pages
- ✅ Uses Chrome's native storage API
- ✅ Humanized clicking (random delays) to avoid detection
- ✅ Can be disabled/reset at any time

## ⚠️ Best Practices

1. **Start Conservative**: Begin with common keywords only
2. **Monitor First**: Run with automation off, use "Scan" button to test
3. **Use Humanization**: Keep "Humanize clicks" enabled to avoid LinkedIn limits
4. **Regular Review**: Periodically check matched profiles in your network
5. **Respect LinkedIn's ToS**: This tool accepts invitations, doesn't send them

## 🐛 Troubleshooting

### Extension doesn't appear in toolbar
- Refresh the extension (`chrome://extensions/` → click refresh icon)
- Check that `manifest.json` is in the folder

### "Scan Current Page" button shows no matches
- Ensure you're on `linkedin.com/mynetwork/` page
- Wait a few seconds for page to load
- Try scrolling down to load more invitations
- Check that you have filters added

### Auto-accept not working
- Verify "Enable auto-accept" checkbox is checked
- Check that you have filters added
- Open DevTools (F12) → Console to see debug messages
- Ensure you're on the mynetwork page

### Getting LinkedIn rate limits
- Increase the delay between clicks (slider to 6-10 seconds)
- Reduce the number of filters to be more selective
- Take breaks between automation sessions

## 🔧 Advanced Configuration

To modify default behavior, edit the `popup.js` file:

```javascript
// In getSettings() function, change defaults:
const defaultSettings = {
  filters: [],
  enableAutoAccept: true,        // Auto-enable automation
  humanizeClicks: true,          // Always use delays
  delaySeconds: 4                // Default 4-second delay
};
```

## 📊 Development Notes

### Content Script Limitations
- Cannot read cross-domain data
- Can only modify DOM on LinkedIn pages
- Limited to pages matching `https://www.linkedin.com/mynetwork/*`

### LinkedIn DOM Classes
LinkedIn uses obfuscated class names. The script tries multiple selectors:
- `[data-test-id]` attributes (more stable)
- Common class patterns (`.artdeco-*`, `.mn-*`)
- Text content matching as fallback

If LinkedIn changes their DOM structure significantly, selectors may need updating.

## 🤝 Support

For issues or improvements:
1. Check the browser console (F12) for error messages
2. Verify manifest.json is valid JSON
3. Ensure all files are in the same directory
4. Try disabling/re-enabling the extension

## 📝 License

Personal use extension. Modify as needed for your workflow.

---

**Last Updated**: November 2025
**Version**: 1.0
**Compatibility**: Chrome/Edge (Manifest V3)
