/* SESH 120 FPS — site.js: fills version/size/links from the signed update feed. */
(function () {
	'use strict';

	function formatSize(bytes) {
		if (typeof bytes !== 'number' || !isFinite(bytes) || bytes <= 0) return '';
		var mb = bytes / 1048576;
		return (mb >= 100 ? mb.toFixed(0) : mb.toFixed(1)) + ' MB';
	}

	function formatDate(iso) {
		if (!iso) return '';
		try {
			var d = new Date(iso);
			if (isNaN(d.getTime())) return String(iso).slice(0, 10);
			return new Intl.DateTimeFormat('en-US', { year: 'numeric', month: 'short', day: 'numeric' }).format(d);
		} catch (e) {
			return String(iso).slice(0, 10);
		}
	}

	function setText(selector, value) {
		if (!value) return;
		document.querySelectorAll(selector).forEach(function (el) { el.textContent = value; });
	}

	function applyFeed(feed) {
		if (!feed || !feed.version || !feed.assets) return;
		var asset = feed.assets['win-x64'];
		var zip = feed.portable_zip;
		if (!asset || !zip || !zip.url) return;

		document.querySelectorAll('[data-download="zip"]').forEach(function (a) {
			a.href = zip.url;
			a.setAttribute('data-version', feed.version);
		});
		document.querySelectorAll('[data-download="exe"]').forEach(function (a) {
			a.href = asset.url;
			a.setAttribute('data-version', feed.version);
		});
		setText('[data-bind="version"]', 'v' + feed.version);
		setText('[data-bind="zip-size"]', formatSize(zip.size));
		setText('[data-bind="exe-size"]', formatSize(asset.size));
		setText('[data-bind="published"]', formatDate(feed.published_at));
		if (zip.sha256) setText('[data-bind="sha"]', String(zip.sha256).slice(0, 16) + '…');

		var notes = (feed.notes || '').split(/\r?\n/).map(function (line) {
			return line.replace(/^\s*[•\-\*]\s*/, '').trim();
		}).filter(Boolean);
		var notesEl = document.querySelector('[data-bind="notes"]');
		if (notesEl && notes.length) {
			notesEl.innerHTML = '';
			notes.forEach(function (line) {
				var li = document.createElement('li');
				li.textContent = line;
				notesEl.appendChild(li);
			});
		}
	}

	function loadFeed() {
		if (!window.fetch) return;
		fetch('updates/latest.json', { cache: 'no-store' })
			.then(function (res) { if (!res.ok) throw new Error('HTTP ' + res.status); return res.json(); })
			.then(applyFeed)
			.catch(function () { /* keep the static fallbacks baked into index.html */ });
	}

	if (document.readyState === 'loading') {
		document.addEventListener('DOMContentLoaded', loadFeed);
	} else {
		loadFeed();
	}
})();
