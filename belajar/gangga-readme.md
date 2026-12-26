# Instagram Resolver (Instappa)

Script Node.js sederhana untuk mengirim link Instagram ke API web Instappa dan menampilkan respons JSON-nya.

> Ini API internal milik pihak ketiga, jadi bisa berubah atau menolak request kapan saja. Pakai hanya untuk konten milikmu atau yang sudah diizinkan pemiliknya.

## Persiapan

1. Install [Node.js](https://nodejs.org) versi 18 ke atas.
2. Buka terminal di folder proyek, lalu jalankan:

```bash
npm install axios   # memasang library untuk request HTTP
node index.js       # menjalankan script
```

## Alur kerja

![Alur kerja script](https://mermaid.ink/img/Zmxvd2NoYXJ0IFRECkFbIjEuIExpbmsgSW5zdGFncmFtIl0gLS0-IEJbIjIuIFBPU1QgL3Nlc3Npb246IG1pbnRhIHRva2VuIl0gLS0-IENbIjMuIFBPU1QgL3Jlc29sdmU6IGtpcmltIGxpbmsgKyB0b2tlbiJdIC0tPiBEWyI0LiBIYXNpbCBKU09OIl0=)

## Penjelasan kode

### 1. Persiapan

```js
const axios = require("axios")                  // memanggil library axios
const BASE_URL = "https://api.instappa.com/api" // alamat dasar API
```

`HEADERS` berisi identitas yang dikirim bersama request: `user-agent` (jenis browser), `origin` dan `referer` (asal request).

### 2. Function

```js
async function ig(url) { ... } // async supaya bisa memakai await
```

`url` adalah link postingan yang mau diproses.

### 3. Ambil session

```js
const session = await axios.post(
  `${BASE_URL}/session`,                // tujuan
  { turnstileToken: "" },               // body
  { headers: HEADERS, timeout: 30000 }  // pengaturan
)
```

Format axios: `axios.post(url, body, pengaturan)`.

### 4. Ambil token dan cookie

```js
const token = session.data?.token || ...          // token dari isi respons
const cookie = session.headers["set-cookie"]?...  // cookie dari header respons
```

Tanda `?.` mencegah error kalau datanya tidak ada. Kalau token dan cookie sama-sama kosong, script berhenti dan menampilkan respons server.

### 5. Proses link

```js
{ mode: "image", tool: "video", url: url } // body request /resolve
authorization: `Bearer ${token}`           // token sebagai tanda pengenal
```

### 6. Hasil dan error

```js
return r.data            // hanya data yang penting
error.response?.status   // kode status, misalnya 403
error.response?.data     // alasan dari server
```

## Cara mencocokkan dengan website

![Membuka DevTools](https://mermaid.ink/img/Zmxvd2NoYXJ0IFRECkFbIjEuIFRla2FuIEYxMiBhdGF1IGtsaWsga2FuYW4gbGFsdSBJbnNwZWN0Il0gLS0-IEJbIjIuIEJ1a2EgdGFiIE5ldHdvcmsiXSAtLT4gQ1siMy4gUGlsaWggZmlsdGVyIEZldGNoL1hIUiJdIC0tPiBEWyI0LiBDb2JhIGRvd25sb2FkIHNhdHUgbGluayJd)

![Bagian request](https://mermaid.ink/img/Zmxvd2NoYXJ0IExSCkFbIlJlcXVlc3QgVVJMIl0gLS0-IEVbImFsYW1hdCBkaSBheGlvcy5wb3N0Il0KQlsiUmVxdWVzdCBIZWFkZXJzIl0gLS0-IEZbImhlYWRlcnMiXQpDWyJQYXlsb2FkIl0gLS0-IEdbImJvZHksIGFyZ3VtZW4ga2UtMiJdCkRbIlJlc3BvbnNlIl0gLS0-IEhbInRva2VuIGRhbiBoYXNpbCJd)

*Gambar di atas adalah diagram, bukan screenshot asli, dan butuh internet untuk tampil.*

1. Buka websitenya, tekan `F12`, pilih tab **Network**, lalu filter **Fetch/XHR**.
2. Coba download satu link sampai request `session` dan `resolve` muncul.
3. Cocokkan setiap bagian:

| Di DevTools | Di kode |
|---|---|
| Request URL | alamat di `axios.post` |
| Request Method | `axios.post` atau `axios.get` |
| Payload | body (argumen ke-2) |
| Request Headers | `headers` |
| Response | nama field token dan hasil |

## Kalau error

| Gejala | Kemungkinan penyebab |
|---|---|
| `400` / `401` / `403` | Server menolak. Bisa karena wajib verifikasi Turnstile, token salah, atau header kurang |
| `404` | Alamat API sudah berubah |
| `429` | Terlalu banyak request, tunggu dulu |
| `Session tidak ditemukan` | Nama field token berbeda, cek tab Response |
| `Cannot find module 'axios'` | Jalankan `npm install axios` |

**Soal Turnstile:** ini verifikasi anti-bot dari Cloudflare. Kalau server mewajibkannya, script ini memang tidak akan bisa dipakai, dan script ini tidak dibuat untuk melewatinya.
