// ==UserScript==
// @name        youtube-no-suggestions
// @description Remove all YouTube video suggestions (sidebar, homepage, end screen)
// @version     1.4
// @match       *://*.youtube.com/*
// @updateURL   https://raw.githubusercontent.com/dylan-chong/userscripts/main/youtube-no-suggestions.user.js
// @downloadURL https://raw.githubusercontent.com/dylan-chong/userscripts/main/youtube-no-suggestions.user.js
// ==/UserScript==

(function () {
    // Run once per window (e.g. bundle + individual install).
    var loaded = window.__userscriptsLoaded = window.__userscriptsLoaded || {};
    if (loaded['youtube-no-suggestions']) return;
    loaded['youtube-no-suggestions'] = true;

    // YouTube Music's home page is wanted; only the main site's homepage feed is blocked.
    const isMusic = window.location.hostname === 'music.youtube.com';

    function isMainHomepage() {
        return !isMusic && (window.location.pathname === '/' || window.location.pathname === '/feed');
    }

    function hideSuggestions() {
        document.querySelectorAll(
            [
                'ytd-watch-next-secondary-results-renderer',
                '#related',
                '.ytp-endscreen-content',
                'ytd-compact-video-renderer',
                'yt-lockup-view-model',
                'ytm-related-video-list-renderer',
                'ytm-item-section-renderer[section-identifier="related-items"]',
            ].join(', ')
        ).forEach(function (el) {
            el.style.display = 'none';
        });

        if (isMainHomepage()) {
            const grid = document.querySelector('ytd-rich-grid-renderer, ytd-two-column-browse-results-renderer');
            if (grid) {
                grid.style.display = 'none';
            }
        }
    }

    function redirectHomepage() {
        if (isMainHomepage()) {
            window.location.replace('https://www.youtube.com/feed/subscriptions');
        }
    }

    redirectHomepage();
    setInterval(hideSuggestions, 500);
})();
