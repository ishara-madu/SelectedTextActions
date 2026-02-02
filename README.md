# Selected Text Actions - Chrome Extension

A powerful Chrome extension (Manifest V3) that shows a floating mini-toolbar when you select text on any webpage. Get instant access to search, copy, and define actions without leaving the page!

## ✨ Features

- 🔍 **Quick Search**: Search selected text on Google or Reddit with one click
- 📋 **Smart Copy**: Copy as Markdown quote or clean plain text
- 📖 **Instant Definitions**: Look up word definitions using a free dictionary API
- ⚡ **Context Menu**: Right-click fallback for all actions
- 🎨 **Beautiful UI**: Dark/light mode support following system preferences
- ⌨️ **Keyboard Shortcuts**: Press ESC to dismiss toolbar
- 🎯 **Smart Positioning**: Toolbar positions itself above or below selection, avoiding screen edges

## 🚀 Installation

### Load as Unpacked Extension

1. Download or clone this repository to your computer
2. Open Chrome and navigate to `chrome://extensions/`
3. Enable **Developer mode** (toggle in the top-right corner)
4. Click **Load unpacked**
5. Select the `SelectedTextActions` folder
6. The extension is now installed! Look for the icon in your toolbar

## 📖 How to Use

1. **Select text** on any webpage (must be at least 4 characters)
2. A floating toolbar will appear above or below your selection
3. Click any action button:
   - **Google**: Search the selected text on Google
   - **Reddit**: Search on Reddit
   - **Copy MD**: Copy text as a Markdown quote (`> text`)
   - **Define**: Look up the definition of the first word
   - **Copy Clean**: Copy plain text without formatting
4. The toolbar disappears when you:
   - Press **ESC**
   - Click outside the toolbar
   - Scroll the page
   - Clear the selection

### Context Menu Alternative

Right-click on selected text and choose **Selected Text Actions** from the context menu to access the same actions.

### Enable/Disable Extension

Click the extension icon in Chrome's toolbar to open the popup and toggle the extension on/off.

## 🛠️ Technical Details

### File Structure

```
SelectedTextActions/
├── manifest.json          # Extension configuration (Manifest V3)
├── background.js          # Service worker for context menus
├── content.js            # Selection detection and toolbar logic
├── styles.css            # Toolbar and overlay styling
├── popup.html            # Extension popup interface
├── popup.js              # Popup toggle logic
├── popup.css             # Popup styling
└── icons/                # Extension icons
    ├── icon16.png
    ├── icon48.png
    └── icon128.png
```

### Permissions

- `activeTab` - Access current tab for text selection
- `scripting` - Inject content scripts
- `storage` - Save enable/disable state
- `contextMenus` - Add right-click menu items
- `<all_urls>` - Work on all websites

### APIs Used

- **Selection API**: Detect text selection via `selectionchange` events
- **Clipboard API**: Copy text using `navigator.clipboard.writeText()`
- **Dictionary API**: Free definitions from [dictionaryapi.dev](https://dictionaryapi.dev)
- **Chrome Storage**: Persist user preferences via `chrome.storage.sync`
- **Chrome Context Menus**: Right-click menu fallback

## 🎨 Design Features

- **Responsive Positioning**: Automatically positions above/below selection and adjusts for screen edges
- **Dark/Light Mode**: Follows system preferences using `prefers-color-scheme`
- **Smooth Animations**: Fade-in/fade-out transitions for polished UX
- **High Contrast**: Readable on any background with semi-transparent backdrop
- **Modern UI**: Rounded corners, shadows, and glassmorphism effects

## 🧪 Testing

The extension has been tested with:
- Text selection via mouse and keyboard
- Various websites (Wikipedia, Google, news sites, etc.)
- Different screen sizes and positions
- Dark and light system themes
- Multiple iframes (via `all_frames: true`)

## 🐛 Troubleshooting

**Toolbar doesn't appear:**
- Make sure you've selected more than 3 characters
- Check that the extension is enabled in the popup
- Verify the extension is active in `chrome://extensions/`

**Definition lookup fails:**
- Requires internet connection
- Some words may not be in the dictionary
- Non-English words are not supported

**Copy actions don't work:**
- Requires secure context (HTTPS or localhost)
- Check browser clipboard permissions

## 📝 License

This extension is free to use and modify for personal or commercial projects.

## 🤝 Contributing

Feel free to fork, modify, and improve this extension! Suggestions and bug reports are welcome.

---

**Made with ❤️ for productivity**
