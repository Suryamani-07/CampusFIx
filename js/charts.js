(function (global) {
  'use strict';

  const CampusFix = (global.CampusFix = global.CampusFix || {});

  // Horizontal bars. entries: [{ label, value, tone? }] where tone is a CSS colour/var.
  function renderHorizontalBarChart(entries, options) {
    const { escapeHtml } = CampusFix.Utils;
    const opts = options || {};
    const total = entries.reduce((sum, item) => sum + item.value, 0);
    const max = Math.max(1, ...entries.map((item) => item.value));

    if (!entries.length || total === 0) {
      return '<p class="empty-note">Nothing to show yet.</p>';
    }

    return (
      '<ul class="bars">' +
      entries
        .map((item) => {
          const pct = Math.round((item.value / max) * 100);
          const share = Math.round((item.value / total) * 100);
          const tone = item.tone ? ' style="--bar:' + item.tone + '"' : '';
          return (
            '<li class="bar-row"' +
            tone +
            '>' +
            '<div class="bar-label"><span>' +
            escapeHtml(item.label) +
            '</span><span class="bar-value num">' +
            item.value +
            (opts.showPercent ? '<span class="bar-share"> ' + share + '%</span>' : '') +
            '</span></div>' +
            '<div class="bar-track" aria-hidden="true"><div class="bar-fill" style="width:' +
            pct +
            '%"></div></div>' +
            '</li>'
          );
        })
        .join('') +
      '</ul>'
    );
  }

  // One segmented bar for the four statuses, with a legend underneath.
  function renderStatusStrip(byStatus) {
    const { escapeHtml, statusKey } = CampusFix.Utils;
    const statuses = CampusFix.Data.STATUSES;
    const total = statuses.reduce((sum, s) => sum + (byStatus[s] || 0), 0);

    if (total === 0) {
      return '<p class="empty-note">No reports yet.</p>';
    }

    const segments = statuses
      .filter((s) => byStatus[s])
      .map(
        (s) =>
          '<span class="strip-seg" data-status="' +
          statusKey(s) +
          '" style="flex-grow:' +
          byStatus[s] +
          '"></span>'
      )
      .join('');

    const legend = statuses
      .map(
        (s) =>
          '<li data-status="' +
          statusKey(s) +
          '"><span class="strip-key" aria-hidden="true"></span>' +
          escapeHtml(s) +
          ' <strong class="num">' +
          (byStatus[s] || 0) +
          '</strong></li>'
      )
      .join('');

    const label = statuses.map((s) => (byStatus[s] || 0) + ' ' + s).join(', ');

    return (
      '<div class="strip" role="img" aria-label="' +
      escapeHtml(label) +
      '">' +
      segments +
      '</div>' +
      '<ul class="strip-legend">' +
      legend +
      '</ul>'
    );
  }

  CampusFix.Charts = {
    renderHorizontalBarChart,
    renderStatusStrip
  };
})(window);
