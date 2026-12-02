(function (global) {
  'use strict';

  const CampusFix = (global.CampusFix = global.CampusFix || {});

  const filterState = {
    search: '',
    status: 'All',
    open: null
  };

  function render(params) {
    const container = document.getElementById('view-my-reports');
    if (!container) return;

    if (params && typeof params.searchId === 'string') {
      filterState.search = params.searchId;
      filterState.status = 'All';
      const exact = params.searchId && CampusFix.Storage.getReportById(params.searchId);
      filterState.open = exact ? exact.id : null;
    }

    const { escapeHtml } = CampusFix.Utils;

    container.innerHTML =
      '<div class="page-head">' +
      '<h1 class="page-title">My reports</h1>' +
      '<p class="page-lead">Look up a report by its ID, or browse what’s been reported. Open one to see where it’s up to.</p>' +
      '</div>' +
      '<div class="toolbar">' +
      '<div class="search">' +
      '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>' +
      '<label class="visually-hidden" for="mr-search">Search reports</label>' +
      '<input id="mr-search" class="input input-search" type="search" autocomplete="off" placeholder="Report ID, room or building" value="' +
      escapeHtml(filterState.search) +
      '">' +
      '</div>' +
      '<div class="chips" role="group" aria-label="Filter by status" id="mr-chips"></div>' +
      '</div>' +
      '<p class="result-count" id="mr-count" aria-live="polite"></p>' +
      '<ul class="report-list" id="mr-list"></ul>';

    const searchInput = container.querySelector('#mr-search');
    searchInput.addEventListener('input', () => {
      filterState.search = searchInput.value;
      renderList(container);
    });

    renderChips(container);
    renderList(container);

    if (filterState.open) {
      const openRow = container.querySelector('[data-row="' + CSS.escape(filterState.open) + '"]');
      if (openRow) setTimeout(() => openRow.scrollIntoView({ block: 'center', behavior: 'smooth' }), 60);
    }
  }

  function renderChips(container) {
    const { escapeHtml } = CampusFix.Utils;
    const metrics = CampusFix.Storage.getReportMetrics();
    const host = container.querySelector('#mr-chips');
    const options = ['All'].concat(CampusFix.Data.STATUSES);

    host.innerHTML = options
      .map((s) => {
        const count = s === 'All' ? metrics.total : metrics.byStatus[s] || 0;
        const active = filterState.status === s;
        return (
          '<button type="button" class="chip' +
          (active ? ' active' : '') +
          '" aria-pressed="' +
          active +
          '" data-filter="' +
          escapeHtml(s) +
          '">' +
          escapeHtml(s === 'All' ? 'All' : s) +
          ' <span class="chip-count num">' +
          count +
          '</span></button>'
        );
      })
      .join('');

    host.querySelectorAll('[data-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        filterState.status = btn.getAttribute('data-filter');
        renderChips(container);
        renderList(container);
      });
    });
  }

  function renderList(container) {
    const listEl = container.querySelector('#mr-list');
    const countEl = container.querySelector('#mr-count');
    if (!listEl) return;

    const { escapeHtml, timeAgo, shortBuilding, statusBadge, renderTimeline, categoryIcon, renderProgress } =
      CampusFix.Utils;
    const reports = CampusFix.Storage.getReports();
    const query = filterState.search.trim().toLowerCase();

    const filtered = reports.filter((r) => {
      if (filterState.status !== 'All' && r.status !== filterState.status) return false;
      if (!query) return true;
      return [r.id, r.category, r.building, r.floor, r.room, r.description].join(' ').toLowerCase().includes(query);
    });

    countEl.textContent =
      filtered.length === reports.length
        ? reports.length + (reports.length === 1 ? ' report' : ' reports')
        : filtered.length + ' of ' + reports.length + ' reports';

    if (!filtered.length) {
      listEl.innerHTML =
        '<li class="empty">' +
        '<h2 class="empty-title">Nothing matches that.</h2>' +
        '<p>Check the report ID, or clear the search to see everything.</p>' +
        '<div class="empty-actions">' +
        '<button type="button" class="btn btn-secondary" id="mr-clear">Clear search</button>' +
        '<button type="button" class="btn btn-primary" id="mr-new">Report an issue</button>' +
        '</div>' +
        '</li>';
      listEl.querySelector('#mr-clear').addEventListener('click', () => {
        filterState.search = '';
        filterState.status = 'All';
        render();
      });
      listEl.querySelector('#mr-new').addEventListener('click', () => CampusFix.App.navigate('report'));
      return;
    }

    listEl.innerHTML = filtered
      .map((report) => {
        const isOpen = filterState.open === report.id;
        const panelId = 'mr-panel-' + report.id;

        const remark = report.staffRemarks
          ? '<blockquote class="remark"><p>' +
            escapeHtml(report.staffRemarks) +
            '</p><cite>Campus staff</cite></blockquote>'
          : '<p class="remark-none">No note from staff yet.</p>';

        const photo = report.imageData
          ? '<button type="button" class="photo-thumb" data-photo="' +
            escapeHtml(report.id) +
            '"><img src="' +
            report.imageData +
            '" alt=""><span>View photo</span></button>'
          : '';

        return (
          '<li class="report-item' +
          (isOpen ? ' is-open' : '') +
          '" data-row="' +
          escapeHtml(report.id) +
          '">' +
          '<button type="button" class="report-toggle" aria-expanded="' +
          isOpen +
          '" aria-controls="' +
          escapeHtml(panelId) +
          '">' +
          '<span class="cat-badge" aria-hidden="true">' +
          categoryIcon(report.category, 20) +
          '</span>' +
          '<span class="report-line-main">' +
          '<span class="report-line-title">' +
          escapeHtml(report.category) +
          ' in ' +
          escapeHtml(shortBuilding(report.building)) +
          '</span>' +
          '<span class="report-line-sub"><span class="report-id num">' +
          escapeHtml(report.id) +
          '</span><span>' +
          escapeHtml(report.room) +
          '</span><span>' +
          escapeHtml(timeAgo(report.createdAt)) +
          '</span></span>' +
          '</span>' +
          '<span class="report-toggle-end">' +
          renderProgress(report.status) +
          statusBadge(report.status) +
          '<svg class="chevron" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>' +
          '</span>' +
          '</button>' +
          '<div class="report-panel" id="' +
          escapeHtml(panelId) +
          '"' +
          (isOpen ? '' : ' hidden') +
          '>' +
          '<div class="report-panel-grid">' +
          '<div>' +
          '<p class="report-desc">' +
          escapeHtml(report.description) +
          '</p>' +
          '<p class="report-where">' +
          escapeHtml(report.building + ', ' + report.floor + ', ' + report.room) +
          '</p>' +
          remark +
          photo +
          '</div>' +
          renderTimeline(report) +
          '</div>' +
          '</div>' +
          '</li>'
        );
      })
      .join('');

    listEl.querySelectorAll('.report-toggle').forEach((btn) => {
      btn.addEventListener('click', () => {
        const item = btn.closest('.report-item');
        const panel = item.querySelector('.report-panel');
        const willOpen = btn.getAttribute('aria-expanded') !== 'true';
        btn.setAttribute('aria-expanded', String(willOpen));
        panel.hidden = !willOpen;
        item.classList.toggle('is-open', willOpen);
        filterState.open = willOpen ? item.getAttribute('data-row') : null;
      });
    });

    listEl.querySelectorAll('[data-photo]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const report = CampusFix.Storage.getReportById(btn.getAttribute('data-photo'));
        if (!report || !report.imageData) return;
        CampusFix.Utils.openModal({
          title: 'Photo for ' + report.id,
          bodyHtml:
            '<img class="modal-photo" src="' +
            report.imageData +
            '" alt="Photo attached to report ' +
            escapeHtml(report.id) +
            '">'
        });
      });
    });
  }

  CampusFix.Views = CampusFix.Views || {};
  CampusFix.Views['my-reports'] = { render };
})(window);
