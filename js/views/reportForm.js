(function (global) {
  'use strict';

  const CampusFix = (global.CampusFix = global.CampusFix || {});

  const STEPS = [
    { title: 'What’s wrong?', help: 'Pick the closest match. You can add details later.' },
    { title: 'Where is it?', help: 'The more exact, the faster someone finds it.' },
    { title: 'Tell us more', help: 'A sentence or two is plenty. A photo helps too.' }
  ];

  function freshState() {
    return {
      step: 1,
      category: '',
      building: '',
      floor: '',
      room: '',
      description: '',
      imageData: null,
      created: null
    };
  }

  let state = freshState();
  let container = null;

  /* ---------- Render ---------- */

  function render(params) {
    container = document.getElementById('view-report');
    if (!container) return;

    if (params && typeof params.category === 'string' && CampusFix.Data.CATEGORIES.includes(params.category)) {
      state = freshState();
      state.category = params.category;
      state.step = 2;
    }

    if (state.created) {
      renderConfirmation();
      return;
    }

    container.innerHTML =
      '<div class="page-head">' +
      '<h1 class="page-title">Report an issue</h1>' +
      '<p class="page-lead">Three quick steps. No sign-in, no personal details.</p>' +
      '</div>' +
      '<div class="flow-layout">' +
      '<form class="panel flow" id="flow-form" novalidate>' +
      '<div class="stepper" aria-hidden="true"><i></i><i></i><i></i></div>' +
      '<p class="step-count" id="step-count" aria-live="polite"></p>' +
      '<div class="step-host" id="step-host"></div>' +
      '<div class="flow-actions">' +
      '<button type="button" class="btn btn-quiet" id="flow-back">Back</button>' +
      '<button type="submit" class="btn btn-primary btn-lg" id="flow-next">Continue</button>' +
      '</div>' +
      '</form>' +
      '<aside class="panel summary" id="flow-summary" aria-label="Your report so far"></aside>' +
      '</div>';

    container.querySelector('#flow-form').addEventListener('submit', (event) => {
      event.preventDefault();
      next();
    });
    container.querySelector('#flow-back').addEventListener('click', back);

    renderStep(null);
  }

  function renderStep(direction) {
    const host = container.querySelector('#step-host');
    const meta = STEPS[state.step - 1];

    container.querySelectorAll('.stepper i').forEach((bar, idx) => {
      bar.className = idx + 1 < state.step ? 'done' : idx + 1 === state.step ? 'current' : '';
    });
    container.querySelector('#step-count').textContent = 'Step ' + state.step + ' of 3';

    const backBtn = container.querySelector('#flow-back');
    backBtn.hidden = state.step === 1;
    container.querySelector('#flow-next').textContent = state.step === 3 ? 'Send report' : 'Continue';

    const body = state.step === 1 ? stepWhat() : state.step === 2 ? stepWhere() : stepDetails();

    host.innerHTML =
      '<div class="step' +
      (direction ? ' slide-' + direction : '') +
      '" role="group" aria-labelledby="step-title">' +
      '<h2 class="step-title" id="step-title" tabindex="-1">' +
      meta.title +
      '</h2>' +
      '<p class="step-help">' +
      meta.help +
      '</p>' +
      body +
      '</div>';

    bindStep(host);
    renderSummary();

    if (direction) {
      host.querySelector('#step-title').focus({ preventScroll: true });
      const flowTop = container.querySelector('.flow').getBoundingClientRect().top;
      if (flowTop < 0) window.scrollBy({ top: flowTop - 90, behavior: 'smooth' });
    }
  }

  function radioChoice(name, value, checked, inner, extraClass) {
    const { escapeHtml } = CampusFix.Utils;
    return (
      '<label class="choice' +
      (extraClass ? ' ' + extraClass : '') +
      '">' +
      '<input class="visually-hidden" type="radio" name="' +
      name +
      '" value="' +
      escapeHtml(value) +
      '"' +
      (checked ? ' checked' : '') +
      '>' +
      inner +
      '</label>'
    );
  }

  function stepWhat() {
    const { escapeHtml, categoryIcon } = CampusFix.Utils;
    const { CATEGORIES, CATEGORY_META } = CampusFix.Data;
    return (
      '<div class="choice-grid choice-grid-cats" role="radiogroup" aria-labelledby="step-title">' +
      CATEGORIES.map((cat) =>
        radioChoice(
          'category',
          cat,
          state.category === cat,
          '<span class="choice-icon">' +
            categoryIcon(cat, 28) +
            '</span>' +
            '<span class="choice-name">' +
            escapeHtml(cat) +
            '</span>' +
            '<span class="choice-hint">' +
            escapeHtml(CATEGORY_META[cat].hint) +
            '</span>'
        )
      ).join('') +
      '</div>' +
      '<p class="field-error" id="err-category"></p>'
    );
  }

  function stepWhere() {
    const { escapeHtml } = CampusFix.Utils;
    const { BUILDINGS, BUILDING_META, FLOORS, FLOOR_SHORT } = CampusFix.Data;
    return (
      '<div class="field">' +
      '<p class="field-label" id="lbl-building">Building</p>' +
      '<div class="choice-grid choice-grid-buildings" role="radiogroup" aria-labelledby="lbl-building">' +
      BUILDINGS.map((b) =>
        radioChoice(
          'building',
          b,
          state.building === b,
          '<span class="choice-name">' +
            escapeHtml(BUILDING_META[b].short) +
            '</span>' +
            '<span class="choice-hint">' +
            escapeHtml(BUILDING_META[b].hint) +
            '</span>',
          'choice-compact'
        )
      ).join('') +
      '</div>' +
      '<p class="field-error" id="err-building"></p>' +
      '</div>' +
      '<div class="field">' +
      '<p class="field-label" id="lbl-floor">Floor</p>' +
      '<div class="segmented" role="radiogroup" aria-labelledby="lbl-floor">' +
      FLOORS.map((f) =>
        radioChoice('floor', f, state.floor === f, '<span>' + escapeHtml(FLOOR_SHORT[f]) + '</span>', 'segment')
      ).join('') +
      '</div>' +
      '<p class="field-error" id="err-floor"></p>' +
      '</div>' +
      '<div class="field">' +
      '<label class="field-label" for="room-input">Room or spot</label>' +
      '<input id="room-input" class="input" type="text" maxlength="60" autocomplete="off" placeholder="Room 204, or near the main stairs" value="' +
      escapeHtml(state.room) +
      '">' +
      '<p class="field-error" id="err-room"></p>' +
      '</div>'
    );
  }

  function stepDetails() {
    const { escapeHtml } = CampusFix.Utils;
    return (
      '<div class="field">' +
      '<label class="field-label" for="desc-input">What’s happening?</label>' +
      '<textarea id="desc-input" class="input textarea" maxlength="500" placeholder="The tap by the first washbasin keeps running and the floor is wet.">' +
      escapeHtml(state.description) +
      '</textarea>' +
      '<div class="field-foot"><p class="field-error" id="err-description"></p><span class="field-count num" id="desc-count">' +
      state.description.length +
      ' / 500</span></div>' +
      '</div>' +
      '<div class="field">' +
      '<p class="field-label">Photo <span class="field-optional">optional</span></p>' +
      '<div id="photo-slot">' +
      photoSlot() +
      '</div>' +
      '<p class="field-error" id="err-photo"></p>' +
      '</div>'
    );
  }

  function photoSlot() {
    if (state.imageData) {
      return (
        '<div class="photo-preview">' +
        '<img src="' +
        state.imageData +
        '" alt="Your photo">' +
        '<button type="button" class="btn btn-secondary btn-sm" id="photo-remove">Remove photo</button>' +
        '</div>'
      );
    }
    return (
      '<label class="dropzone" id="dropzone">' +
      '<input id="photo-input" class="visually-hidden" type="file" accept="image/*">' +
      '<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5.5" width="18" height="14" rx="3"/><circle cx="12" cy="12.5" r="3.5"/><path d="M8.5 5.5 10 3.5h4l1.5 2"/></svg>' +
      '<span class="dropzone-title">Add a photo</span>' +
      '<span class="dropzone-hint">Drop it here or choose a file. PNG or JPG, up to 5 MB.</span>' +
      '</label>'
    );
  }

  /* ---------- Behaviour ---------- */

  function bindStep(host) {
    host.querySelectorAll('input[type="radio"]').forEach((input) => {
      input.addEventListener('change', () => {
        state[input.name] = input.value;
        clearError(input.name);
        renderSummary();
      });
    });

    // On step 1 a pointer pick moves straight on; keyboard users press Continue.
    if (state.step === 1) {
      host.querySelectorAll('.choice').forEach((label) => {
        label.addEventListener('click', (event) => {
          if (event.detail === 0) return;
          setTimeout(() => {
            if (state.step === 1 && state.category) next();
          }, 240);
        });
      });
    }

    const room = host.querySelector('#room-input');
    if (room) {
      room.addEventListener('input', () => {
        state.room = room.value;
        clearError('room');
        renderSummary();
      });
    }

    const desc = host.querySelector('#desc-input');
    if (desc) {
      desc.addEventListener('input', () => {
        state.description = desc.value;
        host.querySelector('#desc-count').textContent = desc.value.length + ' / 500';
        clearError('description');
        renderSummary();
      });
    }

    bindPhoto(host);
  }

  function bindPhoto(host) {
    const slot = host.querySelector('#photo-slot');
    if (!slot) return;

    const removeBtn = slot.querySelector('#photo-remove');
    if (removeBtn) {
      removeBtn.addEventListener('click', () => {
        state.imageData = null;
        slot.innerHTML = photoSlot();
        bindPhoto(host);
        renderSummary();
        const input = slot.querySelector('#photo-input');
        if (input) input.focus();
      });
      return;
    }

    const input = slot.querySelector('#photo-input');
    const zone = slot.querySelector('#dropzone');

    async function take(file) {
      clearError('photo');
      if (!file) return;
      try {
        state.imageData = await CampusFix.Utils.readAndResizeImage(file, 720);
        slot.innerHTML = photoSlot();
        bindPhoto(host);
        renderSummary();
      } catch (err) {
        setError('photo', err.message);
      }
    }

    input.addEventListener('change', () => take(input.files && input.files[0]));

    ['dragenter', 'dragover'].forEach((type) =>
      zone.addEventListener(type, (event) => {
        event.preventDefault();
        zone.classList.add('is-over');
      })
    );
    ['dragleave', 'drop'].forEach((type) =>
      zone.addEventListener(type, () => zone.classList.remove('is-over'))
    );
    zone.addEventListener('drop', (event) => {
      event.preventDefault();
      take(event.dataTransfer && event.dataTransfer.files[0]);
    });
  }

  function validate(step) {
    let ok = true;
    if (step === 1 && !state.category) {
      setError('category', 'Choose a category to continue.');
      ok = false;
    }
    if (step === 2) {
      if (!state.building) {
        setError('building', 'Choose the building.');
        ok = false;
      }
      if (!state.floor) {
        setError('floor', 'Choose the floor.');
        ok = false;
      }
      if (state.room.trim().length < 2) {
        setError('room', 'Add the room or a nearby landmark.');
        ok = false;
      }
    }
    if (step === 3 && state.description.trim().length < 10) {
      setError('description', 'Describe the problem in at least 10 characters.');
      ok = false;
    }
    if (!ok) {
      const firstError = container.querySelector('.field-error:not(:empty)');
      const field = firstError && firstError.closest('.field, .step');
      const focusable = field && field.querySelector('input:checked, input:not([type="radio"]), textarea, input');
      if (focusable) focusable.focus();
    }
    return ok;
  }

  function next() {
    if (!validate(state.step)) return;
    if (state.step < 3) {
      state.step += 1;
      renderStep('fwd');
      return;
    }
    submit();
  }

  function back() {
    if (state.step > 1) {
      state.step -= 1;
      renderStep('back');
    }
  }

  function goToStep(step) {
    if (step >= state.step) return;
    state.step = step;
    renderStep('back');
  }

  function submit() {
    const result = CampusFix.Storage.createReport({
      category: state.category,
      building: state.building,
      floor: state.floor,
      room: state.room,
      description: state.description,
      imageData: state.imageData
    });

    if (!result.ok) {
      CampusFix.Utils.showToast(result.error, 'error');
      return;
    }

    state.created = result.report;
    CampusFix.App.refreshBadges();
    renderConfirmation();
  }

  function setError(name, message) {
    const el = container.querySelector('#err-' + name);
    if (el) el.textContent = message;
    const field = el && el.closest('.field, .step');
    if (field) field.classList.add('has-error');
  }

  function clearError(name) {
    const el = container.querySelector('#err-' + name);
    if (!el) return;
    el.textContent = '';
    const field = el.closest('.field, .step');
    if (field) field.classList.remove('has-error');
  }

  /* ---------- Summary ---------- */

  function renderSummary() {
    const host = container && container.querySelector('#flow-summary');
    if (!host) return;
    const { escapeHtml, categoryIcon } = CampusFix.Utils;
    const { BUILDING_META } = CampusFix.Data;

    const where = [
      state.building ? BUILDING_META[state.building].short : '',
      state.floor ? state.floor.replace(' Floor', ' floor') : '',
      state.room.trim()
    ]
      .filter(Boolean)
      .join(', ');

    const desc = state.description.trim();

    function row(label, value, step, extra) {
      const filled = Boolean(value);
      const canEdit = filled && step < state.step;
      return (
        '<div class="summary-row' +
        (filled ? ' is-filled' : '') +
        '">' +
        '<dt>' +
        label +
        '</dt>' +
        '<dd>' +
        (extra || '') +
        (filled ? escapeHtml(value) : '<span class="summary-empty">Not added yet</span>') +
        '</dd>' +
        (canEdit
          ? '<button type="button" class="summary-edit" data-goto="' + step + '">Change<span class="visually-hidden"> ' + label + '</span></button>'
          : '') +
        '</div>'
      );
    }

    host.innerHTML =
      '<h2 class="section-title">Your report</h2>' +
      '<dl class="summary-list">' +
      row('Issue', state.category, 1, state.category ? '<span class="summary-icon">' + categoryIcon(state.category, 18) + '</span>' : '') +
      row('Where', where, 2) +
      row('Details', desc.length > 140 ? desc.slice(0, 140) + '…' : desc, 3) +
      '</dl>' +
      (state.imageData ? '<img class="summary-photo" src="' + state.imageData + '" alt="Attached photo">' : '') +
      '<p class="summary-note">When you send it, you’ll get a report ID. Use it to follow progress from Submitted to Resolved.</p>';

    host.querySelectorAll('[data-goto]').forEach((btn) => {
      btn.addEventListener('click', () => goToStep(Number(btn.getAttribute('data-goto'))));
    });
  }

  /* ---------- Confirmation ---------- */

  function renderConfirmation() {
    const { escapeHtml, formatLocation, categoryIcon } = CampusFix.Utils;
    const report = state.created;

    container.innerHTML =
      '<div class="confirm panel">' +
      '<svg class="confirm-mark" width="72" height="72" viewBox="0 0 72 72" aria-hidden="true">' +
      '<circle cx="36" cy="36" r="33" fill="none" stroke-width="2"/>' +
      '<path d="M23 37.5 32 46l18-20" fill="none" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>' +
      '</svg>' +
      '<h1 class="page-title" tabindex="-1" id="confirm-title">Report sent.</h1>' +
      '<p class="page-lead">Campus staff will take a look soon. Keep this ID to check on it any time.</p>' +
      '<div class="confirm-id">' +
      '<span class="confirm-id-label">Your report ID</span>' +
      '<span class="confirm-id-value num" id="confirm-id-value">' +
      escapeHtml(report.id) +
      '</span>' +
      '<button type="button" class="btn btn-secondary btn-sm" id="confirm-copy">Copy ID</button>' +
      '</div>' +
      '<p class="confirm-recap"><span class="summary-icon">' +
      categoryIcon(report.category, 18) +
      '</span>' +
      escapeHtml(report.category) +
      ' in ' +
      escapeHtml(formatLocation(report)) +
      '</p>' +
      '<div class="confirm-actions">' +
      '<button type="button" class="btn btn-primary btn-lg" id="confirm-track">Track this report</button>' +
      '<button type="button" class="btn btn-secondary btn-lg" id="confirm-again">Report something else</button>' +
      '</div>' +
      '<p class="confirm-foot">Was that easy? <a href="#feedback" id="confirm-feedback">Rate the experience</a></p>' +
      '</div>';

    const title = container.querySelector('#confirm-title');
    if (title) title.focus({ preventScroll: true });
    window.scrollTo({ top: 0 });

    container.querySelector('#confirm-copy').addEventListener('click', () => {
      CampusFix.Utils.copyText(report.id)
        .then(() => CampusFix.Utils.showToast('Copied ' + report.id + '.', 'success'))
        .catch(() => CampusFix.Utils.showToast('Copy did not work. Select the ID and copy it by hand.', 'error'));
    });
    container.querySelector('#confirm-track').addEventListener('click', () => {
      CampusFix.App.navigate('my-reports', { searchId: report.id });
    });
    container.querySelector('#confirm-again').addEventListener('click', () => {
      state = freshState();
      render();
    });
    container.querySelector('#confirm-feedback').addEventListener('click', (event) => {
      event.preventDefault();
      CampusFix.App.navigate('feedback');
    });
  }

  CampusFix.Views = CampusFix.Views || {};
  CampusFix.Views.report = {
    render,
    clearConfirmation: function () {
      if (state.created) state = freshState();
    }
  };
})(window);
