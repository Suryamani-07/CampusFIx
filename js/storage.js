(function (global) {
  'use strict';

  const CampusFix = (global.CampusFix = global.CampusFix || {});
  const REPORTS_KEY = 'campusfix_reports_v1';
  const FEEDBACK_KEY = 'campusfix_feedback_v1';

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function ensureInitialized() {
    if (!localStorage.getItem(REPORTS_KEY)) {
      localStorage.setItem(REPORTS_KEY, JSON.stringify(CampusFix.Data.SEED_REPORTS));
    }
    if (!localStorage.getItem(FEEDBACK_KEY)) {
      localStorage.setItem(FEEDBACK_KEY, JSON.stringify(CampusFix.Data.SEED_FEEDBACK));
    }
  }

  function getReports() {
    ensureInitialized();
    try {
      const parsed = JSON.parse(localStorage.getItem(REPORTS_KEY) || '[]');
      return Array.isArray(parsed)
        ? parsed.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        : [];
    } catch (err) {
      return clone(CampusFix.Data.SEED_REPORTS);
    }
  }

  function saveReports(reports) {
    try {
      localStorage.setItem(REPORTS_KEY, JSON.stringify(reports));
      return { ok: true };
    } catch (err) {
      return {
        ok: false,
        error: 'Browser storage is full. Try submitting without a large photo or reset local data.'
      };
    }
  }

  function getReportById(id) {
    const reports = getReports();
    return reports.find((r) => r.id.toLowerCase() === String(id).trim().toLowerCase()) || null;
  }

  function generateReportId(existingReports) {
    const year = new Date().getFullYear();
    let maxNum = 100;
    existingReports.forEach((report) => {
      const match = String(report.id).match(/CF-\d{4}-(\d+)/i);
      if (match) {
        const num = parseInt(match[1], 10);
        if (!Number.isNaN(num) && num > maxNum) {
          maxNum = num;
        }
      }
    });
    return 'CF-' + year + '-' + (maxNum + 1);
  }

  function createReport(payload) {
    const reports = getReports();
    const now = new Date().toISOString();
    const newId = generateReportId(reports);

    const newReport = {
      id: newId,
      category: payload.category,
      building: payload.building,
      floor: payload.floor,
      room: payload.room.trim(),
      description: payload.description.trim(),
      imageData: payload.imageData || null,
      status: 'Submitted',
      staffRemarks: '',
      createdAt: now,
      updatedAt: now,
      isSample: false,
      history: [
        {
          status: 'Submitted',
          timestamp: now,
          note: 'Report submitted via student portal.'
        }
      ]
    };

    reports.unshift(newReport);
    const saved = saveReports(reports);
    if (!saved.ok) {
      return saved;
    }
    return { ok: true, report: newReport };
  }

  function updateReport(id, updates) {
    const reports = getReports();
    const index = reports.findIndex((r) => r.id === id);
    if (index === -1) {
      return { ok: false, error: 'Report not found.' };
    }

    const report = reports[index];
    const now = new Date().toISOString();
    const nextStatus = updates.status || report.status;
    const nextRemarks = typeof updates.staffRemarks === 'string'
      ? updates.staffRemarks.trim()
      : report.staffRemarks;

    const statusChanged = nextStatus !== report.status;
    const remarksChanged = nextRemarks !== (report.staffRemarks || '');

    report.status = nextStatus;
    report.staffRemarks = nextRemarks;
    report.updatedAt = now;

    if (!Array.isArray(report.history)) {
      report.history = [];
    }

    if (statusChanged) {
      report.history.push({
        status: nextStatus,
        timestamp: now,
        note: nextRemarks || ('Status updated to ' + nextStatus + ' by staff.')
      });
    } else if (remarksChanged && nextRemarks) {
      report.history.push({
        status: nextStatus,
        timestamp: now,
        note: 'Staff remark updated: ' + nextRemarks
      });
    }

    const saved = saveReports(reports);
    if (!saved.ok) {
      return saved;
    }
    return { ok: true, report };
  }

  function getFeedback() {
    ensureInitialized();
    try {
      const parsed = JSON.parse(localStorage.getItem(FEEDBACK_KEY) || '[]');
      return Array.isArray(parsed)
        ? parsed.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        : [];
    } catch (err) {
      return clone(CampusFix.Data.SEED_FEEDBACK);
    }
  }

  function addFeedback({ rating, comment }) {
    const list = getFeedback();
    const entry = {
      id: 'FB-' + (100 + list.length + 1),
      rating: Number(rating),
      comment: String(comment || '').trim(),
      createdAt: new Date().toISOString(),
      isSample: false
    };
    list.unshift(entry);
    try {
      localStorage.setItem(FEEDBACK_KEY, JSON.stringify(list));
      return { ok: true, entry };
    } catch (err) {
      return { ok: false, error: 'Unable to save feedback in browser storage.' };
    }
  }

  function getFeedbackStats() {
    const items = getFeedback();
    const total = items.length;
    const distribution = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    let sum = 0;

    items.forEach((item) => {
      const r = Math.min(5, Math.max(1, Number(item.rating) || 0));
      if (distribution[r] !== undefined) {
        distribution[r] += 1;
      }
      sum += r;
    });

    const average = total > 0 ? (sum / total).toFixed(1) : '0.0';
    return { total, average, distribution, items };
  }

  function getReportMetrics() {
    const reports = getReports();
    const byStatus = {
      'Submitted': 0,
      'Under Review': 0,
      'In Progress': 0,
      'Resolved': 0
    };
    const byCategory = {};
    CampusFix.Data.CATEGORIES.forEach((cat) => {
      byCategory[cat] = 0;
    });
    const byBuilding = {};

    reports.forEach((report) => {
      if (byStatus[report.status] !== undefined) {
        byStatus[report.status] += 1;
      }
      byCategory[report.category] = (byCategory[report.category] || 0) + 1;
      byBuilding[report.building] = (byBuilding[report.building] || 0) + 1;
    });

    const open = byStatus['Submitted'] + byStatus['Under Review'];
    return {
      total: reports.length,
      open,
      submitted: byStatus['Submitted'],
      underReview: byStatus['Under Review'],
      inProgress: byStatus['In Progress'],
      resolved: byStatus['Resolved'],
      byStatus,
      byCategory,
      byBuilding
    };
  }

  function resetDemoData() {
    localStorage.setItem(REPORTS_KEY, JSON.stringify(clone(CampusFix.Data.SEED_REPORTS)));
    localStorage.setItem(FEEDBACK_KEY, JSON.stringify(clone(CampusFix.Data.SEED_FEEDBACK)));
  }

  CampusFix.Storage = {
    getReports,
    getReportById,
    createReport,
    updateReport,
    getFeedback,
    addFeedback,
    getFeedbackStats,
    getReportMetrics,
    resetDemoData
  };
})(window);
