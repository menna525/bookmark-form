// script.js for Bookmarker
(function () {
    const form = document.getElementById('bookmark-form');
    const siteNameEl = document.getElementById('site-name');
    const siteUrlEl = document.getElementById('site-url');
    const bookmarksListEl = document.getElementById('bookmarks-list');
    const emptyMsg = document.getElementById('empty-msg');
    const clearBtn = document.getElementById('clear-btn');

    const STORAGE_KEY = 'bookmarks_v1';

    // initial load
    document.addEventListener('DOMContentLoaded', buildBookmarks);
    form.addEventListener('submit', onSubmit);
    clearBtn.addEventListener('click', clearAllBookmarks);

    function onSubmit(e) {
        e.preventDefault();
        const name = siteNameEl.value.trim();
        let url = siteUrlEl.value.trim();

        if (!validate(name, url)) return;

        if (!/^https?:\/\//i.test(url)) {
            url = 'https://' + url;
        }

        const bookmark = {
            id: Date.now().toString(),
            name,
            url
        };

        const bookmarks = fetchBookmarks();
        bookmarks.push(bookmark);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(bookmarks));

        form.reset();
        siteNameEl.focus();
        buildBookmarks();
    }

    function validate(name, url) {
        if (!name || !url) {
            alert('يرجى ملء الاسم و الرابط.');
            return false;
        }

        // simple URL regex
        const pattern = new RegExp('^(https?:\\/\\/)?' + // protocol
            '(([\\da-z.-]+)\\.([a-z.]{2,6})|' + // domain name
            '((\\d{1,3}\\.){3}\\d{1,3}))' + // OR ip (v4) address
            '(\\:\\d+)?(\\/[-a-z\\d%_.~+]*)*' + // port and path
            '(\\?[;&a-z\\d%_.~+=-]*)?' + // query string
            '(\\#[-a-z\\d_]*)?$', 'i');
        if (!pattern.test(url)) {
            const tryAdd = confirm('الرابط يبدو غير صالح. هل تريدني أضيف https:// أو تتأكد من الرابط؟ اضغط موافق لإضافة https:// تلقائياً.');
            if (tryAdd) {
                return true;
            }
            return false;
        }
        return true;
    }

    function fetchBookmarks() {
        const data = localStorage.getItem(STORAGE_KEY);
        try {
            return data ? JSON.parse(data) : [];
        } catch (err) {
            console.error('Failed to parse bookmarks from storage, resetting.', err);
            localStorage.removeItem(STORAGE_KEY);
            return [];
        }
    }

    function buildBookmarks() {
        const bookmarks = fetchBookmarks();
        bookmarksListEl.innerHTML = '';

        if (bookmarks.length === 0) {
            emptyMsg.style.display = 'block';
            return;
        } else {
            emptyMsg.style.display = 'none';
        }

        bookmarks.slice().reverse().forEach(bookmark => {
            const el = document.createElement('div');
            el.className = 'bookmark';

            const meta = document.createElement('div');
            meta.className = 'meta';

            const favicon = document.createElement('div');
            favicon.className = 'favicon';
            favicon.textContent = faviconText(bookmark.name);

            const info = document.createElement('div');
            info.className = 'info';

            const title = document.createElement('div');
            title.className = 'title';
            title.textContent = bookmark.name;

            const url = document.createElement('div');
            url.className = 'url';
            url.textContent = simplifyUrl(bookmark.url);

            info.appendChild(title);
            info.appendChild(url);
            meta.appendChild(favicon);
            meta.appendChild(info);

            const actions = document.createElement('div');
            actions.className = 'actions';

            const visitBtn = document.createElement('button');
            visitBtn.className = 'action-btn visit';
            visitBtn.textContent = 'Visit';
            visitBtn.title = 'Open link in new tab';
            visitBtn.addEventListener('click', () => {
                window.open(bookmark.url, '_blank');
            });

            const deleteBtn = document.createElement('button');
            deleteBtn.className = 'action-btn delete';
            deleteBtn.textContent = 'Delete';
            deleteBtn.addEventListener('click', () => {
                if (confirm(`هل أنت متأكد من حذف"${bookmark.name}"؟`)) {
                    removeBookmark(bookmark.id);
                }
            });

            actions.appendChild(visitBtn);
            actions.appendChild(deleteBtn);

            el.appendChild(meta);
            el.appendChild(actions);

            bookmarksListEl.appendChild(el);
        });
    }

    function faviconText(name) {
        if (!name) return 'W';
        const parts = name.trim().split(/\s+/);
        if (parts.length === 1) return (parts[0][0] || 'W').toUpperCase();
        return (parts[0][0] + (parts[1][0] || '')).toUpperCase();
    }

    function simplifyUrl(u) {
        try {
            const url = new URL(u.startsWith('http') ? u : 'https://' + u);
            return url.hostname + (url.pathname === '/' ? '' : url.pathname);
        } catch (e) {
            return u;
        }
    }

    function removeBookmark(id) {
        const bookmarks = fetchBookmarks().filter(b => b.id !== id);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(bookmarks));
        buildBookmarks();
    }

    function clearAllBookmarks() {
        if (confirm('Delete All ?')) {
            localStorage.removeItem(STORAGE_KEY);
            buildBookmarks();
        }
    }

})();
