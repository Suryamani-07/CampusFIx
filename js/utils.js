(function (global) {
  'use strict';

  const CampusFix = (global.CampusFix = global.CampusFix || {});

  function escapeHtml(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatDate(isoString) {
    if (!isoString) return '—';
    const date = new Date(isoString);
    if (Number.isNaN(date.getTime())) return '—';
    return date.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  }

  function formatDateTime(isoString) {
    if (!isoString) return '—';
    const date = new Date(isoString);
    if (Number.isNaN(date.getTime())) return '—';
    return date.toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  function formatLocation(report) {
    return [report.building, report.floor, report.room].filter(Boolean).join(' · ');
  }

  function statusBadge(status) {
    const meta = CampusFix.Data.STATUS_META[status] || CampusFix.Data.STATUS_META['Submitted'];
    return '<span class="badge ' + meta.badgeClass + '">' + escapeHtml(status) + '</span>';
  }

  function renderTimeline(report) {
    const stages = CampusFix.Data.STATUSES;
    const currentIndex = stages.indexOf(report.status);
    const historyByStatus = {};

    if (Array.isArray(report.history)) {
      report.history.forEach((entry) => {
        historyByStatus[entry.status] = entry;
      });
    }

    return (
      '<div class="timeline" aria-label="Status progress timeline">' +
      stages
        .map((stage, idx) => {
          const isReached = idx <= currentIndex;
          const isCurrent = idx === currentIndex;
          const classes = ['timeline-step'];
          if (isReached) classes.push('reached');
          if (isCurrent) classes.push('current');

          const entry = historyByStatus[stage];
          const metaText = entry
            ? formatDateTime(entry.timestamp)
            : idx < currentIndex
            ? 'Completed'
            : 'Pending';

          return (
            '<div class="' +
            classes.join(' ') +
            '">' +
            '<div class="timeline-step-head">' +
            '<span class="timeline-dot"></span>' +
            '<span>' +
            escapeHtml(stage) +
            '</span>' +
            '</div>' +
            '<div class="timeline-meta">' +
            escapeHtml(metaText) +
            '</div>' +
            '</div>'
          );
        })
        .join('') +
      '</div>'
    );
  }

  function showToast(message, type) {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = 'toast' + (type === 'error' ? ' toast-error' : '');
    toast.textContent = message;
    container.appendChild(toast);

    setTimeout(() => {
      toast.remove();
    }, 3400);
  }

  function openModal({ title, bodyHtml, footerHtml }) {
    const overlay = document.getElementById('modal-overlay');
    const titleEl = document.getElementById('modal-title');
    const bodyEl = document.getElementById('modal-body');
    const footerEl = document.getElementById('modal-footer');
    if (!overlay || !titleEl || !bodyEl || !footerEl) return;

    titleEl.textContent = title || 'Details';
    bodyEl.innerHTML = bodyHtml || '';
    footerEl.innerHTML = footerHtml || '';
    overlay.hidden = false;
  }

  function closeModal() {
    const overlay = document.getElementById('modal-overlay');
    if (overlay) {
      overlay.hidden = true;
    }
  }

  // Compress uploaded images cleanly so LocalStorage stays fast and well within limits
  function readAndResizeImage(file, maxWidth) {
    const limitWidth = maxWidth || 800;
    return new Promise((resolve, reject) => {
      if (!file || !file.type.startsWith('image/')) {
        reject(new Error('Please select a valid image file (PNG, JPG, WEBP).'));
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        reject(new Error('Image must be smaller than 5 MB.'));
        return;
      }

      const reader = new FileReader();
      reader.onload = function (event) {
        const img = new Image();
        img.onload = function () {
          let width = img.width;
          let height = img.height;
          if (width > limitWidth) {
            height = Math.round((height * limitWidth) / width);
            width = limitWidth;
          }
          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, width, height);
          resolve(canvas.toDataURL('image/jpeg', 0.78));
        };
        img.onerror = function () {
          reject(new Error('Could not process the selected image.'));
        };
        img.src = event.target.result;
      };
      reader.onerror = function () {
        reject(new Error('Failed to read the selected file.'));
      };
      reader.readAsDataURL(file);
    });
  }

  CampusFix.Utils = {
    escapeHtml,
    formatDate,
    formatDateTime,
    formatLocation,
    statusBadge,
    renderTimeline,
    showToast,
    openModal,
    closeModal,
    readAndResizeImage
  };
})(window);
