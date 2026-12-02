(function (global) {
  'use strict';

  const CampusFix = (global.CampusFix = global.CampusFix || {});

  function render() {
    const container = document.getElementById('view-analytics');
    if (!container) return;

    const { escapeHtml, shortBuilding, averageFixDays, describeDays } = CampusFix.Utils;
    const { renderHorizontalBarChart, renderStatusStrip } = CampusFix.Charts;
    const reports = CampusFix.Storage.getReports();
    const metrics = CampusFix.Storage.getReportMetrics();

    const rate = metrics.total ? Math.round((metrics.resolved / metrics.total) * 100) : 0;
    const fixDays = averageFixDays(reports);

    const categoryEntries = CampusFix.Data.CATEGORIES.map((cat) => ({
      label: cat,
      value: metrics.byCategory[cat] || 0
    })).sort((a, b) => b.value - a.value);

    const buildingEntries = Object.keys(metrics.byBuilding)
      .map((b) => ({ label: shortBuilding(b), full: b, value: metrics.byBuilding[b] }))
      .sort((a, b) => b.value - a.value);

    let summary = 'No reports yet, so there is nothing to learn from.';
    if (metrics.total) {
      const top = categoryEntries[0];
      const inTop = reports.filter((r) => r.category === top.label);
      const byB = {};
      inTop.forEach((r) => (byB[r.building] = (byB[r.building] || 0) + 1));
      const topB = Object.keys(byB).sort((a, b) => byB[b] - byB[a])[0];
      const leaders = categoryEntries.filter((e) => e.value === top.value).map((e) => e.label);
      const tie = leaders.length > 1;
      const leaderText = tie
        ? leaders.slice(0, -1).join(', ') + ' and ' + leaders[leaders.length - 1] + ' are reported most often'
        : top.label + ' is the most reported issue';

      summary =
        leaderText +
        (topB && !tie ? ', mostly in ' + shortBuilding(topB) : '') +
        '. ' +
        rate +
        '% of reports are resolved' +
        (fixDays !== null ? ', and fixes take about ' + describeDays(fixDays) + '.' : '.');
    }

    container.innerHTML =
      '<div class="page-head">' +
      '<h1 class="page-title">Campus insights</h1>' +
      '<p class="page-lead">' +
      escapeHtml(summary) +
      '</p>' +
      '</div>' +
      '<section class="panel figures" aria-label="Key figures">' +
      '<div class="figure"><span class="figure-value num">' +
      metrics.total +
      '</span><span class="figure-label">reports logged</span></div>' +
      '<div class="figure"><span class="figure-value num">' +
      rate +
      '%</span><span class="figure-label">resolved</span></div>' +
      '<div class="figure"><span class="figure-value num">' +
      (fixDays !== null ? escapeHtml(describeDays(fixDays)) : '—') +
      '</span><span class="figure-label">average time to fix</span></div>' +
      '<div class="figure"><span class="figure-value num">' +
      (metrics.open + metrics.inProgress) +
      '</span><span class="figure-label">still open</span></div>' +
      '</section>' +
      '<section class="panel" aria-labelledby="ins-status">' +
      '<h2 class="section-title" id="ins-status">Where things stand</h2>' +
      renderStatusStrip(metrics.byStatus) +
      '</section>' +
      '<div class="two-col">' +
      '<section class="panel" aria-labelledby="ins-cat">' +
      '<h2 class="section-title" id="ins-cat">By category</h2>' +
      '<p class="section-help">Shows which repair skills are needed most.</p>' +
      renderHorizontalBarChart(categoryEntries, { showPercent: true }) +
      '</section>' +
      '<section class="panel" aria-labelledby="ins-bld">' +
      '<h2 class="section-title" id="ins-bld">By building</h2>' +
      '<p class="section-help">Places that may need a preventive check.</p>' +
      renderHorizontalBarChart(buildingEntries, { showPercent: true }) +
      '</section>' +
      '</div>';
  }

  CampusFix.Views = CampusFix.Views || {};
  CampusFix.Views.analytics = { render };
})(window);
