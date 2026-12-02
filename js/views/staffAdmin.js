(function (global) {
  'use strict';

  const CampusFix = (global.CampusFix = global.CampusFix || {});

  const staffState = {
    search: '',
    status: 'Open',
    category: 'All',
    building: 'All',
    selected: null
  };

  const narrow = window.matchMedia('(max-width: 1023px)');
  let container = null;

  function render() {
    container = document.getElementById('view-staff');
    if (!container) return;

    const { escapeHtml } = CampusFix.Utils;
    const { CATEGORIES, BUILDINGS, BUILDING_META } = CampusFix.Data;
    const metrics = CampusFix.Storage.getReportMetrics();
    const waiting = metrics.open + metrics.inProgress;

    function options(list, current, allLabel, labelFor) {
      return ['All']
        .concat(list)
        .map(
          (v) =>
            '<option value="' +
            escapeHtml(v) +
            '"' +
            (current === v ? ' selected' : '') +
            '>' +
            escapeHtml(v === 'All' ? allLabel : labelFor ? labelFor(v) : v) +
            '</option>'
        )
        .join('');
    }

    container.innerHTML =
      '<div class="page-head">' +
      '<h1 class="page-title">Report queue</h1>' +
      '<p class="page-lead">' +
      (waiting
        ? waiting + (waiting === 1 ? ' report needs' : ' reports need') + ' attention. Pick one to review it and post an update.'
        : 'Everything is resolved. Nice work.') +
      '</p>' +
      '</div>' +
      '<div class="toolbar toolbar-staff">' +
      '<div class="search">' +
      '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>' +
      '<label class="visually-hidden" for="sq-search">Search the queue</label>' +
      '<input id="sq-search" class="input input-search" type="search" autocomplete="off" placeholder="ID, room or description" value="' +
      escapeHtml(staffState.search) +
      '">' +
      '</div>' +
      '<label class="visually-hidden" for="sq-category">Category</label>' +
      '<select id="sq-category" class="input select">' +
      options(CATEGORIES, staffState.category, 'All categories') +
      '</select>' +
      '<label class="visually-hidden" for="sq-building">Building</label>' +
      '<select id="sq-building" class="input select">' +
      options(BUILDINGS, staffState.building, 'All buildings', (b) => BUILDING_META[b].short) +
      '</select>' +
      '</div>' +
      '<div class="chips" role="group" aria-label="Filter by status" id="sq-chips"></div>' +
      '<div class="queue-layout">' +
      '<ul class="queue-list" id="sq-list" aria-label="Reports"></ul>' +
      '<aside class="panel queue-detail" id="sq-detail" aria-live="polite"></aside>' +
      '</div>';

    const search = container.querySelector('#sq-search');
    search.addEventListener('input', () => {
      staffState.search = search.value;
      renderList();
    });
    container.querySelector('#sq-category').addEventListener('change', (e) => {
      staffState.category = e.target.value;
      renderList();
    });
    container.querySelector('#sq-building').addEventListener('change', (e) => {
      staffState.building = e.target.value;
      renderList();
    });

    renderChips();
    renderList();
  }

  function renderChips() {
    const { escapeHtml } = CampusFix.Utils;
    const metrics = CampusFix.Storage.getReportMetrics();
    const host = container.querySelector('#sq-chips');
    const opts = [
      { key: 'Open', label: 'Needs action', count: metrics.open + metrics.inProgress },
      { key: 'All', label: 'All', count: metrics.total }
    ].concat(CampusFix.Data.STATUSES.map((s) => ({ key: s, label: s, count: metrics.byStatus[s] || 0 })));

    host.innerHTML = opts
      .map((o) => {
        const active = staffState.status === o.key;
        return (
          '<button type="button" class="chip' +
          (active ? ' active' : '') +
          '" aria-pressed="' +
          active +
          '" data-filter="' +
          escapeHtml(o.key) +
          '">' +
          escapeHtml(o.label) +
          ' <span class="chip-count num">' +
          o.count +
          '</span></button>'
        );
      })
      .join('');

    host.querySelectorAll('[data-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        staffState.status = btn.getAttribute('data-filter');
        renderChips();
        renderList();
      });
    });
  }

  function filteredReports() {
    const query = staffState.search.trim().toLowerCase();
    return CampusFix.Storage.getReports().filter((r) => {
      if (staffState.status === 'Open' && r.status === 'Resolved') return false;
      if (staffState.status !== 'Open' && staffState.status !== 'All' && r.status !== staffState.status) return false;
      if (staffState.category !== 'All' && r.category !== staffState.category) return false;
      if (staffState.building !== 'All' && r.building !== staffState.building) return false;
      if (!query) return true;
      return [r.id, r.category, r.building, r.floor, r.room, r.description, r.staffRemarks]
        .join(' ')
        .toLowerCase()
        .includes(query);
    });
  }

  function renderList() {
    const listEl = container.querySelector('#sq-list');
    const { escapeHtml, timeAgo, shortBuilding, statusBadge } = CampusFix.Utils;
    const list = filteredReports();

    if (!narrow.matches && list.length && !list.some((r) => r.id === staffState.selected)) {
      staffState.selected = list[0].id;
    }

    if (!list.length) {
      listEl.innerHTML =
        '<li class="empty"><h2 class="empty-title">No reports here.</h2><p>Try a different status or clear the filters.</p></li>';
      renderDetail(null);
      return;
    }

    listEl.innerHTML = list
      .map((r) => {
        const selected = r.id === staffState.selected;
        const snippet = r.description.length > 90 ? r.description.slice(0, 90) + '…' : r.description;
        return (
          '<li>' +
          '<button type="button" class="queue-item' +
          (selected ? ' is-selected' : '') +
          '" data-pick="' +
          escapeHtml(r.id) +
          '" aria-current="' +
          (selected ? 'true' : 'false') +
          '">' +
          '<span class="queue-item-top"><span class="report-id num">' +
          escapeHtml(r.id) +
          '</span>' +
          statusBadge(r.status) +
          '</span>' +
          '<span class="queue-item-title">' +
          escapeHtml(r.category) +
          ' in ' +
          escapeHtml(shortBuilding(r.building)) +
          ', ' +
          escapeHtml(r.room) +
          '</span>' +
          '<span class="queue-item-snippet">' +
          escapeHtml(snippet) +
          '</span>' +
          '<span class="queue-item-age">' +
          escapeHtml(timeAgo(r.createdAt)) +
          '</span>' +
          '</button>' +
          '</li>'
        );
      })
      .join('');

    listEl.querySelectorAll('[data-pick]').forEach((btn) => {
      btn.addEventListener('click', () => select(btn.getAttribute('data-pick')));
    });

    renderDetail(staffState.selected ? CampusFix.Storage.getReportById(staffState.selected) : null);
  }

  function select(id) {
    staffState.selected = id;
    const report = CampusFix.Storage.getReportById(id);
    container.querySelectorAll('[data-pick]').forEach((btn) => {
      const on = btn.getAttribute('data-pick') === id;
      btn.classList.toggle('is-selected', on);
      btn.setAttribute('aria-current', on ? 'true' : 'false');
    });

    if (narrow.matches) {
      const body = CampusFix.Utils.openDrawer({ title: report.id, bodyHtml: detailHtml(report) });
      if (body) bindDetail(body, report, true);
    } else {
      renderDetail(report);
    }
  }

  function renderDetail(report) {
    const host = container.querySelector('#sq-detail');
    if (!host) return;
    if (!report) {
      host.innerHTML = '<p class="empty-note">Pick a report from the list to review it.</p>';
      return;
    }
    host.innerHTML = '<p class="detail-id report-id num">' + CampusFix.Utils.escapeHtml(report.id) + '</p>' + detailHtml(report);
    bindDetail(host, report, false);
  }

  function detailHtml(report) {
    const { escapeHtml, statusBadge, formatDateTime, statusKey } = CampusFix.Utils;
    const { STATUSES } = CampusFix.Data;

    const statusChoices = STATUSES.map(
      (s) =>
        '<label class="choice segment" data-status="' +
        statusKey(s) +
        '"><input class="visually-hidden" type="radio" name="staff-status" value="' +
        escapeHtml(s) +
        '"' +
        (report.status === s ? ' checked' : '') +
        '><span>' +
        escapeHtml(s) +
        '</span></label>'
    ).join('');

    const history = (report.history || [])
      .slice()
      .reverse()
      .map(
        (h) =>
          '<li><span class="activity-when">' +
          escapeHtml(formatDateTime(h.timestamp)) +
          '</span><span class="activity-what"><strong>' +
          escapeHtml(h.status) +
          '.</strong> ' +
          escapeHtml(h.note) +
          '</span></li>'
      )
      .join('');

    return (
      '<div class="detail">' +
      '<div class="detail-head">' +
      '<h2 class="detail-title">' +
      escapeHtml(report.category) +
      ' in ' +
      escapeHtml(report.building) +
      '</h2>' +
      statusBadge(report.status) +
      '</div>' +
      '<p class="report-where">' +
      escapeHtml(report.floor + ', ' + report.room) +
      '. Reported ' +
      escapeHtml(formatDateTime(report.createdAt)) +
      '.</p>' +
      '<p class="report-desc">' +
      escapeHtml(report.description) +
      '</p>' +
      (report.imageData
        ? '<img class="detail-photo" src="' + report.imageData + '" alt="Photo attached to ' + escapeHtml(report.id) + '">'
        : '') +
      '<form class="detail-form" data-detail-form novalidate>' +
      '<div class="field">' +
      '<p class="field-label" id="lbl-staff-status">Status</p>' +
      '<div class="segmented segmented-status" role="radiogroup" aria-labelledby="lbl-staff-status">' +
      statusChoices +
      '</div>' +
      '</div>' +
      '<div class="field">' +
      '<label class="field-label" for="staff-note">Note for the student</label>' +
      '<textarea id="staff-note" class="input textarea textarea-sm" maxlength="300" placeholder="Who is on it, and what happens next">' +
      escapeHtml(report.staffRemarks || '') +
      '</textarea>' +
      '<p class="field-help">The student sees this on their report.</p>' +
      '</div>' +
      '<button type="submit" class="btn btn-primary btn-full">Save update</button>' +
      '</form>' +
      (history ? '<h3 class="detail-sub">Activity</h3><ol class="activity">' + history + '</ol>' : '') +
      '</div>'
    );
  }

  function bindDetail(host, report, inDrawer) {
    const form = host.querySelector('[data-detail-form]');
    if (!form) return;
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const picked = form.querySelector('input[name="staff-status"]:checked');
      const nextStatus = picked ? picked.value : report.status;
      const note = form.querySelector('#staff-note').value;

      const result = CampusFix.Storage.updateReport(report.id, { status: nextStatus, staffRemarks: note });
      if (!result.ok) {
        CampusFix.Utils.showToast(result.error, 'error');
        return;
      }

      CampusFix.Utils.showToast(
        nextStatus !== report.status ? report.id + ' moved to ' + nextStatus + '.' : 'Update saved for ' + report.id + '.',
        'success'
      );
      CampusFix.App.refreshBadges();
      if (inDrawer) CampusFix.Utils.closeDrawer();
      renderChips();
      renderList();
      const lead = container.querySelector('.page-lead');
      const metrics = CampusFix.Storage.getReportMetrics();
      const waiting = metrics.open + metrics.inProgress;
      if (lead) {
        lead.textContent = waiting
          ? waiting + (waiting === 1 ? ' report needs' : ' reports need') + ' attention. Pick one to review it and post an update.'
          : 'Everything is resolved. Nice work.';
      }
    });
  }

  CampusFix.Views = CampusFix.Views || {};
  CampusFix.Views.staff = { render };
})(window);
