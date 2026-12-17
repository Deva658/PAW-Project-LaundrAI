const TelegramBot = require('node-telegram-bot-api');
const pesananModel = require('../models/pesananModel');

const token = process.env.TELEGRAM_BOT_TOKEN;
const adminChatId = process.env.TELEGRAM_CHAT_ID;

const formatNomorResi = (id) => `LNDRY-${String(id).padStart(3, '0')}`;

let bot = null;

if (token) {
    // Aktifkan Long Polling
    bot = new TelegramBot(token, { polling: true });
    console.log('Telegram Bot (Long Polling) aktif...');

    // Command: /start
    bot.onText(/\/start/, (msg) => {
        const chatId = msg.chat.id;
        const pesan = `Halo! Selamat datang di *LaundrAI Admin Bot* 🧺\n\n` +
            `Perintah yang tersedia:\n` +
            `/pesanan — Lihat daftar pesanan aktif dari database (khusus Admin)\n` +
            `/start — Tampilkan menu bantuan ini`;

        bot.sendMessage(chatId, pesan, { parse_mode: 'Markdown' });
    });

    // Command: /pesanan (Mengambil data langsung dari DB & dibatasi untuk Admin)
    bot.onText(/\/pesanan/, async (msg) => {
        const chatId = msg.chat.id;

        // Batasi akses hanya untuk admin sesuai TELEGRAM_CHAT_ID di .env
        if (String(chatId) !== String(adminChatId)) {
            return bot.sendMessage(chatId, 'Maaf, perintah ini khusus untuk Admin LaundrAI.');
        }

        try {
            const daftarPesanan = await pesananModel.getAll();

            if (!daftarPesanan || daftarPesanan.length === 0) {
                return bot.sendMessage(chatId, 'Belum ada pesanan aktif di database saat ini.');
            }

            const rincian = daftarPesanan.map((p) => {
                const resi = formatNomorResi(p.id);
                const total = parseInt(p.total_harga).toLocaleString('id-ID');
                return `• *${resi}* — ${p.nama_pelanggan}\n` +
                       `  Paket: ${p.paket_utama} (${p.berat_kg} kg) | Total: Rp ${total} | Status: ${p.status || 'Menunggu'}`;
            }).join('\n\n');

            await bot.sendMessage(
                chatId,
                `*DAFTAR PESANAN AKTIF LAUNDRAI*\n\n${rincian}`,
                { parse_mode: 'Markdown' }
            );
        } catch (error) {
            console.error('Error mengambil data pesanan untuk Telegram:', error.message);
            await bot.sendMessage(chatId, 'Terjadi kesalahan saat mengambil data pesanan dari database.');
        }
    });

    // Tangani error polling agar server tidak crash
    bot.on('polling_error', (err) => {
        console.error('Telegram Polling Error:', err.message);
    });
} else {
    console.warn('Peringatan: TELEGRAM_BOT_TOKEN belum diatur di .env. Bot tidak dijalankan.');
}

/**
 * Mengirim notifikasi pesanan baru ke Telegram Admin.
 * Tidak melempar error ke caller agar proses bisnis utama tetap sukses meski notifikasi gagal.
 */
const sendOrderNotification = async (pesanan) => {
    if (!bot || !adminChatId) {
        console.warn('Notifikasi Telegram dilewati: bot atau TELEGRAM_CHAT_ID belum dikonfigurasi.');
        return;
    }

    try {
        const resi = formatNomorResi(pesanan.id);
        const total = parseInt(pesanan.total_harga).toLocaleString('id-ID');
        const tambahan = pesanan.item_tambahan || 'Tidak ada';

        const pesan =
            `*PESANAN BARU LAUNDRAI* 🧺\n\n` +
            `Nomor Resi: \`${resi}\`\n` +
            `Nama Pelanggan: ${pesanan.nama_pelanggan}\n` +
            `Paket: ${pesanan.paket_utama} (${pesanan.berat_kg} kg)\n` +
            `Tambahan: ${tambahan}\n` +
            `Total: Rp ${total}\n\n` +
            `Status: Berhasil dibuat`;

        await bot.sendMessage(adminChatId, pesan, { parse_mode: 'Markdown' });
    } catch (error) {
        console.error('Gagal mengirim notifikasi Telegram:', error.message);
    }
};

module.exports = { bot, sendOrderNotification };