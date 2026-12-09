# Laporan Tugas Week 12 — Implementasi dan Pengujian Keamanan Aplikasi

**Nama:** Deva Aditya Sayputra  
**NIM:** 20240140162  
**Project:** LaundrAI  

---

## 1. Validasi Input Server-Side
* **Target Pengujian:** Endpoint `POST /api/pesanan` (`controllers/apiController.js`)
* **Payload / Skenario:** Mengirimkan request JSON langsung melalui PowerShell dengan `nama_pelanggan` kosong (`""`) dan `berat_kg` bernilai negatif (`-50`) untuk melewati validasi HTML pada frontend.
* **Hasil Sebelum Perbaikan:** Server menerima payload ilegal dan menyimpan data pesanan bernilai negatif ke database PostgreSQL (**Rentan**).
  ![Validasi Sebelum Perbaikan](./screenshots-week12/validasi-sebelum.png)
* **Hasil Sesudah Perbaikan:** Setelah ditambahkan fungsi `validatePesananInput` pada `apiController.js`, server menolak request dengan status `400 Bad Request` dan pesan error `Nama pelanggan wajib diisi.` (**Aman**).
  ![Validasi Sesudah Perbaikan](./screenshots-week12/validasi-sesudah.png)

---

## 2. Sanitasi Input (Input Sanitization)
* **Target Pengujian:** Field `nama_pelanggan` dan `alamat_jemput` pada form pemesanan (`controllers/apiController.js`).
* **Payload / Skenario:** Memasukkan teks dengan spasi berlebih di awal/akhir dan tag HTML: `"   <b>Rizki Ramadan</b>   "`.
* **Hasil Sebelum Perbaikan:** Teks tersimpan mentah ke database beserta spasi berlebih dan tag HTML `<b>`.
  ![Sanitasi Sebelum Perbaikan](./screenshots-week12/sanitasi-sebelum.png)
* **Hasil Sesudah Perbaikan:** Fungsi `sanitizeText` (`trim()` dan regex penghapus tag HTML `/<[^>]*>/g`) membersihkan input menjadi `"Rizki Ramadan"` sebelum disimpan ke database tanpa mengubah makna data (**Aman**).
  ![Sanitasi Sesudah Perbaikan](./screenshots-week12/sanitasi-sesudah.png)

---

## 3. HTML Escaping
* **Target Pengujian:** Rendering daftar pesanan aktif pada template `views/index.ejs`.
* **Payload / Skenario:** `<b>apa gitu</b> <img src=x onerror=alert(1)>`
* **Hasil Perbandingan Output EJS:**
  * **Menggunakan `<%- ... %>` (Raw HTML):** Tag HTML dieksekusi oleh browser sehingga teks menjadi tebal dan memicu event `onerror=alert(1)` (**Rentan**).
    ![HTML Escaping Rentan](./screenshots-week12/escaping-rentan.png)
  * **Menggunakan `<%= ... %>` (Auto-Escape):** Karakter `<` dan `>` dikonversi menjadi HTML entities sehingga ditampilkan sebagai teks mentah biasa tanpa mengeksekusi script (**Aman**).
    ![HTML Escaping Aman](./screenshots-week12/escaping-aman.png)

---

## 4. SQL Injection
* **Target Pengujian:** Endpoint `GET /api/pesanan/:id` (`models/pesananModel.js`) dan kolom pelacakan resi.
* **Payload / Skenario:** `' OR '1'='1`
* **Hasil & Analisis:** Payload diperlakukan sebagai nilai parameter string tunggal sehingga PostgreSQL menolak sintaks tipe integer dan tidak membocorkan seluruh data tabel pesanan. Aplikasi **Aman** karena layer database menggunakan *parameterized query* (`$1`).
  ![SQL Injection Test](./screenshots-week12/sqli-test.png)

---

## 5. Cross-Site Scripting (XSS)
* **Target Pengujian:** Fitur Chatbot AI (`#chatInput` dan `#chatMessages` pada `views/index.ejs`).
* **Payload / Skenario:** `<script>alert('XSS dari ' + document.cookie)</script>`
* **Hasil & Analisis:** Browser tidak menjalankan skrip JavaScript dan menampilkan payload sebagai teks biasa pada gelembung chat. Aplikasi **Aman** karena elemen DOM chat dirender menggunakan properti `innerText` (bukan `innerHTML`).
  ![XSS Chat Test](./screenshots-week12/xss-chat.png)