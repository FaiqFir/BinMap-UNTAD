/* ============================================
   DATA TITIK SAMPAH - hasil import GIS
   Sumber : Titik_Bin.gpkg (layer titik_bin)
   CRS    : EPSG:4326 (WGS 84)
   Jumlah : 8 titik
   ============================================ */
const BIN_DATA = [
  {
    id: "bin_001",
    name: "Tempat sampah di jurusan TI",
    lat: -0.8422479,
    lng: 119.8926349,
    categories: ["organik", "anorganik", "campur"],
    floor: "Outdoor",
    description: "Depan pintu masuk jurusan TI",
    status: "terurus",
    photo: null,
    reportStatus: 'approved',
    createdAt: '2026-11-30T08:15:00.000Z'
  },
  {
    id: "bin_002",
    name: "Tempat sampah di gedung SG",
    lat: -0.8415857,
    lng: 119.8926547,
    categories: ["organik", "anorganik"],
    floor: "Lantai 1",
    description: "Di dalam gedung dekat pintu masuk depan",
    status: "terurus",
    photo: null,
    reportStatus: 'approved',
    createdAt: '2026-12-01T09:20:00.000Z'
  },
  {
    id: "bin_003",
    name: "Tempat sampah di gedung SG",
    lat: -0.8415761,
    lng: 119.8930088,
    categories: ["campur"],
    floor: "Lantai 2",
    description: "Dekat tangga belakang",
    status: "terurus",
    photo: null,
    reportStatus: 'approved',
    createdAt: '2026-12-01T14:05:00.000Z'
  },
  {
    id: "bin_004",
    name: "Tempat sampah dekanat teknik",
    lat: -0.8400219,
    lng: 119.8926788,
    categories: ["organik", "anorganik"],
    floor: "Outdoor",
    description: "Depan pintu masuk dekanat",
    status: "terurus",
    photo: null,
    reportStatus: 'approved',
    createdAt: '2026-12-02T08:40:00.000Z'
  },
  {
    id: "bin_005",
    name: "Tempat sampah kantin teknik",
    lat: -0.8400494,
    lng: 119.893508,
    categories: ["campur"],
    floor: "Outdoor",
    description: "Dekat kantin fakultas teknik",
    status: "terurus",
    photo: null,
    reportStatus: 'approved',
    createdAt: '2026-12-03T10:00:00.000Z'
  },
  {
    id: "bin_006",
    name: "Tempat sampah kantin TI",
    lat: -0.8422037,
    lng: 119.893006,
    categories: ["campur"],
    floor: "Lantai 1",
    description: "Dekat kantin TI",
    status: "tidak_terurus",
    photo: null,
    reportStatus: 'approved',
    createdAt: '2026-12-03T15:30:00.000Z'
  },
  {
    id: "bin_007",
    name: "Tempat sampah masjid FATEK",
    lat: -0.841554,
    lng: 119.8934649,
    categories: ["campur"],
    floor: "Outdoor",
    description: "Samping wc masjid",
    status: "terurus",
    photo: null,
    reportStatus: 'approved',
    createdAt: '2026-12-04T07:45:00.000Z'
  },
  {
    id: "bin_008",
    name: "TPS jurusan mesin dan elektro",
    lat: -0.8429938,
    lng: 119.8926606,
    categories: ["campur"],
    floor: "Outdoor",
    description: "Dekat jalan masuk ke jurusan mesin",
    status: "tidak_terurus",
    photo: null,
    reportStatus: 'approved',
    createdAt: '2026-12-05T11:10:00.000Z'
  },
];
