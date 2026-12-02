(function (global) {
  'use strict';

  const CampusFix = (global.CampusFix = global.CampusFix || {});

  const CATEGORIES = ['Electrical', 'Plumbing', 'Furniture', 'Cleaning', 'Other'];

  const BUILDINGS = [
    'Academic Block A',
    'Academic Block B',
    'Academic Block C',
    'Central Library',
    'Science & Lab Complex',
    'Student Hostel',
    'Cafeteria & Common Area'
  ];

  const FLOORS = [
    'Ground Floor',
    '1st Floor',
    '2nd Floor',
    '3rd Floor',
    '4th Floor'
  ];

  const STATUSES = ['Submitted', 'Under Review', 'In Progress', 'Resolved'];

  const STATUS_META = {
    'Submitted': {
      key: 'submitted',
      color: 'var(--st-submitted)',
      student: 'Received. Waiting for staff to look at it.',
      description: 'Issue logged by student and waiting for staff review.'
    },
    'Under Review': {
      key: 'review',
      color: 'var(--st-review)',
      student: 'Staff are checking the details and location.',
      description: 'Campus staff are reviewing location and details.'
    },
    'In Progress': {
      key: 'progress',
      color: 'var(--st-progress)',
      student: 'Someone is working on the fix.',
      description: 'Maintenance work is currently underway.'
    },
    'Resolved': {
      key: 'resolved',
      color: 'var(--st-resolved)',
      student: 'Fixed and closed.',
      description: 'Issue has been addressed and marked resolved.'
    }
  };

  // Line icons drawn on a 24px grid, stroke-only so they inherit colour.
  const CATEGORY_META = {
    'Electrical': {
      hint: 'Lights, fans, sockets, projectors',
      icon: '<path d="M13 2.5 5 13.5h6l-1 8 8-11h-6z"/>'
    },
    'Plumbing': {
      hint: 'Leaks, taps, washrooms, water coolers',
      icon: '<path d="M12 3.2c3.4 4.1 5.6 7.3 5.6 10.1a5.6 5.6 0 0 1-11.2 0c0-2.8 2.2-6 5.6-10.1z"/><path d="M9.3 14.2a2.8 2.8 0 0 0 2.4 2.6"/>'
    },
    'Furniture': {
      hint: 'Desks, chairs, doors, boards',
      icon: '<path d="M7 3.5h10v8H7z"/><path d="M5 11.5h14v3H5z"/><path d="M6.5 14.5v6M17.5 14.5v6"/>'
    },
    'Cleaning': {
      hint: 'Spills, bins, dusty or dirty spaces',
      icon: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4"/><path d="m6.2 6.2 2.1 2.1M15.7 15.7l2.1 2.1M6.2 17.8l2.1-2.1M15.7 8.3l2.1-2.1"/>'
    },
    'Other': {
      hint: 'Anything that does not fit above',
      icon: '<circle cx="12" cy="12" r="8.5"/><circle cx="8.5" cy="12" r=".6"/><circle cx="12" cy="12" r=".6"/><circle cx="15.5" cy="12" r=".6"/>'
    }
  };

  const BUILDING_META = {
    'Academic Block A': { short: 'Block A', hint: 'Academic' },
    'Academic Block B': { short: 'Block B', hint: 'Academic' },
    'Academic Block C': { short: 'Block C', hint: 'Academic' },
    'Central Library': { short: 'Library', hint: 'Reading halls & stacks' },
    'Science & Lab Complex': { short: 'Labs', hint: 'Science & lab complex' },
    'Student Hostel': { short: 'Hostel', hint: 'Rooms & corridors' },
    'Cafeteria & Common Area': { short: 'Cafeteria', hint: 'Dining & common area' }
  };

  const FLOOR_SHORT = {
    'Ground Floor': 'Ground',
    '1st Floor': '1st',
    '2nd Floor': '2nd',
    '3rd Floor': '3rd',
    '4th Floor': '4th'
  };

  function hoursAgo(hours) {
    return new Date(Date.now() - hours * 60 * 60 * 1000).toISOString();
  }

  const SEED_REPORTS = [
    {
      id: 'CF-2026-108',
      category: 'Plumbing',
      building: 'Academic Block B',
      floor: '1st Floor',
      room: 'Washroom Near Staircase',
      description: 'Water leaking continuously near the washbasin pipe, making the floor slippery for students.',
      imageData: null,
      status: 'In Progress',
      staffRemarks: 'Plumber inspected the main valve; replacement joint is being fitted today.',
      createdAt: hoursAgo(6),
      updatedAt: hoursAgo(2),
      isSample: true,
      history: [
        { status: 'Submitted', timestamp: hoursAgo(6), note: 'Report submitted via student portal.' },
        { status: 'Under Review', timestamp: hoursAgo(4.5), note: 'Reviewed by campus maintenance desk.' },
        { status: 'In Progress', timestamp: hoursAgo(2), note: 'Plumbing team assigned for pipe repair.' }
      ]
    },
    {
      id: 'CF-2026-107',
      category: 'Electrical',
      building: 'Academic Block A',
      floor: '2nd Floor',
      room: 'Room 204',
      description: 'Two ceiling tube lights near the whiteboard are flickering and one fan switch is loose.',
      imageData: null,
      status: 'Under Review',
      staffRemarks: 'Queued for electrician inspection between morning lecture slots.',
      createdAt: hoursAgo(11),
      updatedAt: hoursAgo(7),
      isSample: true,
      history: [
        { status: 'Submitted', timestamp: hoursAgo(11), note: 'Report submitted via student portal.' },
        { status: 'Under Review', timestamp: hoursAgo(7), note: 'Queued for electrical team check.' }
      ]
    },
    {
      id: 'CF-2026-106',
      category: 'Electrical',
      building: 'Academic Block C',
      floor: '3rd Floor',
      room: 'Room 306',
      description: 'Classroom projector powers on but shows no HDMI signal from the podium cable.',
      imageData: null,
      status: 'Submitted',
      staffRemarks: '',
      createdAt: hoursAgo(16),
      updatedAt: hoursAgo(16),
      isSample: true,
      history: [
        { status: 'Submitted', timestamp: hoursAgo(16), note: 'Report submitted via student portal.' }
      ]
    },
    {
      id: 'CF-2026-105',
      category: 'Furniture',
      building: 'Science & Lab Complex',
      floor: '1st Floor',
      room: 'Lab 2',
      description: 'Damaged desk frame at workstation 4; tabletop wobbles while using lab equipment.',
      imageData: null,
      status: 'Resolved',
      staffRemarks: 'Replaced damaged bracket and tightened desk bolts. Ready for lab use.',
      createdAt: hoursAgo(38),
      updatedAt: hoursAgo(14),
      isSample: true,
      history: [
        { status: 'Submitted', timestamp: hoursAgo(38), note: 'Report submitted via student portal.' },
        { status: 'Under Review', timestamp: hoursAgo(32), note: 'Carpentry team notified.' },
        { status: 'In Progress', timestamp: hoursAgo(22), note: 'Desk bracket repair started.' },
        { status: 'Resolved', timestamp: hoursAgo(14), note: 'Workstation stabilized and verified.' }
      ]
    },
    {
      id: 'CF-2026-104',
      category: 'Furniture',
      building: 'Central Library',
      floor: 'Ground Floor',
      room: 'Reading Hall West',
      description: 'Broken study chair backrest near window row 3.',
      imageData: null,
      status: 'Resolved',
      staffRemarks: 'Faulty chair removed from reading hall and replaced with spare unit.',
      createdAt: hoursAgo(54),
      updatedAt: hoursAgo(26),
      isSample: true,
      history: [
        { status: 'Submitted', timestamp: hoursAgo(54), note: 'Report submitted via student portal.' },
        { status: 'Under Review', timestamp: hoursAgo(48), note: 'Checked by library supervisor.' },
        { status: 'In Progress', timestamp: hoursAgo(34), note: 'Replacement chair arranged.' },
        { status: 'Resolved', timestamp: hoursAgo(26), note: 'Chair replaced in Reading Hall West.' }
      ]
    },
    {
      id: 'CF-2026-103',
      category: 'Cleaning',
      building: 'Cafeteria & Common Area',
      floor: 'Ground Floor',
      room: 'East Seating Bay',
      description: 'Overflowing waste bin near the drinking water counter after lunch hour.',
      imageData: null,
      status: 'Resolved',
      staffRemarks: 'Bin cleared and area sanitized by housekeeping staff.',
      createdAt: hoursAgo(62),
      updatedAt: hoursAgo(56),
      isSample: true,
      history: [
        { status: 'Submitted', timestamp: hoursAgo(62), note: 'Report submitted via student portal.' },
        { status: 'Under Review', timestamp: hoursAgo(60), note: 'Forwarded to housekeeping.' },
        { status: 'In Progress', timestamp: hoursAgo(58), note: 'Sanitation crew dispatched.' },
        { status: 'Resolved', timestamp: hoursAgo(56), note: 'Area cleaned and bin emptied.' }
      ]
    },
    {
      id: 'CF-2026-102',
      category: 'Plumbing',
      building: 'Student Hostel',
      floor: '2nd Floor',
      room: 'Corridor Water Cooler',
      description: 'Drinking water cooler tap is dripping slowly and drain tray is clogged.',
      imageData: null,
      status: 'In Progress',
      staffRemarks: 'Drain tray cleared; washer replacement in progress.',
      createdAt: hoursAgo(75),
      updatedAt: hoursAgo(19),
      isSample: true,
      history: [
        { status: 'Submitted', timestamp: hoursAgo(75), note: 'Report submitted via student portal.' },
        { status: 'Under Review', timestamp: hoursAgo(65), note: 'Hostel warden reviewed issue.' },
        { status: 'In Progress', timestamp: hoursAgo(19), note: 'Maintenance technician working on tap.' }
      ]
    },
    {
      id: 'CF-2026-101',
      category: 'Other',
      building: 'Academic Block A',
      floor: 'Ground Floor',
      room: 'Main Corridor Notice Board',
      description: 'Glass door latch on the department notice board is broken and does not lock.',
      imageData: null,
      status: 'Submitted',
      staffRemarks: '',
      createdAt: hoursAgo(84),
      updatedAt: hoursAgo(84),
      isSample: true,
      history: [
        { status: 'Submitted', timestamp: hoursAgo(84), note: 'Report submitted via student portal.' }
      ]
    }
  ];

  const SEED_FEEDBACK = [
    {
      id: 'FB-101',
      rating: 5,
      comment: 'Much faster than searching for which office handles classroom repairs.',
      createdAt: hoursAgo(40),
      isSample: true
    },
    {
      id: 'FB-102',
      rating: 4,
      comment: 'Clear status labels made it easy to know the report was seen.',
      createdAt: hoursAgo(28),
      isSample: true
    },
    {
      id: 'FB-103',
      rating: 5,
      comment: 'Simple form — took less than a minute to log a lab desk issue.',
      createdAt: hoursAgo(18),
      isSample: true
    },
    {
      id: 'FB-104',
      rating: 4,
      comment: 'Room and building dropdowns are helpful. Photo preview worked smoothly.',
      createdAt: hoursAgo(9),
      isSample: true
    },
    {
      id: 'FB-105',
      rating: 5,
      comment: 'Helpful to see staff remarks without visiting the maintenance desk again.',
      createdAt: hoursAgo(3),
      isSample: true
    }
  ];

  CampusFix.Data = {
    CATEGORIES,
    BUILDINGS,
    FLOORS,
    STATUSES,
    STATUS_META,
    CATEGORY_META,
    BUILDING_META,
    FLOOR_SHORT,
    SEED_REPORTS,
    SEED_FEEDBACK
  };
})(window);
