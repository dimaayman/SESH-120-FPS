/* SESH 120 FPS - motion layer on GSAP + ScrollTrigger.
   Everything is progressive: without GSAP, without JS, or with reduced motion the page stays fully visible. */
(function () {
	'use strict';

	var root = document.documentElement;
	var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
	if (reduce) root.classList.add('reduce-motion');

	/* ---------- Pointer spotlight (works with or without GSAP) ---------- */
	function initSpot() {
		var cards = document.querySelectorAll('.spot');
		cards.forEach(function (card) {
			card.addEventListener('pointermove', function (e) {
				if (e.pointerType === 'touch') return;
				var r = card.getBoundingClientRect();
				card.style.setProperty('--mx', (e.clientX - r.left).toFixed(1) + 'px');
				card.style.setProperty('--my', (e.clientY - r.top).toFixed(1) + 'px');
			}, { passive: true });
		});
	}
	initSpot();

	if (reduce || !window.gsap || !window.ScrollTrigger) {
		root.classList.remove('has-motion');
		return;
	}

	var gsap = window.gsap;
	var ScrollTrigger = window.ScrollTrigger;
	gsap.registerPlugin(ScrollTrigger);
	ScrollTrigger.config({ ignoreMobileResize: true });

	root.classList.add('has-motion');

	/* ---------- Word splitter: wraps every word in .w > .wi, keeps nested markup ---------- */
	function splitWords(el) {
		var words = [];
		function walk(node) {
			var kids = Array.prototype.slice.call(node.childNodes);
			kids.forEach(function (child) {
				if (child.nodeType === 3) {
					var parts = child.nodeValue.split(/(\s+)/);
					var frag = document.createDocumentFragment();
					parts.forEach(function (part) {
						if (!part) return;
						if (/^\s+$/.test(part)) {
							frag.appendChild(document.createTextNode(' '));
							return;
						}
						var w = document.createElement('span');
						w.className = 'w';
						var wi = document.createElement('span');
						wi.className = 'wi';
						wi.textContent = part;
						w.appendChild(wi);
						frag.appendChild(w);
						words.push(wi);
					});
					node.replaceChild(frag, child);
				} else if (child.nodeType === 1) {
					walk(child);
				}
			});
		}
		walk(el);
		return words;
	}

	function init() {
		/* ---------- Scroll progress bar ---------- */
		var bar = document.getElementById('scroll-progress-bar');
		if (bar) {
			ScrollTrigger.create({
				start: 0,
				end: 'max',
				onUpdate: function (self) {
					bar.style.transform = 'scaleX(' + self.progress.toFixed(4) + ')';
				}
			});
		}

		/* ---------- Hero intro ---------- */
		var heroTitle = document.querySelector('.hero-title');
		if (heroTitle) {
			var tl = gsap.timeline({ defaults: { ease: 'expo.out' }, delay: 0.08 });
			var heroWords = heroTitle.hasAttribute('data-split') ? splitWords(heroTitle) : [];
			gsap.set('.hero-kicker', { opacity: 0, y: 14 });
			gsap.set('.hero-lead', { opacity: 0, y: 18 });
			gsap.set('.hero-actions', { opacity: 0, y: 18 });
			gsap.set('.hero-meta', { opacity: 0, y: 14 });
			gsap.set('.hero-visual', { opacity: 0, y: 46, scale: 0.955 });
			gsap.set('.spec-strip', { opacity: 0, y: 22 });
			gsap.set('.hero-title .num', { opacity: 0 });
			gsap.set('.hud', { opacity: 0, scale: 0.7, y: 10 });
			if (heroWords.length) gsap.set(heroWords, { yPercent: 118 });
			tl.to('.hero-kicker', { opacity: 1, y: 0, duration: 0.9 }, 0)
				.to('.hero-title .num', { opacity: 1, duration: 0.8 }, 0.18)
				.to(heroWords, { yPercent: 0, duration: 1.15, stagger: 0.052, ease: 'expo.out' }, 0.14)
				.to('.hero-lead', { opacity: 1, y: 0, duration: 1.0 }, 0.42)
				.to('.hero-actions', { opacity: 1, y: 0, duration: 1.0 }, 0.52)
				.to('.hero-meta', { opacity: 1, y: 0, duration: 0.9 }, 0.62)
				.to('.hero-visual', { opacity: 1, y: 0, scale: 1, duration: 1.35, ease: 'expo.out' }, 0.28)
				.to('.hud', { opacity: 1, scale: 1, y: 0, duration: 0.85, stagger: 0.09, ease: 'back.out(1.8)' }, 0.95)
				.to('.spec-strip', { opacity: 1, y: 0, duration: 0.95 }, 0.85);
		}

		/* ---------- Split headings on scroll ---------- */
		gsap.utils.toArray('[data-split]').forEach(function (el) {
			if (el.classList.contains('hero-title')) return;
			var words = splitWords(el);
			if (!words.length) return;
			gsap.fromTo(words, { yPercent: 118 }, {
				yPercent: 0,
				duration: 1.05,
				ease: 'expo.out',
				stagger: 0.04,
				scrollTrigger: { trigger: el, start: 'top 86%', once: true }
			});
		});

		/* ---------- Generic reveals ---------- */
		gsap.utils.toArray('[data-reveal]').forEach(function (el) {
			gsap.fromTo(el, { opacity: 0, y: 26 }, {
				opacity: 1,
				y: 0,
				duration: 1.0,
				ease: 'power3.out',
				scrollTrigger: { trigger: el, start: 'top 88%', once: true }
			});
		});

		gsap.utils.toArray('[data-stagger]').forEach(function (group) {
			var items = group.querySelectorAll(':scope > *');
			if (!items.length) return;
			gsap.fromTo(items, { opacity: 0, y: 30 }, {
				opacity: 1,
				y: 0,
				duration: 0.95,
				ease: 'power3.out',
				stagger: 0.09,
				scrollTrigger: { trigger: group, start: 'top 84%', once: true }
			});
		});

		/* ---------- Hero screenshot parallax + soft drift ---------- */
		var shot = document.querySelector('.hero-shot');
		if (shot) {
			gsap.to(shot, {
				yPercent: 7,
				ease: 'none',
				scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom 30%', scrub: 0.6 }
			});
		}

		/* ---------- Ticker velocity response ---------- */
		var track = document.querySelector('.ticker-track');
		if (track) {
			var ticker = gsap.to(track, { xPercent: -50, duration: 30, ease: 'none', repeat: -1 });
			ScrollTrigger.create({
				onUpdate: function (self) {
					var v = gsap.utils.clamp(-6, 6, self.getVelocity() / 420);
					ticker.timeScale(1 + Math.min(5, Math.abs(v)));
				}
			});
		}

		/* ---------- Showcase: animate image on tab change ---------- */
		document.querySelectorAll('#showcase [data-tab]').forEach(function (tab) {
			tab.addEventListener('click', function () {
				var active = document.querySelector('#showcase .stage-item.is-active img');
				if (active) gsap.fromTo(active, { scale: 1.035, opacity: 0.4 }, { scale: 1, opacity: 1, duration: 0.7, ease: 'power3.out', overwrite: true });
			});
		});

		/* ---------- FAQ accordion with height animation ---------- */
		document.querySelectorAll('.faq-item').forEach(function (item) {
			var summary = item.querySelector('summary');
			var content = item.querySelector('.faq-a');
			if (!summary || !content) return;
			content.style.overflow = 'hidden';
			if (item.open) {
				gsap.set(content, { height: 'auto', opacity: 1 });
				summary.setAttribute('aria-expanded', 'true');
			} else {
				gsap.set(content, { height: 0, opacity: 0 });
				summary.setAttribute('aria-expanded', 'false');
			}
			summary.addEventListener('click', function (e) {
				e.preventDefault();
				var isOpen = item.hasAttribute('open');
				if (isOpen) {
					summary.setAttribute('aria-expanded', 'false');
					gsap.to(content, {
						height: 0, opacity: 0, duration: 0.32, ease: 'power2.inOut',
						onComplete: function () { item.removeAttribute('open'); ScrollTrigger.refresh(); }
					});
				} else {
					item.setAttribute('open', '');
					summary.setAttribute('aria-expanded', 'true');
					gsap.fromTo(content, { height: 0, opacity: 0 }, {
						height: 'auto', opacity: 1, duration: 0.44, ease: 'power3.out',
						onComplete: function () { ScrollTrigger.refresh(); }
					});
				}
			});
		});

		/* ---------- Spec strip tiles: subtle tilt-free pop on scroll ---------- */
		ScrollTrigger.refresh();
		window.addEventListener('load', function () { ScrollTrigger.refresh(); });
	}

	try {
		if (document.readyState === 'loading') {
			document.addEventListener('DOMContentLoaded', init);
		} else {
			init();
		}
	} catch (err) {
		/* Never leave content hidden if an animation fails. */
		root.classList.remove('has-motion');
		if (window.gsap) window.gsap.set('.hero-kicker, .hero-lead, .hero-actions, .hero-meta, .hero-visual, .spec-strip, .hud, .hero-title .num, .w .wi, [data-reveal], [data-stagger] > *', { clearProps: 'all' });
	}
})();
