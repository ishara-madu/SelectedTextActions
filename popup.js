// Popup script for managing extension settings

document.addEventListener('DOMContentLoaded', () => {
    const enableToggle = document.getElementById('enableToggle');

    // Load current state
    chrome.storage.sync.get(['enabled'], (result) => {
        enableToggle.checked = result.enabled !== false;
    });

    // Handle toggle changes
    enableToggle.addEventListener('change', () => {
        const enabled = enableToggle.checked;
        chrome.storage.sync.set({ enabled }, () => {
            console.log('Extension enabled state:', enabled);
        });
    });
});
