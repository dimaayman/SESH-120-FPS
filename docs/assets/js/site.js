/* SESH 120 FPS — site.js: navigation, showcase tabs, pager, header state. */
(function () {
	'use strict';

	function initHeader() {
		var header = document.getElementById('site-header');
		var toggle = document.getElementById('nav-toggle');
		var nav = document.getElementById('site-nav');
		if (header) {
			var onScroll = function () {
				header.classList.toggle('scrolled', window.scrollY > 12);
			};
			window.addEventListener('scroll', onScroll, { passive: true });
			onScroll();
		}
		if (!toggle || !nav) return;
		function closeNav() {
			nav.classList.remove('is-open');
			toggle.setAttribute('aria-expanded', 'false');
		}
		toggle.addEventListener('click', function () {
			var open = nav.classList.toggle('is-open');
			toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
		});
		nav.querySelectorAll('a').forEach(function (link) {
			link.addEventListener('click', closeNav);
		});
		document.addEventListener('keydown', function (e) {
			if (e.key === 'Escape') closeNav();
		});
		document.addEventListener('click', function (e) {
			if (!nav.classList.contains('is-open')) return;
			if (nav.contains(e.target) || toggle.contains(e.target)) return;
			closeNav();
		});
	}

	function initShowcase() {
		var root = document.getElementById('showcase');
		if (!root) return;
		var tabs = Array.prototype.slice.call(root.querySelectorAll('[data-tab]'));
		var stages = Array.prototype.slice.call(root.querySelectorAll('[data-stage]'));
		var caps = Array.prototype.slice.call(root.querySelectorAll('[data-cap]'));
		var counter = root.querySelector('[data-pager-count]');
		var prev = root.querySelector('[data-pager-prev]');
		var next = root.querySelector('[data-pager-next]');
		if (!tabs.length) return;
		var current = 0;

		function pad(n) {
			return (n < 10 ? '0' : '') + n;
		}

		function show(index) {
			current = ((index % tabs.length) + tabs.length) % tabs.length;
			tabs.forEach(function (tab, i) {
				var active = i === current;
				tab.classList.toggle('is-active', active);
				tab.setAttribute('aria-selected', active ? 'true' : 'false');
				tab.setAttribute('tabindex', active ? '0' : '-1');
			});
			stages.forEach(function (stage, i) {
				var active = i === current;
				stage.classList.toggle('is-active', active);
				stage.setAttribute('aria-hidden', active ? 'false' : 'true');
			});
			caps.forEach(function (cap, i) {
				cap.classList.toggle('is-active', i === current);
			});
			if (counter) counter.textContent = pad(current + 1) + ' / ' + pad(tabs.length);
		}

		tabs.forEach(function (tab, i) {
			tab.addEventListener('click', function () { show(i); });
			tab.addEventListener('keydown', function (e) {
				if (e.key === 'ArrowLeft') { show(i + 1); tabs[current].focus(); e.preventDefault(); }
				if (e.key === 'ArrowRight') { show(i - 1); tabs[current].focus(); e.preventDefault(); }
				if (e.key === 'Home') { show(0); tabs[0].focus(); e.preventDefault(); }
				if (e.key === 'End') { show(tabs.length - 1); tabs[tabs.length - 1].focus(); e.preventDefault(); }
			});
		});
		if (prev) prev.addEventListener('click', function () { show(current - 1); });
		if (next) next.addEventListener('click', function () { show(current + 1); });
		show(0);
	}

	function initBeforeAfter() {
		var root = document.getElementById('results');
		if (!root) return;
		var videos = Array.prototype.slice.call(root.querySelectorAll('video'));
		var btn = root.querySelector('[data-ba-sync]');
		if (!videos.length || !btn) return;
		var label = btn.querySelector('[data-ba-sync-label]');
		var syncing = false;
		var runToken = 0;
		var savedMuted = videos.map(function (v) { return v.muted; });

		function setLabel(on) {
			btn.setAttribute('aria-pressed', on ? 'true' : 'false');
			if (label) label.textContent = on ? 'Pause both' : 'Play both';
		}

		function stopAll() {
			runToken += 1;
			videos.forEach(function (v, i) {
				if (!v.paused) v.pause();
				v.muted = savedMuted[i];
			});
			syncing = false;
			setLabel(false);
		}

		function readyFor(v, token) {
			return new Promise(function (resolve) {
				if (v.readyState >= 3) { resolve(); return; }
				var timer = 0;
				function done() {
					v.removeEventListener('canplay', done);
					v.removeEventListener('loadeddata', done);
					clearTimeout(timer);
					resolve();
				}
				v.addEventListener('canplay', done);
				v.addEventListener('loadeddata', done);
				timer = setTimeout(done, 2500);
				try { v.preload = 'auto'; v.load(); } catch (e) { done(); }
			});
		}

		function startBoth() {
			var token = ++runToken;
			savedMuted = videos.map(function (v) { return v.muted; });
			syncing = true;
			setLabel(true);
			videos.forEach(function (v) {
				try { v.pause(); v.currentTime = 0; } catch (e) {}
				v.muted = true;
			});
			Promise.all(videos.map(function (v) { return readyFor(v, token); })).then(function () {
				if (!syncing || token !== runToken) return;
				videos.forEach(function (v) { try { v.currentTime = 0; } catch (e) {} });
				var plays = videos.map(function (v) {
					try { return v.play(); } catch (e) { return Promise.reject(e); }
				});
				Promise.all(plays).catch(function () { if (token === runToken) stopAll(); });
				setTimeout(function () {
					if (!syncing || token !== runToken) return;
					var live = videos.filter(function (v) { return !v.paused && !v.ended; });
					if (live.length !== 2) return;
					var drift = live[0].currentTime - live[1].currentTime;
					if (Math.abs(drift) > 0.06) {
						var lead = drift > 0 ? live[0] : live[1];
						live.forEach(function (v) {
							if (v !== lead) { try { v.currentTime = lead.currentTime; } catch (e) {} }
						});
					}
				}, 350);
			});
		}

		btn.addEventListener('click', function () {
			var anyPlaying = videos.some(function (v) { return !v.paused && !v.ended; });
			if (syncing || anyPlaying) { stopAll(); return; }
			startBoth();
		});

		videos.forEach(function (v) {
			v.addEventListener('play', function () {
				if (syncing) return;
				videos.forEach(function (other) {
					if (other !== v && !other.paused) other.pause();
				});
			});
			v.addEventListener('ended', function () {
				if (syncing) stopAll();
			});
			v.addEventListener('pause', function () {
				if (!syncing) return;
				if (videos.every(function (other) { return other.paused || other.ended; })) stopAll();
			});
		});
	}

	function init() {
		initHeader();
		initShowcase();
		initBeforeAfter();
	}

	if (document.readyState === 'loading') {
		document.addEventListener('DOMContentLoaded', init);
	} else {
		init();
	}
})();
