(function (global) {
  'use strict';

  const CampusFix = (global.CampusFix = global.CampusFix || {});

  let pendingImageData = null;
  let lastCreatedReport = null;

  function render() {
    const container = document.getElementById('view-report');
    if (!container) return;

    const { CATEGORIES, BUILDINGS, FLOORS } = CampusFix.Data;
    const { escapeHtml, formatLocation, formatDateTime, statusBadge } = CampusFix.Utils;

    const categoryOptions = CATEGORIES.map(
      (c) => '<option value="' + escapeHtml(c) + '">' + escapeHtml(c) + '</option>'
    ).join('');

    const buildingOptions = BUILDINGS.map(
      (b) => '<option value="' + escapeHtml(b) + '">' + escapeHtml(b) + '</option>'
    ).join('');

    const floorOptions = FLOORS.map(
      (f) => '<option value="' + escapeHtml(f) + '">' + escapeHtml(f) + '</option>'
    ).join('');

    const confirmationHtml = lastCreatedReport
      ? '<div class="alert alert-success" role="status" id="report-confirmation-box">' +
        '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:flex-start;gap:12px;">' +
        '<div>' +
        '<strong style="font-size:1rem;">Report Submitted Successfully</strong>' +
        '<p style="margin:6px 0 8px;">Your unique Report ID is <span class="code-id">' +
        escapeHtml(lastCreatedReport.id) +
        '</span>. Save this ID to track updates anytime.</p>' +
        '<div style="font-size:0.84rem;">' +
        '<strong>Category:</strong> ' +
        escapeHtml(lastCreatedReport.category) +
        ' &nbsp;|&nbsp; <strong>Location:</strong> ' +
        escapeHtml(formatLocation(lastCreatedReport)) +
        ' &nbsp;|&nbsp; <strong>Status:</strong> ' +
        statusBadge(lastCreatedReport.status) +
        '<br><span style="opacity:0.85;">Submitted on ' +
        escapeHtml(formatDateTime(lastCreatedReport.createdAt)) +
        '</span>' +
        '</div>' +
        '</div>' +
        '<div style="display:flex;gap:8px;flex-wrap:wrap;">' +
        '<button type="button" class="btn btn-primary btn-sm" id="confirm-track-btn">Track in My Reports</button>' +
        '<button type="button" class="btn btn-secondary btn-sm" id="confirm-feedback-btn">Rate Experience</button>' +
        '</div>' +
        '</div>' +
        '</div>'
      : '';

    container.innerHTML =
      confirmationHtml +
      '<div class="grid-2" style="grid-template-columns: minmax(0, 2fr) minmax(0, 1fr); align-items: start;">' +
      '<div class="card">' +
      '<div class="card-header">' +
      '<div>' +
      '<h2 class="card-title">Submit a Campus Issue</h2>' +
      '<p class="card-subtitle">Share clear location and issue details so campus staff can review and act faster.</p>' +
      '</div>' +
      '</div>' +
      '<form id="issue-report-form" novalidate>' +
      '<div class="form-grid">' +
      '<div class="form-group">' +
      '<label class="form-label" for="issue-category">Issue Category <span class="required-star">*</span></label>' +
      '<select id="issue-category" class="form-control" required>' +
      '<option value="">Select a category...</option>' +
      categoryOptions +
      '</select>' +
      '<span class="form-error" id="err-category"></span>' +
      '</div>' +
      '<div class="form-group">' +
      '<label class="form-label" for="issue-building">Building <span class="required-star">*</span></label>' +
      '<select id="issue-building" class="form-control" required>' +
      '<option value="">Select a building...</option>' +
      buildingOptions +
      '</select>' +
      '<span class="form-error" id="err-building"></span>' +
      '</div>' +
      '<div class="form-group">' +
      '<label class="form-label" for="issue-floor">Floor <span class="required-star">*</span></label>' +
      '<select id="issue-floor" class="form-control" required>' +
      '<option value="">Select a floor...</option>' +
      floorOptions +
      '</select>' +
      '<span class="form-error" id="err-floor"></span>' +
      '</div>' +
      '<div class="form-group">' +
      '<label class="form-label" for="issue-room">Room / Area <span class="required-star">*</span></label>' +
      '<input id="issue-room" type="text" class="form-control" maxlength="60" placeholder="e.g., Room 204, Lab 2, Near Washroom" required>' +
      '<span class="form-error" id="err-room"></span>' +
      '</div>' +
      '<div class="form-group full-width">' +
      '<label class="form-label" for="issue-description">Issue Description <span class="required-star">*</span></label>' +
      '<textarea id="issue-description" class="form-control" maxlength="500" placeholder="Describe what is broken or needs attention (at least 10 characters)..." required></textarea>' +
      '<div style="display:flex;justify-content:space-between;gap:12px;">' +
      '<span class="form-error" id="err-description"></span>' +
      '<span class="form-hint" id="desc-char-count">0 / 500</span>' +
      '</div>' +
      '</div>' +
      '<div class="form-group full-width">' +
      '<label class="form-label" for="issue-photo">Photo Evidence (Optional)</label>' +
      '<div class="upload-box">' +
      '<input id="issue-photo" type="file" accept="image/*" style="max-width:100%;">' +
      '<div class="form-hint" style="margin-top:6px;">Optional: Upload a photo (PNG/JPG, up to 5 MB). Stored locally for preview.</div>' +
      '<div id="photo-preview-area" class="image-preview-wrap" hidden>' +
      '<img id="photo-preview-img" class="image-preview" alt="Uploaded issue preview">' +
      '<button type="button" id="remove-photo-btn" class="btn btn-secondary btn-sm">Remove Photo</button>' +
      '</div>' +
      '</div>' +
      '<span class="form-error" id="err-photo"></span>' +
      '</div>' +
      '</div>' +
      '<div style="display:flex;justify-content:flex-end;gap:10px;margin-top:16px;">' +
      '<button type="reset" class="btn btn-secondary" id="reset-form-btn">Clear Form</button>' +
      '<button type="submit" class="btn btn-primary" id="submit-report-btn">Submit Report</button>' +
      '</div>' +
      '</form>' +
      '</div>' +
      '<div class="card">' +
      '<h3 class="card-title">Reporting Guidelines</h3>' +
      '<p class="card-subtitle">Trust by design: we only collect what staff need to act.</p>' +
      '<ul style="padding-left:18px;margin:14px 0;color:var(--text-secondary);font-size:0.88rem;display:flex;flex-direction:column;gap:10px;">' +
      '<li><strong>Be specific with location:</strong> Building, floor, and room help maintenance teams find the issue on the first visit.</li>' +
      '<li><strong>One issue per report:</strong> Submitting separate reports for unrelated faults keeps status tracking accurate.</li>' +
      '<li><strong>No personal info required:</strong> Your generated Report ID is enough to follow progress in <em>My Reports</em>.</li>' +
      '</ul>' +
      '<div class="alert alert-info" style="margin-bottom:0;font-size:0.83rem;">' +
      '<strong>Status Stages:</strong><br>' +
      'Submitted → Under Review → In Progress → Resolved' +
      '</div>' +
      '</div>' +
      '</div>';

    bindFormEvents(container);
  }

  function bindFormEvents(container) {
    const form = container.querySelector('#issue-report-form');
    const categoryEl = container.querySelector('#issue-category');
    const buildingEl = container.querySelector('#issue-building');
    const floorEl = container.querySelector('#issue-floor');
    const roomEl = container.querySelector('#issue-room');
    const descEl = container.querySelector('#issue-description');
    const descCountEl = container.querySelector('#desc-char-count');
    const photoInput = container.querySelector('#issue-photo');
    const previewWrap = container.querySelector('#photo-preview-area');
    const previewImg = container.querySelector('#photo-preview-img');
    const removePhotoBtn = container.querySelector('#remove-photo-btn');
    const resetBtn = container.querySelector('#reset-form-btn');
    const confirmTrackBtn = container.querySelector('#confirm-track-btn');
    const confirmFeedbackBtn = container.querySelector('#confirm-feedback-btn');

    if (confirmTrackBtn && lastCreatedReport) {
      confirmTrackBtn.addEventListener('click', () => {
        CampusFix.App.navigate('my-reports', { searchId: lastCreatedReport.id });
      });
    }

    if (confirmFeedbackBtn) {
      confirmFeedbackBtn.addEventListener('click', () => {
        CampusFix.App.navigate('feedback');
      });
    }

    descEl.addEventListener('input', () => {
      descCountEl.textContent = descEl.value.length + ' / 500';
    });

    photoInput.addEventListener('change', async () => {
      const errPhoto = container.querySelector('#err-photo');
      errPhoto.textContent = '';
      const file = photoInput.files && photoInput.files[0];
      if (!file) {
        pendingImageData = null;
        previewWrap.hidden = true;
        return;
      }

      try {
        pendingImageData = await CampusFix.Utils.readAndResizeImage(file, 720);
        previewImg.src = pendingImageData;
        previewWrap.hidden = false;
      } catch (err) {
        pendingImageData = null;
        photoInput.value = '';
        previewWrap.hidden = true;
        errPhoto.textContent = err.message;
      }
    });

    removePhotoBtn.addEventListener('click', () => {
      pendingImageData = null;
      photoInput.value = '';
      previewImg.removeAttribute('src');
      previewWrap.hidden = true;
    });

    resetBtn.addEventListener('click', () => {
      pendingImageData = null;
      previewWrap.hidden = true;
      descCountEl.textContent = '0 / 500';
      clearErrors(container);
    });

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      clearErrors(container);

      const category = categoryEl.value.trim();
      const building = buildingEl.value.trim();
      const floor = floorEl.value.trim();
      const room = roomEl.value.trim();
      const description = descEl.value.trim();

      let valid = true;
      if (!category) {
        setFieldError(container, categoryEl, '#err-category', 'Please select an issue category.');
        valid = false;
      }
      if (!building) {
        setFieldError(container, buildingEl, '#err-building', 'Please select a building.');
        valid = false;
      }
      if (!floor) {
        setFieldError(container, floorEl, '#err-floor', 'Please select a floor.');
        valid = false;
      }
      if (room.length < 2) {
        setFieldError(container, roomEl, '#err-room', 'Please enter the room number or specific area.');
        valid = false;
      }
      if (description.length < 10) {
        setFieldError(
          container,
          descEl,
          '#err-description',
          'Please describe the issue in at least 10 characters.'
        );
        valid = false;
      }

      if (!valid) {
        CampusFix.Utils.showToast('Please fix the highlighted form fields.', 'error');
        return;
      }

      const result = CampusFix.Storage.createReport({
        category,
        building,
        floor,
        room,
        description,
        imageData: pendingImageData
      });

      if (!result.ok) {
        CampusFix.Utils.showToast(result.error, 'error');
        return;
      }

      lastCreatedReport = result.report;
      pendingImageData = null;
      CampusFix.Utils.showToast('Report ' + result.report.id + ' submitted!', 'success');
      CampusFix.App.refreshBadges();
      render();
    });
  }

  function clearErrors(container) {
    container.querySelectorAll('.form-error').forEach((el) => {
      el.textContent = '';
    });
    container.querySelectorAll('.is-invalid').forEach((el) => {
      el.classList.remove('is-invalid');
    });
  }

  function setFieldError(container, inputEl, errSelector, message) {
    inputEl.classList.add('is-invalid');
    const errEl = container.querySelector(errSelector);
    if (errEl) {
      errEl.textContent = message;
    }
  }

  CampusFix.Views = CampusFix.Views || {};
  CampusFix.Views.report = {
    render,
    clearConfirmation: function () {
      lastCreatedReport = null;
    }
  };
})(window);
