/* ============================================
   DATA LAYER - localStorage management
   Handles all data: bins, reports
   ============================================ */

const STORAGE_KEY = 'petaSampah_data_v3';
const ADMIN_PASSWORD = 'admin123'; // Hardcoded admin password

// UNTAD (Universitas Tadulako) center - Palu, Sulawesi Tengah
const UNTAD_CENTER = [-0.841508, 119.893071];

// Category definitions
const CATEGORIES = {
  organik:   { label: 'Organik',   color: '#2d8659' },
  anorganik:  { label: 'Anorganik', color: '#3a7ca5' },
  b3:        { label: 'B3',        color: '#c1442e' },
  campur:    { label: 'Campur',    color: '#888' }
};

// Status definitions for bin condition
const STATUS = {
  terurus:        { label: 'Masih terurus',         color: 'hijau' },
  tidak_terurus:  { label: 'Tidak terurus',         color: 'merah' }
};

// Condition report types
const REPORT_TYPES = {
  penuh:         'Sudah penuh',
  rusak:         'Rusak / bocor',
  tidak_ada:     'Sudah tidak ada / dipindah',
  tidak_terurus: 'Tidak terurus lagi'
};

/**
 * Accepted field-name aliases for imported data.
 * Longitude: lng / lon / long / longitude / x
 * Latitude : lat / latitude / y
 */
const LON_KEYS = ['lng', 'lon', 'long', 'longitude', 'x'];
const LAT_KEYS = ['lat', 'latitude', 'y'];

const CATEGORY_ALIASES = {
  'organik': 'organik', 'sampah organik': 'organik',
  'anorganik': 'anorganik', 'non organik': 'anorganik', 'non-organik': 'anorganik',
  'b3': 'b3', 'b-3': 'b3', 'berbahaya': 'b3', 'limbah berbahaya': 'b3',
  'campur': 'campur', 'campuran': 'campur'
};

const STATUS_ALIASES = {
  'terurus': 'terurus', 'masih terurus': 'terurus', 'baik': 'terurus', 'hijau': 'terurus',
  'tidak terurus': 'tidak_terurus', 'tidak_terurus': 'tidak_terurus',
  'buruk': 'tidak_terurus', 'merah': 'tidak_terurus', 'rusak': 'tidak_terurus'
};

function pickNumber(raw, keys) {
  for (const key of keys) {
    const value = raw[key];
    if (value === undefined || value === null || value === '') continue;
    const num = typeof value === 'number' ? value : parseFloat(String(value).replace(',', '.'));
    if (!isNaN(num)) return num;
  }
  return NaN;
}

function normalizeCategories(value) {
  const list = Array.isArray(value) ? value : (typeof value === 'string' ? value.split(/[;,|/]/) : []);
  const out = [];
  list.forEach(item => {
    const key = CATEGORY_ALIASES[String(item).trim().toLowerCase()];
    if (key && !out.includes(key)) out.push(key);
  });
  return out;
}

/**
 * Normalize one bin record. Unknown extra attributes are kept as-is.
 */
function normalizeBin(raw) {
  const r = raw || {};
  const categories = normalizeCategories(r.categories);
  const status = STATUS_ALIASES[String(r.status || '').trim().toLowerCase()];
  return {
    ...r,
    id: String(r.id || ('bin_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7))),
    name: String(r.name || r.nama || 'Tempat sampah'),
    lat: pickNumber(r, LAT_KEYS),
    lng: pickNumber(r, LON_KEYS),
    categories: categories.length ? categories : ['campur'],
    floor: String(r.floor || r.lantai || ''),
    description: String(r.description || r.descriptio || r.deskripsi || ''),
    status: status || 'terurus',
    photo: r.photo || null,
    reportStatus: ['pending', 'approved', 'rejected'].includes(r.reportStatus) ? r.reportStatus : 'approved',
    createdAt: r.createdAt || new Date().toISOString()
  };
}

/**
 * Get all data from localStorage.
 * If empty, initialize with sample data.
 */
function getData() {
  let raw = localStorage.getItem(STORAGE_KEY);
  let data = null;
  if (raw) {
    try { data = JSON.parse(raw); }
    catch (e) { console.warn('Corrupt data, resetting'); }
  }
  if (!data || !Array.isArray(data.bins)) {
    // First time: init with sample data
    data = { bins: BIN_DATA.map(normalizeBin), reports: [] };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    return data;
  }
  data.bins = data.bins.map(normalizeBin);
  data.reports = Array.isArray(data.reports) ? data.reports : [];
  return data;
}

/**
 * Save all data to localStorage.
 */
function saveData(data) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    return true;
  } catch (e) {
    if (typeof showToast === 'function') {
      showToast('Penyimpanan penuh. Hapus data lama (localStorage.clear) lalu refresh.', 'error', 8000);
    }
    return false;
  }
}

/**
 * Get all APPROVED bins (visible on public map).
 */
function getApprovedBins() {
  return getData().bins.filter(b => b.reportStatus === 'approved');
}

/**
 * Get all pending reports (for admin review).
 * Combines pending new bins + pending reports.
 */
function getPendingItems() {
  const data = getData();
  const pendingBins = data.bins
    .filter(b => b.reportStatus === 'pending')
    .map(b => ({ kind: 'new_bin', bin: b, createdAt: b.createdAt }));
  const pendingReports = data.reports
    .filter(r => r.status === 'pending')
    .map(r => ({ kind: 'report', report: r, createdAt: r.createdAt }));
  return [...pendingBins, ...pendingReports]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

/**
 * Add a new bin (new report).
 * Will appear on map only after admin approves.
 */
function addBin(binData) {
  const data = getData();
  const newBin = normalizeBin({
    id: 'bin_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7),
    ...binData,
    reportStatus: 'pending',
    createdAt: new Date().toISOString()
  });
  data.bins.push(newBin);
  saveData(data);
  return newBin;
}

/**
 * Add a new report (lapor kondisi) for an existing bin.
 */
function addReport(binId, reportData) {
  const data = getData();
  const report = {
    id: 'rep_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7),
    binId: binId,
    type: reportData.type,
    notes: reportData.notes || '',
    photo: reportData.photo || null,
    status: 'pending',
    createdAt: new Date().toISOString()
  };
  data.reports.push(report);
  saveData(data);
  return report;
}

/**
 * Approve a pending item.
 * For new_bin: change reportStatus to 'approved'
 * For report: change status to 'approved' AND update the bin's status if applicable
 */
function approvePending(itemRef) {
  const data = getData();
  if (itemRef.kind === 'new_bin') {
    const bin = data.bins.find(b => b.id === itemRef.bin.id);
    if (bin) {
      bin.reportStatus = 'approved';
      saveData(data);
      return true;
    }
  } else if (itemRef.kind === 'report') {
    const report = data.reports.find(r => r.id === itemRef.report.id);
    if (report) {
      report.status = 'approved';
      // If report says "tidak_ada" or "tidak_terurus", update bin status
      if (report.type === 'tidak_terurus') {
        const bin = data.bins.find(b => b.id === report.binId);
        if (bin) bin.status = 'tidak_terurus';
      } else if (report.type === 'tidak_ada') {
        // Mark bin as removed - hide from map
        const bin = data.bins.find(b => b.id === report.binId);
        if (bin) bin.reportStatus = 'rejected';
      } else if (report.type === 'rusak') {
        const bin = data.bins.find(b => b.id === report.binId);
        if (bin) bin.status = 'tidak_terurus';
      }
      saveData(data);
      return true;
    }
  }
  return false;
}

/**
 * Reject a pending item.
 */
function rejectPending(itemRef) {
  const data = getData();
  if (itemRef.kind === 'new_bin') {
    // Remove the bin entirely
    data.bins = data.bins.filter(b => b.id !== itemRef.bin.id);
    saveData(data);
    return true;
  } else if (itemRef.kind === 'report') {
    const report = data.reports.find(r => r.id === itemRef.report.id);
    if (report) {
      report.status = 'rejected';
      saveData(data);
      return true;
    }
  }
  return false;
}

/**
 * Compute dashboard statistics.
 */
function getStats() {
  const data = getData();
  const bins = data.bins.filter(b => b.reportStatus === 'approved');
  const reports = data.reports;

  return {
    totalBins: bins.length,
    binsHijau: bins.filter(b => b.status === 'terurus').length,
    binsMerah: bins.filter(b => b.status === 'tidak_terurus').length,
    byCategory: {
      organik:  bins.filter(b => b.categories.includes('organik')).length,
      anorganik: bins.filter(b => b.categories.includes('anorganik')).length,
      b3:       bins.filter(b => b.categories.includes('b3')).length,
      campur:   bins.filter(b => b.categories.includes('campur')).length
    },
    pendingNewBins: data.bins.filter(b => b.reportStatus === 'pending').length,
    pendingReports: reports.filter(r => r.status === 'pending').length,
    totalReports: reports.length
  };
}

/**
 * Haversine distance in meters between two coords.
 */
function distanceMeters(lat1, lng1, lat2, lng2) {
  const R = 6371000;
  const toRad = d => d * Math.PI / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a = Math.sin(dLat/2)**2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng/2)**2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
}

/**
 * Find nearest bins to a given position, with optional category filter.
 * Returns sorted array of {bin, distance}.
 */
function findNearestBins(userLat, userLng, categoriesFilter, limit = 5) {
  const bins = getApprovedBins().filter(b => {
    if (!categoriesFilter || categoriesFilter.length === 0) return true;
    return b.categories.some(c => categoriesFilter.includes(c));
  });
  const withDist = bins.map(b => ({
    bin: b,
    distance: distanceMeters(userLat, userLng, b.lat, b.lng)
  }));
  withDist.sort((a, b) => a.distance - b.distance);
  return withDist.slice(0, limit);
}

/* Data titik sampah Dimuat dari data/bins.js (hasil import Titik_Bin.gpkg) */
