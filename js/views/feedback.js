(function (global) {
  'use strict';

  const CampusFix = (global.CampusFix = global.CampusFix || {});

  const RATING_LABELS = {
    1: 'Hard',
    2: 'Tricky',
    3: 'Okay',
    4: 'Easy',
    5: 'Effortless'
  };

  let selectedRating = 0;
  let justSent = false;

  function render() {
    const container = document.getElementById('view-feedback');
    if (!container) return;

    const stats = CampusFix.Storage.getFeedbackStats();
    const { escapeHtml, timeAgo } = CampusFix.Utils;

    const choices = [1, 2, 3, 4, 5]
      .map(
        (n) =>
          '<label class="choice rating">' +
          '<input class="visually-hidden" type="radio" name="rating" value="' +
          n +
          '"' +
          (selectedRating === n ? ' checked' : '') +
          '>' +
          '<span class="rating-num num">' +
          n +
          '</span>' +
          '<span class="rating-word">' +
          RATING_LABELS[n] +
          '</span>' +
          '</label>'
      )
      .join('');

    const distribution = [5, 4, 3, 2, 1].map((n) => ({
      label: n + ', ' + RATING_LABELS[n],
      value: stats.distribution[n] || 0
    }));

    const quotes = stats.items
      .filter((i) => i.comment)
      .slice(0, 4)
      .map(
        (i) =>
          '<li><blockquote class="quote"><p>' +
          escapeHtml(i.comment) +
          '</p><cite><span class="num">' +
          i.rating +
          '/5</span>, ' +
          escapeHtml(timeAgo(i.createdAt)) +
          '</cite></blockquote></li>'
      )
      .join('');

    container.innerHTML =
      '<div class="feedback-wrap">' +
      '<form class="panel feedback-card" id="feedback-form" novalidate>' +
      (justSent
        ? '<p class="feedback-thanks" role="status">Thanks. Your rating helps us make reporting simpler.</p>'
        : '') +
      '<h1 class="page-title">How easy was it?</h1>' +
      '<p class="page-lead">Rate how simple it was to report or track an issue.</p>' +
      '<div class="rating-row" role="radiogroup" aria-label="Rating from 1, hard, to 5, effortless">' +
      choices +
      '</div>' +
      '<p class="field-error" id="err-rating"></p>' +
      '<div class="field">' +
      '<label class="field-label" for="feedback-comment">Anything we should change? <span class="field-optional">optional</span></label>' +
      '<textarea id="feedback-comment" class="input textarea textarea-sm" maxlength="300" placeholder="What worked, or what got in the way"></textarea>' +
      '</div>' +
      '<button type="submit" class="btn btn-primary btn-lg btn-full">Send feedback</button>' +
      '</form>' +
      '<section class="feedback-results" aria-labelledby="fb-results">' +
      '<h2 class="section-title" id="fb-results">What students say</h2>' +
      (stats.total
        ? '<p class="feedback-score"><span class="display num">' +
          escapeHtml(stats.average) +
          '</span> out of 5, from ' +
          stats.total +
          (stats.total === 1 ? ' rating' : ' ratings') +
          '</p>' +
          CampusFix.Charts.renderHorizontalBarChart(distribution) +
          (quotes ? '<ul class="quotes">' + quotes + '</ul>' : '')
        : '<p class="empty-note">No ratings yet. Yours will be the first.</p>') +
      '</section>' +
      '</div>';

    container.querySelectorAll('input[name="rating"]').forEach((input) => {
      input.addEventListener('change', () => {
        selectedRating = Number(input.value);
        container.querySelector('#err-rating').textContent = '';
      });
    });

    container.querySelector('#feedback-form').addEventListener('submit', (event) => {
      event.preventDefault();
      if (!selectedRating) {
        container.querySelector('#err-rating').textContent = 'Choose a rating from 1 to 5.';
        const first = container.querySelector('input[name="rating"]');
        if (first) first.focus();
        return;
      }

      const saved = CampusFix.Storage.addFeedback({
        rating: selectedRating,
        comment: container.querySelector('#feedback-comment').value
      });
      if (!saved.ok) {
        CampusFix.Utils.showToast(saved.error, 'error');
        return;
      }

      selectedRating = 0;
      justSent = true;
      CampusFix.Utils.showToast('Feedback sent.', 'success');
      render();
      justSent = false;
    });
  }

  CampusFix.Views = CampusFix.Views || {};
  CampusFix.Views.feedback = { render };
})(window);
