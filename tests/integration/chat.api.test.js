const request = require('supertest');
const app = require('../../server');
const geminiService = require('../../services/gemini.service');

describe('Integration Test - Endpoint Chat AI (/api/chat)', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('POST /api/chat harus mengembalikan 400 jika input kosong (gagal di middleware)', async () => {
    const res = await request(app)
      .post('/api/chat')
      .send({ message: '' });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

  it('POST /api/chat harus meneruskan pesan valid ke service AI dan mengembalikan balasan', async () => {
    vi.spyOn(geminiService, 'getChatResponse').mockResolvedValue(
      'Paket Cuci Standar Rp 5.000/kg dan Kilat Rp 8.000/kg.'
    );

    const res = await request(app)
      .post('/api/chat')
      .send({ message: 'Berapa harga laundry?' });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.reply).toContain('Rp 5.000/kg');
  });
});