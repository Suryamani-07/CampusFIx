(function (global) {
  'use strict';

  const CampusFix = (global.CampusFix = global.CampusFix || {});

  function render() {
    const container = document.getElementById('view-analytics');
    if (!container) return;

    const metrics = CampusFix.Storage.getReportMetrics();
    const { renderHorizontalBarChart, renderStatusDonutChart } = CampusFix.Charts;
    const { escapeHtml } = CampusFix.Utils;

    const resolutionRate =
      metrics.total > 0 ? Math.round((metrics.resolved / metrics.total) * 100) : 0;

    const categoryEntries = CampusFix.Data.CATEGORIES.map((cat) => ({
      label: cat,
      value: metrics.byCategory[cat] || 0
    })).sort((a, b) => b.value - a.value);

    const locationEntries = Object.keys(metrics.byBuilding)
      .map((building) => ({
        label: building,
        value: metrics.byBuilding[building]
      }))
      .sort((a, b) => b.value - a.value);

    const topCategory =
      categoryEntries.length && categoryEntries[0].value > 0
        ? categoryEntries[0].label + ' (' + categoryEntries[0].value + ')'
        : 'None yet';

    const topLocation =
      locationEntries.length && locationEntries[0].value > 0
        ? locationEntries[0].label + ' (' + locationEntries[0].value + ')'
        : 'None yet';

    container.innerHTML =
      '<div class="stats-grid">' +
      '<div class="stat-card">' +
      '<div class="stat-top"><span class="stat-label">Total Complaints</span></div>' +
      '<div class="stat-value">' +
      metrics.total +
      '</div>' +
      '<div class="stat-hint">Across all campus blocks</div>' +
      '</div>' +
      '<div class="stat-card">' +
      '<div class="stat-top"><span class="stat-label">Resolution Rate</span></div>' +
      '<div class="stat-value">' +
      resolutionRate +
      '%</div>' +
      '<div class="stat-hint">' +
      metrics.resolved +
      ' of ' +
      metrics.total +
      ' resolved</div>' +
      '</div>' +
      '<div class="stat-card">' +
      '<div class="stat-top"><span class="stat-label">Most Common Category</span></div>' +
      '<div class="stat-value" style="font-size:1.25rem;padding-top:6px;">' +
      escapeHtml(topCategory) +
      '</div>' +
      '<div class="stat-hint">Direct count from stored reports</div>' +
      '</div>' +
      '<div class="stat-card">' +
      '<div class="stat-top"><span class="stat-label">Highest Reported Area</span></div>' +
      '<div class="stat-value" style="font-size:1.15rem;padding-top:6px;">' +
      escapeHtml(topLocation) +
      '</div>' +
      '<div class="stat-hint">Helps staff spot recurring hotspots</div>' +
      '</div>' +
      '</div>' +
      '<div class="grid-2">' +
      '<div class="card">' +
      '<div class="card-header">' +
      '<div>' +
      '<h2 class="card-title">Complaints by Status</h2>' +
      '<p class="card-subtitle">Distribution across the 4-stage tracking workflow</p>' +
      '</div>' +
      '</div>' +
      renderStatusDonutChart(metrics.byStatus) +
      '</div>' +
      '<div class="card">' +
      '<div class="card-header">' +
      '<div>' +
      '<h2 class="card-title">Complaints by Category</h2>' +
      '<p class="card-subtitle">Helps identify which maintenance skills are needed most</p>' +
      '</div>' +
      '</div>' +
      renderHorizontalBarChart(categoryEntries, { showPercent: true }) +
      '</div>' +
      '</div>' +
      '<div class="card" style="margin-top:20px;">' +
      '<div class="card-header">' +
      '<div>' +
      '<h2 class="card-title">Complaints by Location (Building)</h2>' +
      '<p class="card-subtitle">Step 4 (Learn): Spot campus areas needing preventive checks</p>' +
      '</div>' +
      '</div>' +
      renderHorizontalBarChart(locationEntries, { showPercent: true }) +
      '</div>';
  }

  CampusFix.Views = CampusFix.Views || {};
  CampusFix.Views.analytics = { render };
})(window);
