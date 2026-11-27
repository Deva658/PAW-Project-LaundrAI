const mockDaftarPesanan = [
  {
    id: 1,
    nama_pelanggan: 'Afdan Sirait',
    paket_utama: 'Kilat',
    item_tambahan: 'Antar Jemput, Sprei',
    berat_kg: 3,
    total_harga: 34000,
    alamat_jemput: 'Kos Putra Tamantirto',
    koordinat_lokasi: '-7.8109,110.3204',
    status: 'Diproses'
  },
  {
    id: 2,
    nama_pelanggan: 'Depa',
    paket_utama: 'Standar',
    item_tambahan: '',
    berat_kg: 2,
    total_harga: 10000,
    alamat_jemput: '',
    koordinat_lokasi: '',
    status: 'Menunggu'
  }
];

const mockPesananBaru = {
  nama_pelanggan: 'Bimo',
  paket_utama: 'Standar',
  item_tambahan: 'Selimut',
  berat_kg: 4,
  total_harga: 30000,
  alamat_jemput: 'Jl. Brawijaya No. 12',
  koordinat_lokasi: '-7.8120,110.3210',
  status: 'Menunggu'
};

module.exports = { mockDaftarPesanan, mockPesananBaru };