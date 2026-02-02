// Background service worker for Selected Text Actions extension

// Initialize extension on install
chrome.runtime.onInstalled.addListener(() => {
    // Set default enabled state
    chrome.storage.sync.get(['enabled'], (result) => {
        if (result.enabled === undefined) {
            chrome.storage.sync.set({ enabled: true });
        }
    });

    // Create context menus
    createContextMenus();
});

// Create context menu items for selection actions
function createContextMenus() {
    // Remove existing menus first
    chrome.contextMenus.removeAll(() => {
        chrome.storage.sync.get(['enabled'], (result) => {
            if (result.enabled !== false) {
                // Parent menu
                chrome.contextMenus.create({
                    id: 'selected-text-actions',
                    title: 'Selected Text Actions',
                    contexts: ['selection']
                });

                // Google search
                chrome.contextMenus.create({
                    id: 'google-search',
                    parentId: 'selected-text-actions',
                    title: 'Search on Google',
                    contexts: ['selection']
                });

                // Reddit search
                chrome.contextMenus.create({
                    id: 'reddit-search',
                    parentId: 'selected-text-actions',
                    title: 'Search on Reddit',
                    contexts: ['selection']
                });

                // Copy as Markdown
                chrome.contextMenus.create({
                    id: 'copy-markdown',
                    parentId: 'selected-text-actions',
                    title: 'Copy as Markdown',
                    contexts: ['selection']
                });

                // Define word
                chrome.contextMenus.create({
                    id: 'define-word',
                    parentId: 'selected-text-actions',
                    title: 'Define',
                    contexts: ['selection']
                });

                // Copy clean text
                chrome.contextMenus.create({
                    id: 'copy-clean',
                    parentId: 'selected-text-actions',
                    title: 'Copy Clean Text',
                    contexts: ['selection']
                });
            }
        });
    });
}

// Handle context menu clicks
chrome.contextMenus.onClicked.addListener((info, tab) => {
    const selectedText = info.selectionText;

    switch (info.menuItemId) {
        case 'google-search':
            chrome.tabs.create({
                url: `https://www.google.com/search?q=${encodeURIComponent(selectedText)}`
            });
            break;

        case 'reddit-search':
            chrome.tabs.create({
                url: `https://www.reddit.com/search/?q=${encodeURIComponent(selectedText)}`
            });
            break;

        case 'copy-markdown':
            // Execute script in content page to copy as markdown
            chrome.scripting.executeScript({
                target: { tabId: tab.id },
                func: (text) => {
                    const markdown = `> ${text}`;
                    navigator.clipboard.writeText(markdown);
                },
                args: [selectedText]
            });
            break;

        case 'define-word':
            // Execute script to fetch and show definition
            chrome.scripting.executeScript({
                target: { tabId: tab.id },
                func: async (text) => {
                    const word = text.trim().split(/\s+/)[0];
                    try {
                        const response = await fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(word)}`);
                        if (response.ok) {
                            const data = await response.json();
                            const definition = data[0]?.meanings?.[0]?.definitions?.[0]?.definition || 'No definition found';
                            alert(`${word}:\n${definition}`);
                        } else {
                            alert(`Could not find definition for "${word}"`);
                        }
                    } catch (error) {
                        alert(`Error fetching definition: ${error.message}`);
                    }
                },
                args: [selectedText]
            });
            break;

        case 'copy-clean':
            // Execute script to copy clean text
            chrome.scripting.executeScript({
                target: { tabId: tab.id },
                func: (text) => {
                    navigator.clipboard.writeText(text);
                },
                args: [selectedText]
            });
            break;
    }
});

// Listen for storage changes to update context menus
chrome.storage.onChanged.addListener((changes, namespace) => {
    if (namespace === 'sync' && changes.enabled) {
        createContextMenus();
    }
});
