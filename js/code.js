// /c:/Users/crata/Desktop/githarjoitus/js/code.js
// Basic JavaScript to complement index.html

(() => {
    'use strict';

    // Helpers
    const $ = (sel, ctx = document) => ctx.querySelector(sel);
    const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));
    const on = (el, ev, fn) => el && el.addEventListener(ev, fn);

    // DOM ready
    on(document, 'DOMContentLoaded', init);

    function init() {
        initMenu();
        initSmoothScroll();
        initThemeToggle();
        initContactForm();
        initFetchExample();
    }

    // Mobile menu toggle (expects #menu-btn and #nav)
    function initMenu() {
        const btn = $('#menu-btn');
        const nav = $('#nav');
        if (!btn || !nav) return;
        on(btn, 'click', () => {
            const expanded = btn.getAttribute('aria-expanded') === 'true';
            btn.setAttribute('aria-expanded', String(!expanded));
            nav.classList.toggle('open');
        });
        // close menu when clicking outside
        on(document, 'click', (e) => {
            if (!nav.classList.contains('open')) return;
            if (!nav.contains(e.target) && e.target !== btn) {
                nav.classList.remove('open');
                btn.setAttribute('aria-expanded', 'false');
            }
        });
    }

    // Smooth scroll for anchor links
    function initSmoothScroll() {
        on(document, 'click', (e) => {
            const a = e.target.closest('a[href^="#"]');
            if (!a) return;
            const id = a.getAttribute('href').slice(1);
            const target = document.getElementById(id);
            if (target) {
                e.preventDefault();
                target.scrollIntoView({ behavior: 'smooth', block: 'start' });
                history.replaceState(null, '', `#${id}`);
            }
        });
    }

    // Theme toggle with localStorage (expects #theme-toggle)
    function initThemeToggle() {
        const btn = $('#theme-toggle');
        if (!btn) return;
        const root = document.documentElement;
        const KEY = 'site-theme';
        const saved = localStorage.getItem(KEY) || 'light';
        setTheme(saved);

        on(btn, 'click', () => {
            setTheme(root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
        });

        function setTheme(name) {
            root.setAttribute('data-theme', name);
            localStorage.setItem(KEY, name);
            btn.setAttribute('aria-pressed', String(name === 'dark'));
        }
    }

    // Simple contact form validation (expects form#contact with inputs name,email,message and .error spans)
    function initContactForm() {
        const form = $('#contact');
        if (!form) return;
        on(form, 'submit', (e) => {
            e.preventDefault();
            clearErrors(form);
            const name = form.querySelector('[name="name"]');
            const email = form.querySelector('[name="email"]');
            const message = form.querySelector('[name="message"]');
            let valid = true;

            if (!name || name.value.trim().length < 2) {
                showError(name, 'Please enter your name (2+ chars).');
                valid = false;
            }
            if (!email || !/^\S+@\S+\.\S+$/.test(email.value)) {
                showError(email, 'Please enter a valid email.');
                valid = false;
            }
            if (!message || message.value.trim().length < 5) {
                showError(message, 'Message is too short (5+ chars).');
                valid = false;
            }

            if (!valid) return;

            // Example: simulate send
            submitFake(form).then(() => {
                form.reset();
                showFormMessage(form, 'Message sent.', 'success');
            }).catch(() => {
                showFormMessage(form, 'Failed to send. Try again.', 'error');
            });
        });

        function showError(input, text) {
            if (!input) return;
            let el = input.parentElement.querySelector('.error');
            if (!el) {
                el = document.createElement('div');
                el.className = 'error';
                input.parentElement.appendChild(el);
            }
            el.textContent = text;
            input.setAttribute('aria-invalid', 'true');
        }
        function clearErrors(form) {
            $$('.error', form).forEach(el => el.remove());
            $$('input,textarea', form).forEach(i => i.removeAttribute('aria-invalid'));
            const msg = $('.form-message', form);
            if (msg) msg.remove();
        }
        function showFormMessage(form, text, cls) {
            const d = document.createElement('div');
            d.className = `form-message ${cls}`;
            d.textContent = text;
            form.prepend(d);
            setTimeout(() => d.remove(), 4000);
        }
        function submitFake(form) {
            return new Promise((res) => setTimeout(res, 700));
        }
    }

    // Example fetch to populate #data-container with JSON items
    function initFetchExample() {
        const container = $('#data-container');
        if (!container) return;
        const url = container.getAttribute('data-src') || '/data.json';
        fetchJSON(url)
            .then(items => {
                container.innerHTML = items.map(i => `<article class="item"><h3>${escapeHtml(i.title)}</h3><p>${escapeHtml(i.body)}</p></article>`).join('');
            })
            .catch(() => {
                container.textContent = 'Failed to load content.';
            });
    }

    // fetch wrapper
    function fetchJSON(url) {
        return fetch(url, { cache: 'no-cache' }).then(r => {
            if (!r.ok) throw new Error('Network error');
            return r.json();
        });
    }

    // small utility
    function escapeHtml(s) {
        if (typeof s !== 'string') return '';
        return s.replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
    }

})();