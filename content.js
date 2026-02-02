// Content script for detecting text selection and showing toolbar

(function () {
    'use strict';

    let toolbar = null;
    let isEnabled = true;
    let scrollTimeout = null;
    let definitionOverlay = null;

    // Load enabled state from storage
    chrome.storage.sync.get(['enabled'], (result) => {
        isEnabled = result.enabled !== false;
    });

    // Listen for storage changes
    chrome.storage.onChanged.addListener((changes, namespace) => {
        if (namespace === 'sync' && changes.enabled) {
            isEnabled = changes.enabled.newValue;
            if (!isEnabled && toolbar) {
                hideToolbar();
            }
        }
    });

    // Listen for selection changes
    document.addEventListener('selectionchange', handleSelectionChange);

    // Hide toolbar on ESC key
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && toolbar) {
            hideToolbar();
        }
    });

    // Hide toolbar on scroll (debounced)
    window.addEventListener('scroll', () => {
        if (toolbar) {
            clearTimeout(scrollTimeout);
            scrollTimeout = setTimeout(() => {
                hideToolbar();
            }, 200);
        }
    }, true);

    // Hide toolbar on click outside
    document.addEventListener('click', (e) => {
        if (toolbar && !toolbar.contains(e.target)) {
            hideToolbar();
        }
    });

    function handleSelectionChange() {
        if (!isEnabled) return;

        const selection = window.getSelection();
        const selectedText = selection.toString().trim();

        if (selectedText.length > 3) {
            showToolbar(selection, selectedText);
        } else {
            hideToolbar();
        }
    }

    function showToolbar(selection, selectedText) {
        // Remove existing toolbar
        hideToolbar();

        // Get selection position
        const range = selection.getRangeAt(0);
        const rect = range.getBoundingClientRect();

        // Create toolbar
        toolbar = document.createElement('div');
        toolbar.className = 'sta-toolbar';
        toolbar.innerHTML = `
      <button class="sta-btn" data-action="google" title="Search on Google">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
          <path d="M12.545 10.239v3.821h5.445c-.712 2.315-2.647 3.972-5.445 3.972a6.033 6.033 0 110-12.064c1.498 0 2.866.549 3.921 1.453l2.814-2.814A9.969 9.969 0 0012.545 2C7.021 2 2.543 6.477 2.543 12s4.478 10 10.002 10c8.396 0 10.249-7.85 9.426-11.748l-9.426-.013z"/>
        </svg>
        <span>Google</span>
      </button>
      <button class="sta-btn" data-action="reddit" title="Search on Reddit">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0zm5.01 4.744c.688 0 1.25.561 1.25 1.249a1.25 1.25 0 0 1-2.498.056l-2.597-.547-.8 3.747c1.824.07 3.48.632 4.674 1.488.308-.309.73-.491 1.207-.491.968 0 1.754.786 1.754 1.754 0 .716-.435 1.333-1.01 1.614a3.111 3.111 0 0 1 .042.52c0 2.694-3.13 4.87-7.004 4.87-3.874 0-7.004-2.176-7.004-4.87 0-.183.015-.366.043-.534A1.748 1.748 0 0 1 4.028 12c0-.968.786-1.754 1.754-1.754.463 0 .898.196 1.207.49 1.207-.883 2.878-1.43 4.744-1.487l.885-4.182a.342.342 0 0 1 .14-.197.35.35 0 0 1 .238-.042l2.906.617a1.214 1.214 0 0 1 1.108-.701zM9.25 12C8.561 12 8 12.562 8 13.25c0 .687.561 1.248 1.25 1.248.687 0 1.248-.561 1.248-1.249 0-.688-.561-1.249-1.249-1.249zm5.5 0c-.687 0-1.248.561-1.248 1.25 0 .687.561 1.248 1.249 1.248.688 0 1.249-.561 1.249-1.249 0-.687-.562-1.249-1.25-1.249zm-5.466 3.99a.327.327 0 0 0-.231.094.33.33 0 0 0 0 .463c.842.842 2.484.913 2.961.913.477 0 2.105-.056 2.961-.913a.361.361 0 0 0 .029-.463.33.33 0 0 0-.464 0c-.547.533-1.684.73-2.512.73-.828 0-1.979-.196-2.512-.73a.326.326 0 0 0-.232-.095z"/>
        </svg>
        <span>Reddit</span>
      </button>
      <button class="sta-btn" data-action="copy-md" title="Copy as Markdown">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/>
          <rect x="8" y="2" width="8" height="4" rx="1" ry="1"/>
        </svg>
        <span>Copy MD</span>
      </button>
      <button class="sta-btn" data-action="define" title="Define word">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="11" cy="11" r="8"/>
          <path d="m21 21-4.35-4.35"/>
          <path d="M11 8v6"/>
          <path d="M8 11h6"/>
        </svg>
        <span>Define</span>
      </button>
      <button class="sta-btn" data-action="copy-clean" title="Copy clean text">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <rect x="9" y="9" width="13" height="13" rx="2" ry="2"/>
          <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>
        </svg>
        <span>Copy Clean</span>
      </button>
    `;

        // Add click handlers
        toolbar.querySelectorAll('.sta-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                handleAction(btn.dataset.action, selectedText);
            });
        });

        // Position toolbar
        document.body.appendChild(toolbar);
        positionToolbar(rect);

        // Animate in
        setTimeout(() => {
            toolbar.classList.add('sta-visible');
        }, 10);
    }

    function positionToolbar(rect) {
        const toolbarRect = toolbar.getBoundingClientRect();
        const padding = 20;

        // Calculate horizontal position (centered on selection)
        let left = rect.left + (rect.width / 2) - (toolbarRect.width / 2);

        // Adjust if toolbar would go off screen horizontally
        const maxLeft = window.innerWidth - toolbarRect.width - 10;
        left = Math.max(10, Math.min(left, maxLeft));

        // Calculate vertical position (prefer above selection)
        let top = rect.top - toolbarRect.height - padding;

        // If not enough space above, position below
        if (top < 10) {
            top = rect.bottom + padding;
        }

        // Apply position (fixed positioning relative to viewport)
        toolbar.style.left = `${left + window.scrollX}px`;
        toolbar.style.top = `${top + window.scrollY}px`;
    }

    function hideToolbar() {
        if (toolbar) {
            toolbar.classList.remove('sta-visible');
            setTimeout(() => {
                if (toolbar && toolbar.parentNode) {
                    toolbar.parentNode.removeChild(toolbar);
                }
                toolbar = null;
            }, 200);
        }
    }

    function handleAction(action, selectedText) {
        switch (action) {
            case 'google':
                window.open(`https://www.google.com/search?q=${encodeURIComponent(selectedText)}`, '_blank');
                break;

            case 'reddit':
                window.open(`https://www.reddit.com/search/?q=${encodeURIComponent(selectedText)}`, '_blank');
                break;

            case 'copy-md':
                const markdown = `> ${selectedText}`;
                navigator.clipboard.writeText(markdown).then(() => {
                    showNotification('Copied as Markdown!');
                }).catch(err => {
                    console.error('Failed to copy:', err);
                });
                break;

            case 'define':
                fetchDefinition(selectedText);
                break;

            case 'copy-clean':
                navigator.clipboard.writeText(selectedText).then(() => {
                    showNotification('Copied clean text!');
                }).catch(err => {
                    console.error('Failed to copy:', err);
                });
                break;
        }

        // Hide toolbar after action (except for define which shows overlay)
        if (action !== 'define') {
            hideToolbar();
        }
    }

    async function fetchDefinition(text) {
        // Get first word from selection
        const word = text.trim().split(/\s+/)[0].toLowerCase();

        try {
            const response = await fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(word)}`);

            if (response.ok) {
                const data = await response.json();
                const entry = data[0];
                const meaning = entry.meanings[0];
                const definition = meaning.definitions[0];

                showDefinitionOverlay({
                    word: entry.word,
                    phonetic: entry.phonetic || '',
                    partOfSpeech: meaning.partOfSpeech,
                    definition: definition.definition,
                    example: definition.example || ''
                });
            } else {
                showDefinitionOverlay({
                    word: word,
                    definition: 'No definition found for this word.',
                    error: true
                });
            }
        } catch (error) {
            showDefinitionOverlay({
                word: word,
                definition: `Error fetching definition: ${error.message}`,
                error: true
            });
        }
    }

    function showDefinitionOverlay(data) {
        // Remove existing overlay
        hideDefinitionOverlay();

        definitionOverlay = document.createElement('div');
        definitionOverlay.className = 'sta-definition-overlay';

        const content = `
      <div class="sta-definition-content">
        <button class="sta-definition-close">×</button>
        <div class="sta-definition-word">
          ${data.word}
          ${data.phonetic ? `<span class="sta-definition-phonetic">${data.phonetic}</span>` : ''}
        </div>
        ${data.partOfSpeech ? `<div class="sta-definition-pos">${data.partOfSpeech}</div>` : ''}
        <div class="sta-definition-text ${data.error ? 'sta-definition-error' : ''}">
          ${data.definition}
        </div>
        ${data.example ? `<div class="sta-definition-example">"${data.example}"</div>` : ''}
      </div>
    `;

        definitionOverlay.innerHTML = content;
        document.body.appendChild(definitionOverlay);

        // Add close handler
        const closeBtn = definitionOverlay.querySelector('.sta-definition-close');
        closeBtn.addEventListener('click', hideDefinitionOverlay);

        // Close on overlay click
        definitionOverlay.addEventListener('click', (e) => {
            if (e.target === definitionOverlay) {
                hideDefinitionOverlay();
            }
        });

        // Animate in
        setTimeout(() => {
            definitionOverlay.classList.add('sta-visible');
        }, 10);

        // Hide toolbar
        hideToolbar();
    }

    function hideDefinitionOverlay() {
        if (definitionOverlay) {
            definitionOverlay.classList.remove('sta-visible');
            setTimeout(() => {
                if (definitionOverlay && definitionOverlay.parentNode) {
                    definitionOverlay.parentNode.removeChild(definitionOverlay);
                }
                definitionOverlay = null;
            }, 200);
        }
    }

    function showNotification(message) {
        const notification = document.createElement('div');
        notification.className = 'sta-notification';
        notification.textContent = message;
        document.body.appendChild(notification);

        setTimeout(() => {
            notification.classList.add('sta-visible');
        }, 10);

        setTimeout(() => {
            notification.classList.remove('sta-visible');
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
            }, 200);
        }, 2000);
    }
})();
