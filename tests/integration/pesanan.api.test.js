const request = require('supertest');
const app = require('../../server');
const pesananModel = require('../../models/pesananModel');
const { mockDaftarPesanan, mockPesananBaru } = require('../fixtures/pesananData');

describe('Integration Test - Endpoint API Pesanan (/api/pesanan)', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('GET /api/pesanan harus mengembalikan status 200 dan array data pesanan', async () => {
    vi.spyOn(pesananModel, 'getAll').mockResolvedValue(mockDaftarPesanan);

    const res = await request(app).get('/api/pesanan');

    expect(res.status).toBe(200);
    expect(res.body.sukses).toBe(true);
    expect(res.body.data).toHaveLength(2);
    expect(res.body.data[0].nama_pelanggan).toBe('Afdan Sirait');
  });

  it('GET /api/pesanan/:id harus mengembalikan 404 jika ID tidak ada', async () => {
    vi.spyOn(pesananModel, 'getById').mockResolvedValue(null);

    const res = await request(app).get('/api/pesanan/999');

    expect(res.status).toBe(404);
    expect(res.body.sukses).toBe(false);
  });

  it('POST /api/pesanan harus membuat pesanan baru dan mengembalikan 201', async () => {
    const hasilSimpan = { id: 10, ...mockPesananBaru };
    vi.spyOn(pesananModel, 'create').mockResolvedValue(hasilSimpan);

    const res = await request(app)
      .post('/api/pesanan')
      .send(mockPesananBaru);

    expect(res.status).toBe(201);
    expect(res.body.sukses).toBe(true);
    expect(res.body.data.id).toBe(10);
  });

  it('PUT /api/pesanan/:id harus memperbarui data pesanan', async () => {
    const hasilUpdate = { id: 1, ...mockDaftarPesanan[0], status: 'Selesai' };
    vi.spyOn(pesananModel, 'update').mockResolvedValue(hasilUpdate);

    const res = await request(app)
      .put('/api/pesanan/1')
      .send({ ...mockDaftarPesanan[0], status: 'Selesai' });

    expect(res.status).toBe(200);
    expect(res.body.sukses).toBe(true);
    expect(res.body.data.status).toBe('Selesai');
  });

  it('DELETE /api/pesanan/:id harus menghapus pesanan dan mengembalikan 200', async () => {
    vi.spyOn(pesananModel, 'remove').mockResolvedValue(true);

    const res = await request(app).delete('/api/pesanan/1');

    expect(res.status).toBe(200);
    expect(res.body.sukses).toBe(true);
  });
});