(function (global) {
  'use strict';

  const CampusFix = (global.CampusFix = global.CampusFix || {});

  const VIEW_CONFIG = {
    home: { area: 'student', title: 'CampusFix' },
    report: { area: 'student', title: 'Report an issue · CampusFix' },
    'my-reports': { area: 'student', title: 'My reports · CampusFix' },
    feedback: { area: 'student', title: 'Feedback · CampusFix' },
    staff: { area: 'staff', title: 'Staff queue · CampusFix' },
    analytics: { area: 'staff', title: 'Campus insights · CampusFix' }
  };

  // Old links keep working
  const ALIASES = { dashboard: 'home' };

  let currentView = null;

  function resolveView(name) {
    const key = ALIASES[name] || name;
    return VIEW_CONFIG[key] ? key : 'home';
  }

  function navigate(viewName, params) {
    const target = resolveView(viewName);
    const isFirst = currentView === null;
    const changed = target !== currentView;
    currentView = target;

    if (window.location.hash !== '#' + target) {
      history.replaceState(null, '', '#' + target);
    }

    if (target !== 'report' && CampusFix.Views.report && CampusFix.Views.report.clearConfirmation) {
      CampusFix.Views.report.clearConfirmation();
    }

    const config = VIEW_CONFIG[target];
    document.body.setAttribute('data-area', config.area);
    document.title = config.title;

    const staffbar = document.getElementById('staffbar');
    if (staffbar) staffbar.hidden = config.area !== 'staff';

    document.querySelectorAll('[data-view-section]').forEach((section) => {
      const isActive = section.getAttribute('data-view-section') === target;
      section.hidden = !isActive;
      section.classList.remove('is-entering');
      if (isActive && changed && !isFirst) {
        void section.offsetWidth;
        section.classList.add('is-entering');
      }
    });

    document.querySelectorAll('a[data-view]').forEach((link) => {
      const isMatch = link.getAttribute('data-view') === target && !link.classList.contains('brand');
      link.classList.toggle('active', isMatch);
      if (isMatch) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });

    const staffLink = document.querySelector('[data-staff-link]');
    if (staffLink) staffLink.classList.toggle('active', config.area === 'staff');

    const renderer = CampusFix.Views[target];
    if (renderer && typeof renderer.render === 'function') {
      renderer.render(params);
    }

    refreshBadges();

    if (changed && !isFirst) {
      window.scrollTo({ top: 0, behavior: 'auto' });
      const heading = document.querySelector('#view-' + target + ' .page-title');
      if (heading) {
        heading.setAttribute('tabindex', '-1');
        heading.focus({ preventScroll: true });
      }
    }
  }

  function refreshBadges() {
    const metrics = CampusFix.Storage.getReportMetrics();
    const badge = document.getElementById('nav-open-badge');
    if (badge) {
      const waiting = metrics.open + metrics.inProgress;
      badge.textContent = String(waiting);
      badge.setAttribute('aria-label', waiting + ' reports waiting');
    }
  }

  function applyThemeLabel() {
    const btn = document.getElementById('theme-toggle');
    const theme = document.documentElement.getAttribute('data-theme');
    if (btn) {
      btn.setAttribute('aria-label', theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme');
    }
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', theme === 'dark' ? '#0f1a15' : '#f5f6f3');
  }

  function toggleTheme() {
    const root = document.documentElement;
    const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', next);
    try {
      localStorage.setItem('campusfix_theme', next);
    } catch (err) {
      /* storage unavailable: theme still applies for this visit */
    }
    applyThemeLabel();
  }

  function handleResetDemoData() {
    CampusFix.Utils.openModal({
      title: 'Reset sample data?',
      bodyHtml:
        '<p class="modal-text">This puts the original sample reports and feedback back. Reports and status changes made in this browser will be replaced.</p>',
      footerHtml:
        '<button type="button" class="btn btn-secondary" id="reset-cancel-btn">Keep my data</button>' +
        '<button type="button" class="btn btn-primary" id="reset-confirm-btn">Reset sample data</button>'
    });

    document.getElementById('reset-cancel-btn').addEventListener('click', CampusFix.Utils.closeModal);
    document.getElementById('reset-confirm-btn').addEventListener('click', () => {
      CampusFix.Storage.resetDemoData();
      CampusFix.Utils.closeModal();
      CampusFix.Utils.showToast('Sample data reset.', 'success');
      navigate(currentView);
    });
  }

  function init() {
    document.querySelectorAll('a[data-view], a[data-staff-link]').forEach((link) => {
      link.addEventListener('click', (event) => {
        if (event.metaKey || event.ctrlKey || event.shiftKey) return;
        event.preventDefault();
        navigate(link.getAttribute('data-view') || 'staff');
      });
    });

    const themeBtn = document.getElementById('theme-toggle');
    if (themeBtn) themeBtn.addEventListener('click', toggleTheme);
    applyThemeLabel();

    const resetBtn = document.getElementById('reset-demo-btn');
    if (resetBtn) resetBtn.addEventListener('click', handleResetDemoData);

    const modalCloseBtn = document.getElementById('modal-close-btn');
    const modalOverlay = document.getElementById('modal-overlay');
    if (modalCloseBtn) modalCloseBtn.addEventListener('click', CampusFix.Utils.closeModal);
    if (modalOverlay) {
      modalOverlay.addEventListener('click', (event) => {
        if (event.target === modalOverlay) CampusFix.Utils.closeModal();
      });
    }

    document.querySelectorAll('[data-drawer-close]').forEach((el) => {
      el.addEventListener('click', CampusFix.Utils.closeDrawer);
    });

    window.addEventListener('hashchange', () => {
      const hashView = resolveView(window.location.hash.replace('#', ''));
      if (hashView !== currentView) navigate(hashView);
    });

    navigate(window.location.hash.replace('#', ''));
  }

  CampusFix.App = {
    navigate,
    refreshBadges
  };

  document.addEventListener('DOMContentLoaded', init);
})(window);
