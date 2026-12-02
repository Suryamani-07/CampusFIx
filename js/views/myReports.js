(function (global) {
  'use strict';

  const CampusFix = (global.CampusFix = global.CampusFix || {});

  const filterState = {
    search: '',
    status: 'All'
  };

  function render(params) {
    const container = document.getElementById('view-my-reports');
    if (!container) return;

    if (params && typeof params.searchId === 'string') {
      filterState.search = params.searchId;
      filterState.status = 'All';
    }

    const { STATUSES } = CampusFix.Data;
    const { escapeHtml } = CampusFix.Utils;

    const statusOptions = ['All']
      .concat(STATUSES)
      .map(
        (s) =>
          '<option value="' +
          escapeHtml(s) +
          '"' +
          (filterState.status === s ? ' selected' : '') +
          '>' +
          escapeHtml(s === 'All' ? 'All Statuses' : s) +
          '</option>'
      )
      .join('');

    container.innerHTML =
      '<div class="card" style="margin-bottom:20px;">' +
      '<div class="card-header">' +
      '<div>' +
      '<h2 class="card-title">My Reports &amp; Status Tracking</h2>' +
      '<p class="card-subtitle">Search by Report ID or filter by status to follow each issue from submission to resolution.</p>' +
      '</div>' +
      '<button type="button" class="btn btn-primary btn-sm" id="my-reports-new-btn">+ Submit New Issue</button>' +
      '</div>' +
      '<div class="filter-bar" style="margin-bottom:0;">' +
      '<div class="search-input-wrap">' +
      '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>' +
      '<input id="my-reports-search" type="search" class="form-control" value="' +
      escapeHtml(filterState.search) +
      '" placeholder="Search by Report ID (e.g., CF-2026-108) or location...">' +
      '</div>' +
      '<select id="my-reports-status-filter" class="form-control filter-select" aria-label="Filter reports by status">' +
      statusOptions +
      '</select>' +
      '<button type="button" id="my-reports-clear-btn" class="btn btn-secondary btn-sm">Clear Filters</button>' +
      '</div>' +
      '</div>' +
      '<div id="my-reports-list" class="report-list"></div>';

    const searchInput = container.querySelector('#my-reports-search');
    const statusSelect = container.querySelector('#my-reports-status-filter');
    const clearBtn = container.querySelector('#my-reports-clear-btn');
    const newBtn = container.querySelector('#my-reports-new-btn');

    newBtn.addEventListener('click', () => CampusFix.App.navigate('report'));

    searchInput.addEventListener('input', () => {
      filterState.search = searchInput.value;
      renderList(container);
    });

    statusSelect.addEventListener('change', () => {
      filterState.status = statusSelect.value;
      renderList(container);
    });

    clearBtn.addEventListener('click', () => {
      filterState.search = '';
      filterState.status = 'All';
      searchInput.value = '';
      statusSelect.value = 'All';
      renderList(container);
    });

    renderList(container);
  }

  function renderList(container) {
    const listEl = container.querySelector('#my-reports-list');
    if (!listEl) return;

    const { escapeHtml, formatDateTime, formatLocation, statusBadge, renderTimeline } = CampusFix.Utils;
    const reports = CampusFix.Storage.getReports();
    const query = filterState.search.trim().toLowerCase();

    const filtered = reports.filter((r) => {
      const matchesStatus = filterState.status === 'All' || r.status === filterState.status;
      if (!matchesStatus) return false;
      if (!query) return true;
      const haystack = [r.id, r.category, r.building, r.floor, r.room, r.description]
        .join(' ')
        .toLowerCase();
      return haystack.includes(query);
    });

    if (!filtered.length) {
      listEl.innerHTML =
        '<div class="card empty-state">' +
        '<h3>No matching reports found</h3>' +
        '<p>Try clearing your search or status filter, or submit a new campus issue.</p>' +
        '<button type="button" class="btn btn-primary btn-sm" id="empty-new-report-btn">Report an Issue</button>' +
        '</div>';
      const btn = listEl.querySelector('#empty-new-report-btn');
      if (btn) {
        btn.addEventListener('click', () => CampusFix.App.navigate('report'));
      }
      return;
    }

    listEl.innerHTML = filtered
      .map((report) => {
        const remarksHtml = report.staffRemarks
          ? '<div class="staff-remark-box"><strong>Staff Remarks:</strong> ' +
            escapeHtml(report.staffRemarks) +
            '</div>'
          : '<div class="form-hint" style="margin-top:8px;">No staff remarks added yet.</div>';

        const photoHtml = report.imageData
          ? '<div style="margin-top:12px;">' +
            '<button type="button" class="btn btn-secondary btn-sm" data-view-photo="' +
            escapeHtml(report.id) +
            '">View Attached Photo</button>' +
            '</div>'
          : '';

        return (
          '<article class="report-card">' +
          '<div class="report-card-top">' +
          '<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">' +
          '<span class="code-id">' +
          escapeHtml(report.id) +
          '</span>' +
          '<span class="badge badge-category">' +
          escapeHtml(report.category) +
          '</span>' +
          '</div>' +
          statusBadge(report.status) +
          '</div>' +
          '<div class="report-meta-row">' +
          '<span><strong>Location:</strong> ' +
          escapeHtml(formatLocation(report)) +
          '</span>' +
          '<span>·</span>' +
          '<span><strong>Submitted:</strong> ' +
          escapeHtml(formatDateTime(report.createdAt)) +
          '</span>' +
          '<span>·</span>' +
          '<span><strong>Updated:</strong> ' +
          escapeHtml(formatDateTime(report.updatedAt)) +
          '</span>' +
          '</div>' +
          '<p class="report-description">' +
          escapeHtml(report.description) +
          '</p>' +
          renderTimeline(report) +
          remarksHtml +
          photoHtml +
          '</article>'
        );
      })
      .join('');

    listEl.querySelectorAll('[data-view-photo]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-view-photo');
        const report = CampusFix.Storage.getReportById(id);
        if (!report || !report.imageData) return;
        CampusFix.Utils.openModal({
          title: 'Attached Photo — ' + report.id,
          bodyHtml:
            '<div style="text-align:center;">' +
            '<img src="' +
            report.imageData +
            '" alt="Issue photo for ' +
            escapeHtml(report.id) +
            '" style="max-width:100%;max-height:60vh;border-radius:10px;border:1px solid var(--border-color);">' +
            '<p class="form-hint" style="margin-top:10px;">' +
            escapeHtml(formatLocation(report)) +
            '</p>' +
            '</div>',
          footerHtml: '<button type="button" class="btn btn-secondary" id="close-photo-modal">Close</button>'
        });
        document.getElementById('close-photo-modal').addEventListener('click', CampusFix.Utils.closeModal);
      });
    });
  }

  CampusFix.Views = CampusFix.Views || {};
  CampusFix.Views['my-reports'] = { render };
})(window);
