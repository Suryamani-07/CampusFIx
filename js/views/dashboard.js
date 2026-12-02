(function (global) {
  'use strict';

  const CampusFix = (global.CampusFix = global.CampusFix || {});

  function greeting() {
    const h = new Date().getHours();
    if (h < 12) return 'Good morning.';
    if (h < 17) return 'Good afternoon.';
    return 'Good evening.';
  }

  function reportRow(report) {
    const { escapeHtml, timeAgo, shortBuilding, statusBadge, categoryIcon } = CampusFix.Utils;
    return (
      '<li>' +
      '<button type="button" class="report-line" data-track="' +
      escapeHtml(report.id) +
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
      statusBadge(report.status) +
      '</button>' +
      '</li>'
    );
  }

  function render() {
    const container = document.getElementById('view-home');
    if (!container) return;

    const { escapeHtml, categoryIcon } = CampusFix.Utils;
    const { CATEGORIES, CATEGORY_META } = CampusFix.Data;
    const reports = CampusFix.Storage.getReports();
    const metrics = CampusFix.Storage.getReportMetrics();
    const recent = reports.slice(0, 5);
    const fixDays = CampusFix.Utils.averageFixDays(reports);

    const tiles = CATEGORIES.map(
      (cat) =>
        '<button type="button" class="cat-tile" data-start="' +
        escapeHtml(cat) +
        '">' +
        '<span class="cat-tile-icon">' +
        categoryIcon(cat, 26) +
        '</span>' +
        '<span class="cat-tile-name">' +
        escapeHtml(cat) +
        '</span>' +
        '<span class="cat-tile-hint">' +
        escapeHtml(CATEGORY_META[cat].hint) +
        '</span>' +
        '</button>'
    ).join('');

    const waiting = metrics.submitted + metrics.underReview;

    const pulse =
      metrics.total === 0
        ? '<p class="pulse-sentence">No reports yet. Be the first to flag something.</p>'
        : '<p class="pulse-sentence">' +
          '<strong class="num">' +
          metrics.inProgress +
          '</strong> ' +
          (metrics.inProgress === 1 ? 'issue is' : 'issues are') +
          ' being fixed right now, <strong class="num">' +
          waiting +
          '</strong> ' +
          (waiting === 1 ? 'is' : 'are') +
          ' waiting for review, and <strong class="num">' +
          metrics.resolved +
          '</strong> ' +
          (metrics.resolved === 1 ? 'has' : 'have') +
          ' been sorted.</p>';

    container.innerHTML =
      '<div class="home-hero">' +
      '<h1 class="page-title home-title">' +
      greeting() +
      '</h1>' +
      '<p class="page-lead">Something broken on campus? Tell us what and where, and follow it until it’s fixed.</p>' +
      '</div>' +
      '<section class="home-start" aria-labelledby="start-heading">' +
      '<h2 id="start-heading" class="section-title">What needs fixing?</h2>' +
      '<div class="cat-grid">' +
      tiles +
      '</div>' +
      '</section>' +
      '<div class="home-columns">' +
      '<section class="panel" aria-labelledby="recent-heading">' +
      '<div class="panel-head">' +
      '<h2 id="recent-heading" class="section-title">Recent reports</h2>' +
      '<a href="#my-reports" class="text-link" data-go="my-reports">See all</a>' +
      '</div>' +
      (recent.length
        ? '<ul class="report-lines">' + recent.map(reportRow).join('') + '</ul>'
        : '<p class="empty-note">No reports yet. Pick a category above to make the first one.</p>') +
      '</section>' +
      '<aside class="home-side">' +
      '<section class="panel panel-tinted" aria-labelledby="pulse-heading">' +
      '<h2 id="pulse-heading" class="section-title">Campus right now</h2>' +
      pulse +
      CampusFix.Charts.renderStatusStrip(metrics.byStatus) +
      (fixDays !== null ? '<p class="pulse-foot">' + 'Fixes take about ' + escapeHtml(CampusFix.Utils.describeDays(fixDays)) + ' on average.' + '</p>' : '') +
      '</section>' +
      '<form class="panel lookup" id="home-lookup" novalidate>' +
      '<label for="home-lookup-input" class="section-title">Have a report ID?</label>' +
      '<div class="lookup-row">' +
      '<input id="home-lookup-input" class="input" type="text" inputmode="text" autocomplete="off" placeholder="CF-2026-108">' +
      '<button type="submit" class="btn btn-secondary">Track</button>' +
      '</div>' +
      '</form>' +
      '</aside>' +
      '</div>';

    container.querySelectorAll('[data-start]').forEach((btn) => {
      btn.addEventListener('click', () => {
        CampusFix.App.navigate('report', { category: btn.getAttribute('data-start') });
      });
    });

    container.querySelectorAll('[data-track]').forEach((btn) => {
      btn.addEventListener('click', () => {
        CampusFix.App.navigate('my-reports', { searchId: btn.getAttribute('data-track') });
      });
    });

    container.querySelectorAll('[data-go]').forEach((link) => {
      link.addEventListener('click', (event) => {
        event.preventDefault();
        CampusFix.App.navigate(link.getAttribute('data-go'));
      });
    });

    container.querySelector('#home-lookup').addEventListener('submit', (event) => {
      event.preventDefault();
      const value = container.querySelector('#home-lookup-input').value.trim();
      CampusFix.App.navigate('my-reports', { searchId: value });
    });
  }

  CampusFix.Views = CampusFix.Views || {};
  CampusFix.Views.home = { render };
})(window);
