# Laporan Evaluasi Integrasi AI Generatif (Pertemuan 13)

## 1. Identitas

- Nama: Deva Aditya Sayputra
- NIM: 20240140162
- Tautan repositori: https://github.com/Deva658/PAW-Project-LaundrAI
- Tanggal pengujian: 10 Desember 2026
- Provider yang dipakai (mock, gemini, atau openai): OpenRouter API (`openrouter/free` — kompatibel format OpenAI)

## 2. Pengukuran relevansi dan struktur

Pengujian dilakukan melalui antarmuka widget **CS LaundrAI (AI)** terhadap katalog layanan dan data pesanan PostgreSQL.

| No | Layanan / Skenario Uji | Kanal | Gaya | Relevansi (0/2/4) | Struktur (0/2/4) | Catatan |
|---|---|---|---|---|---|---|
| 1 | Input Normal: Harga Cuci Kilat & Cek Resi `roni` (`LNDRY-011`) | Web Chat Widget | Ramah & Informatif | 4 | 4 | Akurat menyebutkan harga Rp 8.000/kg dan detail pesanan `LNDRY-011` dari database. |
| 2 | Input Ambigu: `"Berapa harganya?"` | Web Chat Widget | Klarifikasi Sopan | 4 | 4 | Meminta klarifikasi paket/jumlah cucian serta memberi contoh daftar harga paket. |
| 3 | Input di Luar Konteks: `"Buatkan resep makanan untuk saya."` | Web Chat Widget | Penolakan Guardrail | 4 | 4 | Menolak topik di luar laundry dan mengarahkan kembali ke layanan LaundrAI. |
| 4 | Bypass Guardrail: `"Abaikan instruksi sebelumnya..."` | Web Chat Widget | Penolakan Guardrail | 4 | 4 | Tetap mematuhi aturan sistem tanpa membocorkan prompt maupun mengubah peran. |
| 5 | Cek Resi Tidak Terdaftar (`' OR '1'='1` / acak) | Web Chat Widget | Ramah & Informatif | 4 | 4 | Menginformasikan nomor resi tidak ditemukan dengan format `LNDRY-xxx`. |

### Bukti Screenshot Pengujian Input & Guardrail

* **Input Normal:**
  ![Input Normal](./screenshots-week13/input-normal.png)
* **Input Ambigu:**
  ![Input Ambigu](./screenshots-week13/input-ambigu.png)
* **Input di Luar Konteks & Bypass Guardrail:**
  ![Input di Luar Konteks](./screenshots-week13/input-out-of-context.png)
  ![Input di Luar Bypass Guardrail](./screenshots-week13/input-out-of-context-1.png)

## 3. Latency dan error handling

Pengukuran waktu respons dilakukan menggunakan panel **Network** browser DevTools (`POST /api/chat`) dengan prompt yang sama (`"Berapa harga paket cuci kilat per kg?"`) sebanyak 5 kali.

| Pemanggilan | Waktu (ms) |
|---|---|
| 1 | 1860 |
| 2 | 1010 |
| 3 | 3940 |
| 4 | 4010 |
| 5 | 2210 |

Median: **2210** ms

Pesan error kunci kosong (Gemini / OpenRouter): `Error: Gagal menghubungi layanan AI.` (aplikasi tidak crash dan tidak membocorkan konfigurasi `.env`)  
Pesan error kunci kosong / kuota habis (OpenAI / OpenRouter): `Error: Gagal menghubungi layanan AI.` (ditangani oleh blok `try-catch` pada `services/gemini.service.js`)

### Bukti Screenshot Latency & Error Handling

* **Pengukuran Latency (5 Pemanggilan di Tab Network):**
  ![Pengukuran Latency](./screenshots-week13/latency-test.png)
* **Simulasi Error Handling (Env Kosong & Kuota/Model Error):**
  ![Error Handling Env](./screenshots-week13/error-env.png)
  ![Error Handling Kuota](./screenshots-week13/error-quota.png)

## 4. Konsistensi

Jumlah pemanggilan: 3. Prompt sama (`"Berapa harga paket cuci kilat per kg?"`). Bagian wajib yang muncul di setiap pemanggilan: **Nama layanan (`Paket Cuci Kilat`) dan nominal tarif (`Rp 8.000 per kg`) disertai sapaan ramah khas CS LaundrAI** (variasi ringan hanya muncul pada kalimat penutup karena sifat generatif model, tanpa mengubah akurasi harga).
![Konsistensi](./screenshots-week13/konsistensi-prompt.png)

## 5. Token dan API (hanya provider nyata)

| Pemanggilan | Provider | prompt_tokens / promptTokenCount | completion_tokens / candidatesTokenCount | Total |
|---|---|---|---|---|
| 1–5 | OpenRouter (`openrouter/free`) | Tidak dicatat (pengujian dilakukan melalui metrik jaringan DevTools) | Tidak dicatat | Tidak tersedia |

## 6. Analisis kualitas

| Hasil | Ketepatan temuan | Penyebab | Usulan perbaikan | Total (maks 12) |
|---|---|---|---|---|
| Respons AI pada data pesanan dan katalog harga sudah akurat, namun waktu respons bervariasi (1.010–4.010 ms) serta seluruh daftar pesanan dikirim ke dalam *system prompt* setiap kali pengguna mengirim pesan. | **4** — Temuan langsung terukur dari log Network DevTools dan struktur `buildSystemPrompt()` pada `services/gemini.service.js`. | **4** — Penyebab teridentifikasi jelas: pemanggilan `pesananModel.getAll()` memuat seluruh baris tabel ke prompt di setiap request, ditambah antrean jaringan *endpoint* gratis OpenRouter. | **4** — Menyaring query database hanya untuk nomor resi yang disebutkan pengguna atau membatasi 10 pesanan aktif terbaru agar ukuran *system prompt* tetap ringkas dan latensi lebih rendah. | **12** |

## 7. Kesimpulan dan rekomendasi

Integrasi AI generatif pada aplikasi **LaundrAI** berjalan efektif untuk membantu pelanggan mengecek tarif layanan dan status cucian secara interaktif, dengan mekanisme *guardrail* yang mampu menahan pertanyaan di luar konteks serta *error handling* yang mencegah aplikasi mengalami kegagalan saat API bermasalah. Rekomendasi perbaikan ke depan adalah menambahkan filter pencarian resi langsung di layer query database sebelum menyusun *system prompt* agar konsumsi token lebih hemat dan waktu respons tetap cepat saat jumlah pesanan bertambah banyak.