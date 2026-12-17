const pesananModel = require('../models/pesananModel');
const { sendOrderNotification } = require('../services/telegram.service');

// Helper sanitasi teks: memangkas spasi berlebih dan menghapus tag HTML
const sanitizeText = (text) => {
    if (typeof text !== 'string') return '';
    return text.trim().replace(/<[^>]*>/g, '');
};

// Helper validasi input pesanan di sisi server
const validatePesananInput = (body) => {
    const { nama_pelanggan, paket_utama, berat_kg, total_harga } = body;

    if (!nama_pelanggan || typeof nama_pelanggan !== 'string' || nama_pelanggan.trim() === '') {
        return 'Nama pelanggan wajib diisi.';
    }

    if (nama_pelanggan.trim().length > 100) {
        return 'Nama pelanggan maksimal 100 karakter.';
    }

    const paketValid = ['Standar', 'Kilat'];
    if (!paket_utama || !paketValid.includes(paket_utama)) {
        return 'Paket utama tidak valid (pilih Standar atau Kilat).';
    }

    const berat = Number(berat_kg);
    if (berat_kg === undefined || berat_kg === '' || Number.isNaN(berat) || berat < 0 || berat > 100) {
        return 'Berat cucian harus berupa angka valid antara 0 hingga 100 kg.';
    }

    const total = Number(total_harga);
    if (total_harga === undefined || Number.isNaN(total) || total < 0) {
        return 'Total harga tidak valid.';
    }

    return null;
};

const getAllPesanan = async (req, res) => {
    try {
        const data = await pesananModel.getAll();
        res.json({ sukses: true, data: data });
    } catch (err) {
        res.status(500).json({ sukses: false, pesan: err.message });
    }
};

const getPesananById = async (req, res) => {
    try {
        const data = await pesananModel.getById(req.params.id);
        if (!data) return res.status(404).json({ sukses: false, pesan: "Data tidak ditemukan" });
        res.json({ sukses: true, data: data });
    } catch (err) {
        res.status(500).json({ sukses: false, pesan: err.message });
    }
};

const createPesanan = async (req, res) => {
    try {
        const errorMsg = validatePesananInput(req.body);
        if (errorMsg) {
            return res.status(400).json({ sukses: false, pesan: errorMsg });
        }

        const sanitizedData = {
            ...req.body,
            nama_pelanggan: sanitizeText(req.body.nama_pelanggan),
            alamat_jemput: sanitizeText(req.body.alamat_jemput),
            item_tambahan: sanitizeText(req.body.item_tambahan),
            berat_kg: Number(req.body.berat_kg),
            total_harga: Number(req.body.total_harga)
        };

        const newPesanan = await pesananModel.create(sanitizedData);
        await sendOrderNotification(newPesanan);
        res.status(201).json({ sukses: true, pesan: "Pesanan berhasil ditambahkan", data: newPesanan });
    } catch (err) {
        res.status(500).json({ sukses: false, pesan: err.message });
    }
};

const updatePesanan = async (req, res) => {
    try {
        const errorMsg = validatePesananInput(req.body);
        if (errorMsg) {
            return res.status(400).json({ sukses: false, pesan: errorMsg });
        }

        const sanitizedData = {
            ...req.body,
            nama_pelanggan: sanitizeText(req.body.nama_pelanggan),
            alamat_jemput: sanitizeText(req.body.alamat_jemput),
            item_tambahan: sanitizeText(req.body.item_tambahan),
            berat_kg: Number(req.body.berat_kg),
            total_harga: Number(req.body.total_harga)
        };

        const updatedPesanan = await pesananModel.update(req.params.id, sanitizedData);
        res.json({ sukses: true, pesan: "Pesanan berhasil diubah", data: updatedPesanan });
    } catch (err) {
        res.status(500).json({ sukses: false, pesan: err.message });
    }
};

const deletePesanan = async (req, res) => {
    try {
        await pesananModel.remove(req.params.id);
        res.json({ sukses: true, pesan: "Pesanan berhasil dihapus" });
    } catch (err) {
        res.status(500).json({ sukses: false, pesan: err.message });
    }
};

module.exports = { getAllPesanan, getPesananById, createPesanan, updatePesanan, deletePesanan };