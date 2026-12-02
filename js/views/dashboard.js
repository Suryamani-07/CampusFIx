(function (global) {
  'use strict';

  const CampusFix = (global.CampusFix = global.CampusFix || {});

  function render() {
    const container = document.getElementById('view-dashboard');
    if (!container) return;

    const metrics = CampusFix.Storage.getReportMetrics();
    const recentReports = CampusFix.Storage.getReports().slice(0, 6);
    const { escapeHtml, formatDate, formatLocation, statusBadge } = CampusFix.Utils;

    const rowsHtml = recentReports.length
      ? recentReports
          .map((report) => {
            return (
              '<tr>' +
              '<td>' +
              '<span class="code-id">' +
              escapeHtml(report.id) +
              '</span>' +
              '</td>' +
              '<td><span class="badge badge-category">' +
              escapeHtml(report.category) +
              '</span></td>' +
              '<td>' +
              escapeHtml(formatLocation(report)) +
              '</td>' +
              '<td>' +
              escapeHtml(formatDate(report.createdAt)) +
              '</td>' +
              '<td>' +
              statusBadge(report.status) +
              '</td>' +
              '<td>' +
              '<button type="button" class="btn btn-secondary btn-sm" data-dash-view="' +
              escapeHtml(report.id) +
              '">Track</button>' +
              '</td>' +
              '</tr>'
            );
          })
          .join('')
      : '<tr><td colspan="6"><div class="empty-state"><h3>No reports yet</h3><p>Submit a campus issue to get started.</p></div></td></tr>';

    container.innerHTML =
      '<div class="hero-banner">' +
      '<div>' +
      '<h2 class="hero-title">Make campus problems visible. Make follow-up easier.</h2>' +
      '<p class="hero-description">One shared place for students to log maintenance issues with clear location details, and for campus staff to review, update status, and spot recurring patterns.</p>' +
      '</div>' +
      '<div class="hero-actions">' +
      '<button type="button" class="btn btn-primary" data-navigate="report">+ Report an Issue</button>' +
      '<button type="button" class="btn btn-secondary" data-navigate="my-reports">Track My Reports</button>' +
      '</div>' +
      '</div>' +
      '<div class="workflow-grid" aria-label="CampusFix workflow">' +
      '<div class="workflow-step"><div class="workflow-num">01</div><div><div class="workflow-step-title">Report</div><div class="workflow-step-desc">Student submits issue, location &amp; optional photo</div></div></div>' +
      '<div class="workflow-step"><div class="workflow-num">02</div><div><div class="workflow-step-title">Review</div><div class="workflow-step-desc">Authorized staff inspect the structured queue</div></div></div>' +
      '<div class="workflow-step"><div class="workflow-num">03</div><div><div class="workflow-step-title">Update</div><div class="workflow-step-desc">Status &amp; staff remarks reflect in student tracking</div></div></div>' +
      '<div class="workflow-step"><div class="workflow-num">04</div><div><div class="workflow-step-title">Learn</div><div class="workflow-step-desc">Analytics reveal common issue patterns</div></div></div>' +
      '</div>' +
      '<div class="stats-grid">' +
      '<div class="stat-card">' +
      '<div class="stat-top"><span class="stat-label">Total Reports</span><div class="stat-icon navy"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg></div></div>' +
      '<div class="stat-value">' +
      metrics.total +
      '</div>' +
      '<div class="stat-hint">All logged campus reports</div>' +
      '</div>' +
      '<div class="stat-card">' +
      '<div class="stat-top"><span class="stat-label">Open Reports</span><div class="stat-icon amber"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg></div></div>' +
      '<div class="stat-value">' +
      metrics.open +
      '</div>' +
      '<div class="stat-hint">' +
      metrics.submitted +
      ' Submitted · ' +
      metrics.underReview +
      ' Under Review</div>' +
      '</div>' +
      '<div class="stat-card">' +
      '<div class="stat-top"><span class="stat-label">In-Progress Reports</span><div class="stat-icon cyan"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg></div></div>' +
      '<div class="stat-value">' +
      metrics.inProgress +
      '</div>' +
      '<div class="stat-hint">Currently being addressed</div>' +
      '</div>' +
      '<div class="stat-card">' +
      '<div class="stat-top"><span class="stat-label">Resolved Reports</span><div class="stat-icon teal"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg></div></div>' +
      '<div class="stat-value">' +
      metrics.resolved +
      '</div>' +
      '<div class="stat-hint">Completed &amp; closed</div>' +
      '</div>' +
      '</div>' +
      '<div class="card">' +
      '<div class="card-header">' +
      '<div>' +
      '<h3 class="card-title">Recent Complaints</h3>' +
      '<p class="card-subtitle">Latest campus issues across student and staff views (shared local storage)</p>' +
      '</div>' +
      '<button type="button" class="btn btn-secondary btn-sm" data-navigate="my-reports">View All Reports</button>' +
      '</div>' +
      '<div class="table-wrap">' +
      '<table class="data-table">' +
      '<thead><tr>' +
      '<th>Report ID</th>' +
      '<th>Category</th>' +
      '<th>Location</th>' +
      '<th>Date</th>' +
      '<th>Status</th>' +
      '<th>Action</th>' +
      '</tr></thead>' +
      '<tbody>' +
      rowsHtml +
      '</tbody>' +
      '</table>' +
      '</div>' +
      '</div>';

    container.querySelectorAll('[data-navigate]').forEach((btn) => {
      btn.addEventListener('click', () => {
        CampusFix.App.navigate(btn.getAttribute('data-navigate'));
      });
    });

    container.querySelectorAll('[data-dash-view]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-dash-view');
        CampusFix.App.navigate('my-reports', { searchId: id });
      });
    });
  }

  CampusFix.Views = CampusFix.Views || {};
  CampusFix.Views.dashboard = { render };
})(window);
