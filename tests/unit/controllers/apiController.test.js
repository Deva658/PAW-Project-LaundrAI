const apiController = require('../../../controllers/apiController');
const pesananModel = require('../../../models/pesananModel');
const { mockDaftarPesanan, mockPesananBaru } = require('../../fixtures/pesananData');

describe('Unit Test - Controller apiController', () => {
  const mockResponse = () => {
    const res = {};
    res.status = vi.fn().mockReturnValue(res);
    res.json = vi.fn().mockReturnValue(res);
    return res;
  };

  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('getAllPesanan harus mengembalikan daftar pesanan', async () => {
    vi.spyOn(pesananModel, 'getAll').mockResolvedValue(mockDaftarPesanan);
    const req = {};
    const res = mockResponse();

    await apiController.getAllPesanan(req, res);

    expect(res.json).toHaveBeenCalledWith({
      sukses: true,
      data: mockDaftarPesanan
    });
  });

  it('getPesananById harus mengembalikan status 404 jika data tidak ditemukan', async () => {
    vi.spyOn(pesananModel, 'getById').mockResolvedValue(null);
    const req = { params: { id: '999' } };
    const res = mockResponse();

    await apiController.getPesananById(req, res);

    expect(res.status).toHaveBeenCalledWith(404);
    expect(res.json).toHaveBeenCalledWith({
      sukses: false,
      pesan: 'Data tidak ditemukan'
    });
  });

  it('createPesanan harus mengembalikan status 201 saat berhasil membuat pesanan', async () => {
    const created = { id: 3, ...mockPesananBaru };
    vi.spyOn(pesananModel, 'create').mockResolvedValue(created);
    const req = { body: mockPesananBaru };
    const res = mockResponse();

    await apiController.createPesanan(req, res);

    expect(res.status).toHaveBeenCalledWith(201);
    expect(res.json).toHaveBeenCalledWith({
      sukses: true,
      pesan: 'Pesanan berhasil ditambahkan',
      data: created
    });
  });
});