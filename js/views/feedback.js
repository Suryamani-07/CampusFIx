(function (global) {
  'use strict';

  const CampusFix = (global.CampusFix = global.CampusFix || {});

  let selectedRating = 0;

  const RATING_LABELS = {
    1: 'Very Hard',
    2: 'Difficult',
    3: 'Neutral',
    4: 'Easy',
    5: 'Very Easy'
  };

  function render() {
    const container = document.getElementById('view-feedback');
    if (!container) return;

    const stats = CampusFix.Storage.getFeedbackStats();
    const { renderHorizontalBarChart } = CampusFix.Charts;
    const { escapeHtml, formatDateTime } = CampusFix.Utils;

    const ratingButtons = [1, 2, 3, 4, 5]
      .map((num) => {
        const isSelected = selectedRating === num;
        return (
          '<button type="button" class="rating-btn' +
          (isSelected ? ' selected' : '') +
          '" data-rating="' +
          num +
          '" aria-pressed="' +
          (isSelected ? 'true' : 'false') +
          '">' +
          '<span class="rating-num">' +
          num +
          ' ★</span>' +
          '<span class="rating-text">' +
          RATING_LABELS[num] +
          '</span>' +
          '</button>'
        );
      })
      .join('');

    const distributionEntries = [5, 4, 3, 2, 1].map((star) => ({
      label: star + ' Star' + (star > 1 ? 's' : '') + ' (' + RATING_LABELS[star] + ')',
      value: stats.distribution[star] || 0,
      color: star >= 4 ? '#0d9488' : star === 3 ? '#d97706' : '#dc2626'
    }));

    const commentsHtml = stats.items.length
      ? stats.items
          .map((item) => {
            return (
              '<div style="padding:12px 0;border-bottom:1px solid var(--border-color);">' +
              '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:4px;">' +
              '<div style="display:flex;align-items:center;gap:8px;">' +
              '<span class="badge badge-category">' +
              item.rating +
              ' / 5 ★</span>' +
              '</div>' +
              '<span class="form-hint">' +
              escapeHtml(formatDateTime(item.createdAt)) +
              '</span>' +
              '</div>' +
              '<p style="margin:4px 0 0;font-size:0.89rem;color:var(--text-primary);">' +
              (item.comment ? escapeHtml(item.comment) : '<em style="color:var(--text-muted);">No written comment provided.</em>') +
              '</p>' +
              '</div>'
            );
          })
          .join('')
      : '<div class="empty-state"><p>No feedback entries yet.</p></div>';

    container.innerHTML =
      '<div class="grid-2" style="align-items:start;">' +
      '<div class="card">' +
      '<div class="card-header">' +
      '<div>' +
      '<h2 class="card-title">Rate Reporting Experience</h2>' +
      '<p class="card-subtitle">Supports our usability evaluation plan: rate ease of use from 1 to 5.</p>' +
      '</div>' +
      '</div>' +
      '<form id="feedback-form" novalidate>' +
      '<div class="form-group" style="margin-bottom:16px;">' +
      '<label class="form-label">How easy was it to report or track an issue? <span class="required-star">*</span></label>' +
      '<div class="rating-group" role="group" aria-label="Rating from 1 to 5">' +
      ratingButtons +
      '</div>' +
      '<span class="form-error" id="err-feedback-rating"></span>' +
      '</div>' +
      '<div class="form-group" style="margin-bottom:16px;">' +
      '<label class="form-label" for="feedback-comment">Comments or Suggestions (Optional)</label>' +
      '<textarea id="feedback-comment" class="form-control" maxlength="300" style="min-height:95px;" placeholder="Share what worked well or what could be clearer..."></textarea>' +
      '</div>' +
      '<button type="submit" class="btn btn-primary btn-full">Submit Feedback</button>' +
      '</form>' +
      '</div>' +
      '<div class="card">' +
      '<div class="card-header">' +
      '<div>' +
      '<h2 class="card-title">Feedback Statistics</h2>' +
      '<p class="card-subtitle">Aggregated locally from student usability responses</p>' +
      '</div>' +
      '</div>' +
      '<div class="grid-2" style="gap:12px;margin-bottom:18px;">' +
      '<div class="stat-card" style="background:var(--navy-50);">' +
      '<span class="stat-label">Average Rating</span>' +
      '<div class="stat-value">' +
      escapeHtml(stats.average) +
      ' <span style="font-size:1rem;font-weight:600;color:var(--text-muted);">/ 5</span></div>' +
      '</div>' +
      '<div class="stat-card" style="background:var(--teal-50);">' +
      '<span class="stat-label">Total Responses</span>' +
      '<div class="stat-value">' +
      stats.total +
      '</div>' +
      '</div>' +
      '</div>' +
      renderHorizontalBarChart(distributionEntries, { showPercent: true }) +
      '</div>' +
      '</div>' +
      '<div class="card" style="margin-top:20px;">' +
      '<div class="card-header">' +
      '<div>' +
      '<h3 class="card-title">Recent Student Feedback</h3>' +
      '<p class="card-subtitle">Saved locally in browser storage</p>' +
      '</div>' +
      '</div>' +
      '<div>' +
      commentsHtml +
      '</div>' +
      '</div>';

    container.querySelectorAll('[data-rating]').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedRating = Number(btn.getAttribute('data-rating'));
        container.querySelectorAll('[data-rating]').forEach((b) => {
          const active = Number(b.getAttribute('data-rating')) === selectedRating;
          b.classList.toggle('selected', active);
          b.setAttribute('aria-pressed', active ? 'true' : 'false');
        });
        const errEl = container.querySelector('#err-feedback-rating');
        if (errEl) errEl.textContent = '';
      });
    });

    const form = container.querySelector('#feedback-form');
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const errEl = container.querySelector('#err-feedback-rating');
      if (!selectedRating || selectedRating < 1 || selectedRating > 5) {
        errEl.textContent = 'Please select a rating from 1 to 5 before submitting.';
        CampusFix.Utils.showToast('Please select a rating from 1 to 5.', 'error');
        return;
      }

      const comment = container.querySelector('#feedback-comment').value;
      const saved = CampusFix.Storage.addFeedback({
        rating: selectedRating,
        comment
      });

      if (!saved.ok) {
        CampusFix.Utils.showToast(saved.error, 'error');
        return;
      }

      selectedRating = 0;
      CampusFix.Utils.showToast('Thank you! Your feedback has been saved.', 'success');
      render();
    });
  }

  CampusFix.Views = CampusFix.Views || {};
  CampusFix.Views.feedback = { render };
})(window);
