(function (global) {
  'use strict';

  const CampusFix = (global.CampusFix = global.CampusFix || {});

  function renderHorizontalBarChart(entries, options) {
    const { escapeHtml } = CampusFix.Utils;
    const opts = options || {};
    const total = entries.reduce((sum, item) => sum + item.value, 0);
    const max = Math.max(1, ...entries.map((item) => item.value));

    if (!entries.length || total === 0) {
      return '<div class="empty-state"><p>No report data available yet.</p></div>';
    }

    return (
      '<div class="chart-bar-list">' +
      entries
        .map((item) => {
          const pct = Math.round((item.value / max) * 100);
          const share = total > 0 ? Math.round((item.value / total) * 100) : 0;
          const fillStyle = item.color ? 'background:' + item.color + ';' : '';
          return (
            '<div class="chart-bar-row">' +
            '<div class="chart-bar-label-row">' +
            '<span>' +
            escapeHtml(item.label) +
            '</span>' +
            '<span>' +
            item.value +
            (opts.showPercent ? ' (' + share + '%)' : '') +
            '</span>' +
            '</div>' +
            '<div class="chart-bar-track" role="progressbar" aria-valuenow="' +
            item.value +
            '" aria-valuemin="0" aria-valuemax="' +
            max +
            '">' +
            '<div class="chart-bar-fill" style="width:' +
            pct +
            '%;' +
            fillStyle +
            '"></div>' +
            '</div>' +
            '</div>'
          );
        })
        .join('') +
      '</div>'
    );
  }

  function renderStatusDonutChart(byStatus) {
    const { escapeHtml } = CampusFix.Utils;
    const statuses = CampusFix.Data.STATUSES;
    const total = statuses.reduce((sum, s) => sum + (byStatus[s] || 0), 0);

    if (total === 0) {
      return '<div class="empty-state"><p>No complaints recorded yet.</p></div>';
    }

    const size = 160;
    const strokeWidth = 24;
    const radius = (size - strokeWidth) / 2;
    const circumference = 2 * Math.PI * radius;
    let cumulative = 0;

    const segments = statuses
      .map((status) => {
        const count = byStatus[status] || 0;
        if (count === 0) return '';
        const fraction = count / total;
        const dashLength = fraction * circumference;
        const dashOffset = -cumulative * circumference;
        cumulative += fraction;
        const color = CampusFix.Data.STATUS_META[status].color;

        return (
          '<circle cx="' +
          size / 2 +
          '" cy="' +
          size / 2 +
          '" r="' +
          radius +
          '" fill="none" stroke="' +
          color +
          '" stroke-width="' +
          strokeWidth +
          '" stroke-dasharray="' +
          dashLength.toFixed(2) +
          ' ' +
          circumference.toFixed(2) +
          '" stroke-dashoffset="' +
          dashOffset.toFixed(2) +
          '" transform="rotate(-90 ' +
          size / 2 +
          ' ' +
          size / 2 +
          ')"/>'
        );
      })
      .join('');

    const legend = statuses
      .map((status) => {
        const count = byStatus[status] || 0;
        const pct = Math.round((count / total) * 100);
        const color = CampusFix.Data.STATUS_META[status].color;
        return (
          '<div class="legend-item">' +
          '<div class="legend-left">' +
          '<span class="legend-swatch" style="background-color:' +
          color +
          ';"></span>' +
          '<span>' +
          escapeHtml(status) +
          '</span>' +
          '</div>' +
          '<strong>' +
          count +
          ' (' +
          pct +
          '%)</strong>' +
          '</div>'
        );
      })
      .join('');

    return (
      '<div class="donut-layout">' +
      '<svg width="' +
      size +
      '" height="' +
      size +
      '" viewBox="0 0 ' +
      size +
      ' ' +
      size +
      '" role="img" aria-label="Complaints by status chart">' +
      '<circle cx="' +
      size / 2 +
      '" cy="' +
      size / 2 +
      '" r="' +
      radius +
      '" fill="none" stroke="#e2e8f0" stroke-width="' +
      strokeWidth +
      '"/>' +
      segments +
      '<text x="50%" y="48%" text-anchor="middle" font-size="24" font-weight="800" fill="#0f2744">' +
      total +
      '</text>' +
      '<text x="50%" y="63%" text-anchor="middle" font-size="11" font-weight="600" fill="#64748b">TOTAL</text>' +
      '</svg>' +
      '<div class="donut-legend">' +
      legend +
      '</div>' +
      '</div>'
    );
  }

  CampusFix.Charts = {
    renderHorizontalBarChart,
    renderStatusDonutChart
  };
})(window);
