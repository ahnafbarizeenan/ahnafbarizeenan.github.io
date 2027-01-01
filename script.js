/* ==========================================================================
   Ahnaf Bari Zeenan — Subtle interactions, theme toggle & CLI preview
   ========================================================================== */

(function () {
  'use strict';

  /* 1. Theme Toggle */
  const root = document.documentElement;
  const themeBtn = document.getElementById('theme-toggle');

  if (themeBtn) {
    const themes = ['light', 'ambient', 'dark'];
    const current = function () { return Math.max(0, themes.indexOf(root.getAttribute('data-theme'))); };
    const following = function () { return themes[(current() + 1) % themes.length]; };
    function syncThemeButton() {
      themeBtn.setAttribute('aria-label', 'Theme: ' + themes[current()] + '. Switch to ' + following());
    }
    syncThemeButton();

    themeBtn.addEventListener('click', function () {
      const next = following();
      root.setAttribute('data-theme', next);
      syncThemeButton();
      try {
        localStorage.setItem('abz-theme', next);
      } catch (e) {}
    });
  }

  /* 2. Mobile Navigation Drawer */
  const menuBtn = document.getElementById('menu-toggle');
  const mobileNav = document.getElementById('mobile-nav');

  if (menuBtn && mobileNav) {
    menuBtn.addEventListener('click', function () {
      const isOpen = mobileNav.classList.toggle('is-open');
      menuBtn.setAttribute('aria-expanded', String(isOpen));
      menuBtn.setAttribute('aria-label', isOpen ? 'Close navigation menu' : 'Open navigation menu');
    });

    mobileNav.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        mobileNav.classList.remove('is-open');
        menuBtn.setAttribute('aria-expanded', 'false');
        menuBtn.setAttribute('aria-label', 'Open navigation menu');
      });
    });
  }

  /* 3. Live Bangladesh Time (Asia/Dhaka) */
  const clockEl = document.getElementById('dhaka-clock');
  function updateClock() {
    if (!clockEl) return;
    try {
      const now = new Date();
      const fmt = new Intl.DateTimeFormat('en-US', {
        timeZone: 'Asia/Dhaka',
        hour: '2-digit',
        minute: '2-digit',
        hour12: true
      });
      clockEl.textContent = fmt.format(now) + ' BST';
    } catch (e) {
      clockEl.textContent = 'BST (UTC+6)';
    }
  }
  updateClock();
  setInterval(updateClock, 30000);

  /* 4. Scroll Progress Hairline & Active Section Nav */
  const progressBar = document.getElementById('scroll-progress');
  const navLinks = Array.from(document.querySelectorAll('.nav-link'));
  const sections = navLinks
    .map(function (link) {
      const id = link.getAttribute('href').slice(1);
      return document.getElementById(id);
    })
    .filter(Boolean);

  function onScroll() {
    if (progressBar) {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? (window.scrollY / docHeight) * 100 : 0;
      progressBar.style.width = Math.min(100, Math.max(0, pct)).toFixed(2) + '%';
    }

    const probe = window.scrollY + Math.min(window.innerHeight * 0.38, 280);
    const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 24;
    let activeId = '';
    if (atBottom && sections.length) {
      activeId = sections[sections.length - 1].id;
    } else {
      for (let i = 0; i < sections.length; i++) {
        if (sections[i].offsetTop <= probe) {
          activeId = sections[i].id;
        }
      }
    }
    navLinks.forEach(function (link) {
      const target = link.getAttribute('href').slice(1);
      link.classList.toggle('is-active', target === activeId);
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* 5. Scroll Reveal (IntersectionObserver) */
  const reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );
    reveals.forEach(function (el) { observer.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('is-visible'); });
  }

  /* 6. Interactive Python Expense Tracker CLI Preview */
  const termOut = document.getElementById('terminal-output');
  const termForm = document.getElementById('terminal-form');
  const termInput = document.getElementById('terminal-input');
  const chips = document.querySelectorAll('.term-chip');

  if (termOut && termForm && termInput) {
    const entries = [
      { date: '2026-12-28', amount: 320.0, label: 'lunch' },
      { date: '2026-12-29', amount: 850.0, label: 'icab-notes' }
    ];

    function todayISO() {
      try {
        return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Dhaka' }).format(new Date());
      } catch (e) {
        return new Date().toISOString().slice(0, 10);
      }
    }

    function appendLine(content, className) {
      const div = document.createElement('div');
      div.className = 'term-line' + (className ? ' ' + className : '');
      div.textContent = content;
      termOut.appendChild(div);
      termOut.scrollTop = termOut.scrollHeight;
    }

    function appendPrompt(cmd) {
      const div = document.createElement('div');
      div.className = 'term-line';
      const p = document.createElement('span');
      p.className = 'term-prompt';
      p.textContent = '$ ';
      const c = document.createElement('span');
      c.className = 'term-cmd';
      c.textContent = 'python tracker.py ' + cmd;
      div.appendChild(p);
      div.appendChild(c);
      termOut.appendChild(div);
      termOut.scrollTop = termOut.scrollHeight;
    }

    function runCommand(raw) {
      const trimmed = raw.trim().replace(/^python3?\s+tracker\.py\s*/i, '');
      if (!trimmed) return false;

      if (trimmed === 'clear') {
        termOut.textContent = '';
        appendLine('Cleared preview. Try "list" or "add 250 food".', 'term-res');
        return true;
      }

      appendPrompt(trimmed);
      const parts = trimmed.split(/\s+/);

      if (parts[0] === 'add' && parts.length >= 3) {
        const amt = Number(parts[1]);
        const label = parts.slice(2).join(' ');
        if (!Number.isFinite(amt)) {
          appendLine('Amount must be a number.', 'term-res');
          return false;
        }
        entries.push({ date: todayISO(), amount: amt, label: label });
        appendLine('Saved.', 'term-ok');
      } else if (parts.length === 1 && parts[0] === 'list') {
        if (entries.length === 0) {
          appendLine('Total: 0.00', 'term-total');
          return true;
        }
        let total = 0;
        entries.forEach(function (e) {
          total += e.amount;
          appendLine(e.date + '  ' + e.amount.toFixed(2) + '  ' + e.label, 'term-res');
        });
        appendLine('Total: ' + total.toFixed(2), 'term-total');
      } else {
        appendLine('Usage: add <amount> <label>  |  list  |  clear', 'term-res');
        return false;
      }
      return true;
    }

    /* Tick on the Run button when a command works, soft shake when it doesn't */
    const runBtn = document.getElementById('terminal-run');
    let feedbackTimer = 0;
    function runWithFeedback(raw) {
      const ok = runCommand(raw);
      const el = ok ? runBtn : termForm;
      const cls = ok ? 'is-done' : 'is-shaking';
      if (!el) return;
      clearTimeout(feedbackTimer);
      runBtn.classList.remove('is-done');
      termForm.classList.remove('is-shaking');
      void el.offsetWidth; // restart the animation on repeated use
      el.classList.add(cls);
      feedbackTimer = setTimeout(function () { el.classList.remove(cls); }, 1300);
    }

    // Seed initial realistic session
    runCommand('list');

    chips.forEach(function (chip) {
      chip.addEventListener('click', function () {
        const cmd = chip.getAttribute('data-cmd');
        if (cmd) runWithFeedback(cmd);
      });
    });

    termForm.addEventListener('submit', function (e) {
      e.preventDefault();
      runWithFeedback(termInput.value);
      termInput.value = '';
    });
  }
})();
