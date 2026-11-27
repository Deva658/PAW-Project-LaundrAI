const validateChatInput = require('../../../middlewares/validateChatInput');

describe('Unit Test - Middleware validateChatInput', () => {
  const mockResponse = () => {
    const res = {};
    res.status = vi.fn().mockReturnValue(res);
    res.json = vi.fn().mockReturnValue(res);
    return res;
  };

  it('harus menolak dengan status 400 jika message kosong atau tidak dikirim', () => {
    const req = { body: {} };
    const res = mockResponse();
    const next = vi.fn();

    validateChatInput(req, res, next);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      success: false,
      message: 'Pesan tidak boleh kosong.'
    });
    expect(next).not.toHaveBeenCalled();
  });

  it('harus menolak dengan status 400 jika message hanya berisi spasi', () => {
    const req = { body: { message: '    ' } };
    const res = mockResponse();
    const next = vi.fn();

    validateChatInput(req, res, next);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(next).not.toHaveBeenCalled();
  });

  it('harus menolak dengan status 400 jika message lebih dari 500 karakter', () => {
    const req = { body: { message: 'a'.repeat(501) } };
    const res = mockResponse();
    const next = vi.fn();

    validateChatInput(req, res, next);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      success: false,
      message: 'Pesan terlalu panjang (maksimal 500 karakter).'
    });
    expect(next).not.toHaveBeenCalled();
  });

  it('harus memanggil next() jika input pesan valid', () => {
    const req = { body: { message: 'Berapa harga paket cuci kilat?' } };
    const res = mockResponse();
    const next = vi.fn();

    validateChatInput(req, res, next);

    expect(next).toHaveBeenCalledTimes(1);
    expect(res.status).not.toHaveBeenCalled();
  });
});