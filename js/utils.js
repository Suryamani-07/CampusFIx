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
    return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  }

  function formatDateTime(isoString) {
    if (!isoString) return '—';
    const date = new Date(isoString);
    if (Number.isNaN(date.getTime())) return '—';
    return date.toLocaleString('en-IN', {
      day: 'numeric',
      month: 'short',
      hour: 'numeric',
      minute: '2-digit'
    });
  }

  function timeAgo(isoString) {
    const date = new Date(isoString);
    if (Number.isNaN(date.getTime())) return '';
    const minutes = Math.round((Date.now() - date.getTime()) / 60000);
    if (minutes < 1) return 'just now';
    if (minutes < 60) return minutes + ' min ago';
    const hours = Math.round(minutes / 60);
    if (hours < 24) return hours + (hours === 1 ? ' hour ago' : ' hours ago');
    const days = Math.round(hours / 24);
    if (days < 7) return days === 1 ? 'yesterday' : days + ' days ago';
    return formatDate(isoString);
  }

  // Mean time from report to "Resolved", in days (null when nothing is resolved yet)
  function averageFixDays(reports) {
    const durations = reports
      .filter((r) => r.status === 'Resolved' && Array.isArray(r.history))
      .map((r) => {
        const done = r.history.find((h) => h.status === 'Resolved');
        return done ? new Date(done.timestamp) - new Date(r.createdAt) : null;
      })
      .filter((ms) => ms !== null && ms > 0);
    if (!durations.length) return null;
    return durations.reduce((a, b) => a + b, 0) / durations.length / 86400000;
  }

  function describeDays(days) {
    if (days === null) return '';
    if (days < 1) {
      const hours = Math.max(1, Math.round(days * 24));
      return hours + (hours === 1 ? ' hour' : ' hours');
    }
    const rounded = Math.round(days * 10) / 10;
    return rounded + (rounded === 1 ? ' day' : ' days');
  }

  function formatLocation(report) {
    return [report.building, report.floor, report.room].filter(Boolean).join(', ');
  }

  function shortBuilding(name) {
    const meta = CampusFix.Data.BUILDING_META[name];
    return meta ? meta.short : name;
  }

  function statusKey(status) {
    const meta = CampusFix.Data.STATUS_META[status];
    return meta ? meta.key : 'submitted';
  }

  function statusBadge(status) {
    return (
      '<span class="status-chip" data-status="' +
      statusKey(status) +
      '"><span class="status-chip-dot" aria-hidden="true"></span>' +
      escapeHtml(status) +
      '</span>'
    );
  }

  function categoryIcon(category, size) {
    const meta = CampusFix.Data.CATEGORY_META[category] || CampusFix.Data.CATEGORY_META.Other;
    const px = size || 24;
    return (
      '<svg class="cat-icon" width="' +
      px +
      '" height="' +
      px +
      '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      meta.icon +
      '</svg>'
    );
  }

  // Compact four-dot progress used in lists
  function renderProgress(status) {
    const stages = CampusFix.Data.STATUSES;
    const current = stages.indexOf(status);
    return (
      '<span class="progress-dots" data-status="' +
      statusKey(status) +
      '" aria-hidden="true">' +
      stages
        .map((_, idx) => '<i class="' + (idx <= current ? 'on' : '') + '"></i>')
        .join('') +
      '</span>'
    );
  }

  // Vertical timeline: every stage, with dates and notes where they happened
  function renderTimeline(report) {
    const stages = CampusFix.Data.STATUSES;
    const currentIndex = stages.indexOf(report.status);
    const historyByStatus = {};

    if (Array.isArray(report.history)) {
      report.history.forEach((entry) => {
        if (!historyByStatus[entry.status]) historyByStatus[entry.status] = entry;
      });
    }

    return (
      '<ol class="timeline" aria-label="Progress">' +
      stages
        .map((stage, idx) => {
          const state = idx < currentIndex ? 'done' : idx === currentIndex ? 'current' : 'todo';
          const entry = historyByStatus[stage];
          const when = entry ? formatDateTime(entry.timestamp) : idx > currentIndex ? 'Not yet' : '';
          const note = entry && state !== 'todo' ? entry.note : '';
          return (
            '<li class="timeline-step" data-state="' +
            state +
            '"' +
            (state === 'current' ? ' aria-current="step"' : '') +
            '>' +
            '<span class="timeline-mark" aria-hidden="true"></span>' +
            '<div class="timeline-text">' +
            '<span class="timeline-stage">' +
            escapeHtml(stage) +
            '</span>' +
            (when ? '<span class="timeline-when">' + escapeHtml(when) + '</span>' : '') +
            (note ? '<span class="timeline-note">' + escapeHtml(note) + '</span>' : '') +
            '</div>' +
            '</li>'
          );
        })
        .join('') +
      '</ol>'
    );
  }

  /* ---------- Toasts ---------- */
  function showToast(message, type) {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = 'toast' + (type === 'error' ? ' toast-error' : '');
    toast.setAttribute('role', type === 'error' ? 'alert' : 'status');
    toast.innerHTML =
      (type === 'error'
        ? '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7.5v5.5M12 16.5v.01"/></svg>'
        : '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>') +
      '<span></span>';
    toast.querySelector('span').textContent = message;
    container.appendChild(toast);

    setTimeout(() => {
      toast.classList.add('is-leaving');
      setTimeout(() => toast.remove(), 260);
    }, 3200);
  }

  /* ---------- Focus management for modal + drawer ---------- */
  const FOCUSABLE =
    'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

  const layers = [];

  function pushLayer(root, onClose) {
    layers.push({ root, onClose, returnTo: document.activeElement });
    const first = root.querySelector('[autofocus]') || root.querySelector(FOCUSABLE);
    if (first) setTimeout(() => first.focus(), 30);
  }

  function popLayer(root) {
    const idx = layers.findIndex((l) => l.root === root);
    if (idx === -1) return;
    const layer = layers.splice(idx, 1)[0];
    if (layer.returnTo && document.contains(layer.returnTo)) {
      layer.returnTo.focus();
    }
  }

  function topLayer() {
    return layers[layers.length - 1] || null;
  }

  document.addEventListener('keydown', (event) => {
    const layer = topLayer();
    if (!layer) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      layer.onClose();
      return;
    }
    if (event.key !== 'Tab') return;
    const items = Array.from(layer.root.querySelectorAll(FOCUSABLE)).filter(
      (el) => el.offsetParent !== null
    );
    if (!items.length) return;
    const first = items[0];
    const last = items[items.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });

  function openModal({ title, bodyHtml, footerHtml }) {
    const overlay = document.getElementById('modal-overlay');
    const titleEl = document.getElementById('modal-title');
    const bodyEl = document.getElementById('modal-body');
    const footerEl = document.getElementById('modal-footer');
    if (!overlay || !titleEl || !bodyEl || !footerEl) return;

    titleEl.textContent = title || 'Details';
    bodyEl.innerHTML = bodyHtml || '';
    footerEl.innerHTML = footerHtml || '';
    footerEl.hidden = !footerHtml;
    overlay.hidden = false;
    document.body.classList.add('has-layer');
    pushLayer(overlay, closeModal);
  }

  function closeModal() {
    const overlay = document.getElementById('modal-overlay');
    if (!overlay || overlay.hidden) return;
    overlay.hidden = true;
    if (!topLayerIsOther(overlay)) document.body.classList.remove('has-layer');
    popLayer(overlay);
  }

  function openDrawer({ title, bodyHtml }) {
    const drawer = document.getElementById('drawer');
    const titleEl = document.getElementById('drawer-title');
    const bodyEl = document.getElementById('drawer-body');
    if (!drawer || !titleEl || !bodyEl) return null;

    titleEl.textContent = title || 'Details';
    bodyEl.innerHTML = bodyHtml || '';
    drawer.hidden = false;
    document.body.classList.add('has-layer');
    pushLayer(drawer, closeDrawer);
    return bodyEl;
  }

  function closeDrawer() {
    const drawer = document.getElementById('drawer');
    if (!drawer || drawer.hidden) return;
    drawer.hidden = true;
    if (!topLayerIsOther(drawer)) document.body.classList.remove('has-layer');
    popLayer(drawer);
  }

  function topLayerIsOther(root) {
    return layers.some((l) => l.root !== root);
  }

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text);
    }
    return new Promise((resolve, reject) => {
      const area = document.createElement('textarea');
      area.value = text;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.appendChild(area);
      area.select();
      const ok = document.execCommand('copy');
      area.remove();
      if (ok) resolve();
      else reject(new Error('Copy failed'));
    });
  }

  // Compress uploaded images so LocalStorage stays fast and within limits
  function readAndResizeImage(file, maxWidth) {
    const limitWidth = maxWidth || 800;
    return new Promise((resolve, reject) => {
      if (!file || !file.type.startsWith('image/')) {
        reject(new Error('Choose an image file (PNG, JPG or WEBP).'));
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        reject(new Error('That photo is over 5 MB. Choose a smaller one.'));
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
          reject(new Error('This image could not be read. Try a different file.'));
        };
        img.src = event.target.result;
      };
      reader.onerror = function () {
        reject(new Error('This file could not be read. Try a different file.'));
      };
      reader.readAsDataURL(file);
    });
  }

  CampusFix.Utils = {
    escapeHtml,
    formatDate,
    formatDateTime,
    timeAgo,
    averageFixDays,
    describeDays,
    formatLocation,
    shortBuilding,
    statusKey,
    statusBadge,
    categoryIcon,
    renderProgress,
    renderTimeline,
    showToast,
    openModal,
    closeModal,
    openDrawer,
    closeDrawer,
    copyText,
    readAndResizeImage
  };
})(window);
