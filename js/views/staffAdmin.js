(function (global) {
  'use strict';

  const CampusFix = (global.CampusFix = global.CampusFix || {});

  const staffFilters = {
    search: '',
    status: 'All',
    category: 'All',
    building: 'All'
  };

  function render() {
    const container = document.getElementById('view-staff');
    if (!container) return;

    const { STATUSES, CATEGORIES, BUILDINGS } = CampusFix.Data;
    const { escapeHtml } = CampusFix.Utils;
    const metrics = CampusFix.Storage.getReportMetrics();

    const statusOptions = ['All']
      .concat(STATUSES)
      .map(
        (s) =>
          '<option value="' +
          escapeHtml(s) +
          '"' +
          (staffFilters.status === s ? ' selected' : '') +
          '>' +
          escapeHtml(s === 'All' ? 'All Statuses' : s) +
          '</option>'
      )
      .join('');

    const categoryOptions = ['All']
      .concat(CATEGORIES)
      .map(
        (c) =>
          '<option value="' +
          escapeHtml(c) +
          '"' +
          (staffFilters.category === c ? ' selected' : '') +
          '>' +
          escapeHtml(c === 'All' ? 'All Categories' : c) +
          '</option>'
      )
      .join('');

    const buildingOptions = ['All']
      .concat(BUILDINGS)
      .map(
        (b) =>
          '<option value="' +
          escapeHtml(b) +
          '"' +
          (staffFilters.building === b ? ' selected' : '') +
          '>' +
          escapeHtml(b === 'All' ? 'All Buildings' : b) +
          '</option>'
      )
      .join('');

    container.innerHTML =
      '<div class="alert alert-info" style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;">' +
      '<div>' +
      '<strong>Staff Queue:</strong> Review incoming campus reports, update status along the workflow, and add remarks. Changes reflect immediately in <em>My Reports</em>.' +
      '</div>' +
      '<span class="badge badge-category">Active Queue: ' +
      (metrics.open + metrics.inProgress) +
      ' Pending</span>' +
      '</div>' +
      '<div class="card">' +
      '<div class="card-header">' +
      '<div>' +
      '<h2 class="card-title">Staff Issue Queue</h2>' +
      '<p class="card-subtitle">Filter complaints and click "Review &amp; Update" to inspect details or change status.</p>' +
      '</div>' +
      '</div>' +
      '<div class="filter-bar">' +
      '<div class="search-input-wrap">' +
      '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>' +
      '<input id="staff-search" type="search" class="form-control" value="' +
      escapeHtml(staffFilters.search) +
      '" placeholder="Search ID, room, or issue description...">' +
      '</div>' +
      '<select id="staff-filter-status" class="form-control filter-select" aria-label="Filter by status">' +
      statusOptions +
      '</select>' +
      '<select id="staff-filter-category" class="form-control filter-select" aria-label="Filter by category">' +
      categoryOptions +
      '</select>' +
      '<select id="staff-filter-building" class="form-control filter-select" aria-label="Filter by building">' +
      buildingOptions +
      '</select>' +
      '<button type="button" id="staff-clear-filters" class="btn btn-secondary btn-sm">Reset Filters</button>' +
      '</div>' +
      '<div id="staff-table-container"></div>' +
      '</div>';

    const searchEl = container.querySelector('#staff-search');
    const statusEl = container.querySelector('#staff-filter-status');
    const catEl = container.querySelector('#staff-filter-category');
    const bldgEl = container.querySelector('#staff-filter-building');
    const clearBtn = container.querySelector('#staff-clear-filters');

    searchEl.addEventListener('input', () => {
      staffFilters.search = searchEl.value;
      renderTable(container);
    });
    statusEl.addEventListener('change', () => {
      staffFilters.status = statusEl.value;
      renderTable(container);
    });
    catEl.addEventListener('change', () => {
      staffFilters.category = catEl.value;
      renderTable(container);
    });
    bldgEl.addEventListener('change', () => {
      staffFilters.building = bldgEl.value;
      renderTable(container);
    });
    clearBtn.addEventListener('click', () => {
      staffFilters.search = '';
      staffFilters.status = 'All';
      staffFilters.category = 'All';
      staffFilters.building = 'All';
      searchEl.value = '';
      statusEl.value = 'All';
      catEl.value = 'All';
      bldgEl.value = 'All';
      renderTable(container);
    });

    renderTable(container);
  }

  function renderTable(container) {
    const tableHost = container.querySelector('#staff-table-container');
    if (!tableHost) return;

    const { escapeHtml, formatDate, formatLocation, statusBadge } = CampusFix.Utils;
    const reports = CampusFix.Storage.getReports();
    const query = staffFilters.search.trim().toLowerCase();

    const filtered = reports.filter((r) => {
      if (staffFilters.status !== 'All' && r.status !== staffFilters.status) return false;
      if (staffFilters.category !== 'All' && r.category !== staffFilters.category) return false;
      if (staffFilters.building !== 'All' && r.building !== staffFilters.building) return false;
      if (!query) return true;
      const text = [r.id, r.category, r.building, r.floor, r.room, r.description, r.staffRemarks]
        .join(' ')
        .toLowerCase();
      return text.includes(query);
    });

    if (!filtered.length) {
      tableHost.innerHTML =
        '<div class="empty-state">' +
        '<h3>No complaints match these filters</h3>' +
        '<p>Adjust your search or filter selections to view all campus reports.</p>' +
        '</div>';
      return;
    }

    const rowsHtml = filtered
      .map((report) => {
        const snippet =
          report.description.length > 68
            ? report.description.slice(0, 68) + '...'
            : report.description;

        return (
          '<tr>' +
          '<td><span class="code-id">' +
          escapeHtml(report.id) +
          '</span>' +
          '</td>' +
          '<td><span class="badge badge-category">' +
          escapeHtml(report.category) +
          '</span></td>' +
          '<td><strong>' +
          escapeHtml(report.building) +
          '</strong><br><span class="form-hint">' +
          escapeHtml(report.floor + ' · ' + report.room) +
          '</span></td>' +
          '<td style="max-width:260px;">' +
          escapeHtml(snippet) +
          '</td>' +
          '<td>' +
          escapeHtml(formatDate(report.createdAt)) +
          '</td>' +
          '<td>' +
          statusBadge(report.status) +
          '</td>' +
          '<td>' +
          '<button type="button" class="btn btn-primary btn-sm" data-staff-manage="' +
          escapeHtml(report.id) +
          '">Review &amp; Update</button>' +
          '</td>' +
          '</tr>'
        );
      })
      .join('');

    tableHost.innerHTML =
      '<div class="table-wrap">' +
      '<table class="data-table">' +
      '<thead><tr>' +
      '<th>Report ID</th>' +
      '<th>Category</th>' +
      '<th>Location</th>' +
      '<th>Issue Summary</th>' +
      '<th>Submitted</th>' +
      '<th>Status</th>' +
      '<th>Action</th>' +
      '</tr></thead>' +
      '<tbody>' +
      rowsHtml +
      '</tbody>' +
      '</table>' +
      '</div>';

    tableHost.querySelectorAll('[data-staff-manage]').forEach((btn) => {
      btn.addEventListener('click', () => {
        openManageModal(btn.getAttribute('data-staff-manage'));
      });
    });
  }

  function openManageModal(reportId) {
    const report = CampusFix.Storage.getReportById(reportId);
    if (!report) return;

    const { STATUSES } = CampusFix.Data;
    const { escapeHtml, formatDateTime, formatLocation, statusBadge, renderTimeline } = CampusFix.Utils;

    const statusOptions = STATUSES.map(
      (s) =>
        '<option value="' +
        escapeHtml(s) +
        '"' +
        (report.status === s ? ' selected' : '') +
        '>' +
        escapeHtml(s) +
        '</option>'
    ).join('');

    const photoHtml = report.imageData
      ? '<div style="margin-top:12px;">' +
        '<strong style="font-size:0.84rem;display:block;margin-bottom:6px;">Attached Photo:</strong>' +
        '<img src="' +
        report.imageData +
        '" alt="Issue attachment" style="max-width:100%;max-height:220px;border-radius:8px;border:1px solid var(--border-color);">' +
        '</div>'
      : '';

    const historyHtml = Array.isArray(report.history) && report.history.length
      ? '<ul style="margin:8px 0 0;padding-left:18px;font-size:0.82rem;color:var(--text-secondary);">' +
        report.history
          .slice()
          .reverse()
          .map(
            (h) =>
              '<li style="margin-bottom:4px;"><strong>' +
              escapeHtml(h.status) +
              '</strong> (' +
              escapeHtml(formatDateTime(h.timestamp)) +
              '): ' +
              escapeHtml(h.note) +
              '</li>'
          )
          .join('') +
        '</ul>'
      : '';

    const bodyHtml =
      '<div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;margin-bottom:12px;">' +
      '<div style="display:flex;align-items:center;gap:8px;">' +
      '<span class="code-id">' +
      escapeHtml(report.id) +
      '</span>' +
      '<span class="badge badge-category">' +
      escapeHtml(report.category) +
      '</span>' +
      '</div>' +
      statusBadge(report.status) +
      '</div>' +
      '<div style="font-size:0.86rem;color:var(--text-secondary);margin-bottom:10px;">' +
      '<strong>Location:</strong> ' +
      escapeHtml(formatLocation(report)) +
      '<br><strong>Submitted:</strong> ' +
      escapeHtml(formatDateTime(report.createdAt)) +
      '</div>' +
      '<div style="background:var(--bg-subtle);padding:12px;border-radius:8px;border:1px solid var(--border-color);font-size:0.92rem;">' +
      escapeHtml(report.description) +
      '</div>' +
      photoHtml +
      renderTimeline(report) +
      '<form id="staff-update-form" style="margin-top:18px;padding-top:16px;border-top:1px solid var(--border-color);">' +
      '<div class="form-group" style="margin-bottom:12px;">' +
      '<label class="form-label" for="staff-status-select">Update Status</label>' +
      '<select id="staff-status-select" class="form-control">' +
      statusOptions +
      '</select>' +
      '</div>' +
      '<div class="form-group">' +
      '<label class="form-label" for="staff-remarks-input">Staff Remarks</label>' +
      '<textarea id="staff-remarks-input" class="form-control" style="min-height:80px;" maxlength="300" placeholder="Add inspection notes, assigned team, or resolution details...">' +
      escapeHtml(report.staffRemarks || '') +
      '</textarea>' +
      '</div>' +
      '</form>' +
      '<div style="margin-top:14px;">' +
      '<strong style="font-size:0.84rem;color:var(--navy-900);">Activity Log</strong>' +
      historyHtml +
      '</div>';

    const footerHtml =
      '<button type="button" class="btn btn-secondary" id="modal-cancel-btn">Cancel</button>' +
      '<button type="button" class="btn btn-primary" id="modal-save-btn">Save Update</button>';

    CampusFix.Utils.openModal({
      title: 'Complaint Details & Staff Update',
      bodyHtml,
      footerHtml
    });

    document.getElementById('modal-cancel-btn').addEventListener('click', CampusFix.Utils.closeModal);
    document.getElementById('modal-save-btn').addEventListener('click', () => {
      const nextStatus = document.getElementById('staff-status-select').value;
      const nextRemarks = document.getElementById('staff-remarks-input').value;

      const updated = CampusFix.Storage.updateReport(report.id, {
        status: nextStatus,
        staffRemarks: nextRemarks
      });

      if (!updated.ok) {
        CampusFix.Utils.showToast(updated.error, 'error');
        return;
      }

      CampusFix.Utils.closeModal();
      CampusFix.Utils.showToast('Updated ' + report.id + ' to "' + nextStatus + '".', 'success');
      CampusFix.App.refreshBadges();
      render();
    });
  }

  CampusFix.Views = CampusFix.Views || {};
  CampusFix.Views.staff = { render };
})(window);
