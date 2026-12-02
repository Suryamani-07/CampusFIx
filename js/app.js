(function (global) {
  'use strict';

  const CampusFix = (global.CampusFix = global.CampusFix || {});

  const VIEW_CONFIG = {
    dashboard: {
      elementId: 'view-dashboard',
      title: 'Dashboard',
      subtitle: 'Make campus problems visible. Make follow-up easier.'
    },
    report: {
      elementId: 'view-report',
      title: 'Student Portal — Report an Issue',
      subtitle: 'Log a maintenance issue with clear location and category details.'
    },
    'my-reports': {
      elementId: 'view-my-reports',
      title: 'My Reports',
      subtitle: 'Track submitted complaints and view status timeline updates.'
    },
    staff: {
      elementId: 'view-staff',
      title: 'Staff Admin Dashboard',
      subtitle: 'Review incoming issues, update status, and add staff remarks.'
    },
    analytics: {
      elementId: 'view-analytics',
      title: 'Campus Issue Analytics',
      subtitle: 'Spot recurring categories, locations, and status patterns.'
    },
    feedback: {
      elementId: 'view-feedback',
      title: 'Student Feedback',
      subtitle: 'Evaluate reporting ease (1–5) and view feedback statistics.'
    }
  };

  let currentView = 'dashboard';

  function navigate(viewName, params) {
    const target = VIEW_CONFIG[viewName] ? viewName : 'dashboard';
    currentView = target;

    if (window.location.hash !== '#' + target) {
      history.replaceState(null, '', '#' + target);
    }

    if (target !== 'report' && CampusFix.Views.report && CampusFix.Views.report.clearConfirmation) {
      CampusFix.Views.report.clearConfirmation();
    }

    Object.keys(VIEW_CONFIG).forEach((key) => {
      const section = document.getElementById(VIEW_CONFIG[key].elementId);
      if (section) {
        const isActive = key === target;
        section.hidden = !isActive;
        section.classList.toggle('active', isActive);
      }
    });

    document.querySelectorAll('.nav-link[data-view]').forEach((link) => {
      const isMatch = link.getAttribute('data-view') === target;
      link.classList.toggle('active', isMatch);
      if (isMatch) {
        link.setAttribute('aria-current', 'page');
      } else {
        link.removeAttribute('aria-current');
      }
    });

    const config = VIEW_CONFIG[target];
    const titleEl = document.getElementById('topbar-title');
    const subtitleEl = document.getElementById('topbar-subtitle');
    if (titleEl) titleEl.textContent = config.title;
    if (subtitleEl) subtitleEl.textContent = config.subtitle;

    const viewRenderer = CampusFix.Views[target];
    if (viewRenderer && typeof viewRenderer.render === 'function') {
      viewRenderer.render(params);
    }

    refreshBadges();
    closeMobileSidebar();
  }

  function refreshBadges() {
    const metrics = CampusFix.Storage.getReportMetrics();
    const badge = document.getElementById('nav-open-badge');
    if (badge) {
      badge.textContent = String(metrics.open + metrics.inProgress);
    }
  }

  function openMobileSidebar() {
    const sidebar = document.getElementById('sidebar');
    const backdrop = document.getElementById('sidebar-backdrop');
    if (sidebar) sidebar.classList.add('open');
    if (backdrop) backdrop.classList.add('open');
  }

  function closeMobileSidebar() {
    const sidebar = document.getElementById('sidebar');
    const backdrop = document.getElementById('sidebar-backdrop');
    if (sidebar) sidebar.classList.remove('open');
    if (backdrop) backdrop.classList.remove('open');
  }

  function handleResetDemoData() {
    CampusFix.Utils.openModal({
      title: 'Reset Local Data?',
      bodyHtml:
        '<p style="margin:0;color:var(--text-secondary);">This will restore the default campus reports and feedback entries in LocalStorage. Any custom reports or status changes made during this session will be replaced.</p>',
      footerHtml:
        '<button type="button" class="btn btn-secondary" id="reset-cancel-btn">Cancel</button>' +
        '<button type="button" class="btn btn-primary" id="reset-confirm-btn">Restore Default Data</button>'
    });

    document.getElementById('reset-cancel-btn').addEventListener('click', CampusFix.Utils.closeModal);
    document.getElementById('reset-confirm-btn').addEventListener('click', () => {
      CampusFix.Storage.resetDemoData();
      CampusFix.Utils.closeModal();
      CampusFix.Utils.showToast('Default records restored.', 'success');
      navigate(currentView);
    });
  }

  function init() {
    document.querySelectorAll('.nav-link[data-view]').forEach((link) => {
      link.addEventListener('click', (event) => {
        event.preventDefault();
        navigate(link.getAttribute('data-view'));
      });
    });

    const quickReportBtn = document.getElementById('topbar-quick-report');
    if (quickReportBtn) {
      quickReportBtn.addEventListener('click', () => navigate('report'));
    }

    const menuToggleBtn = document.getElementById('menu-toggle-btn');
    const sidebarCloseBtn = document.getElementById('sidebar-close-btn');
    const backdrop = document.getElementById('sidebar-backdrop');
    if (menuToggleBtn) menuToggleBtn.addEventListener('click', openMobileSidebar);
    if (sidebarCloseBtn) sidebarCloseBtn.addEventListener('click', closeMobileSidebar);
    if (backdrop) backdrop.addEventListener('click', closeMobileSidebar);

    const resetDemoBtn = document.getElementById('reset-demo-btn');
    if (resetDemoBtn) {
      resetDemoBtn.addEventListener('click', handleResetDemoData);
    }

    const modalCloseBtn = document.getElementById('modal-close-btn');
    const modalOverlay = document.getElementById('modal-overlay');
    if (modalCloseBtn) modalCloseBtn.addEventListener('click', CampusFix.Utils.closeModal);
    if (modalOverlay) {
      modalOverlay.addEventListener('click', (event) => {
        if (event.target === modalOverlay) {
          CampusFix.Utils.closeModal();
        }
      });
    }

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') {
        CampusFix.Utils.closeModal();
        closeMobileSidebar();
      }
    });

    window.addEventListener('hashchange', () => {
      const hashView = window.location.hash.replace('#', '');
      if (VIEW_CONFIG[hashView] && hashView !== currentView) {
        navigate(hashView);
      }
    });

    const initialHash = window.location.hash.replace('#', '');
    navigate(VIEW_CONFIG[initialHash] ? initialHash : 'dashboard');
  }

  CampusFix.App = {
    navigate,
    refreshBadges
  };

  document.addEventListener('DOMContentLoaded', init);
})(window);
