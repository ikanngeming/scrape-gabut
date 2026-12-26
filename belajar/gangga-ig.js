// Ambil library axios untuk mengirim request HTTP
const axios = require("axios")

// Alamat dasar API, ditulis sekali supaya gampang diganti
const BASE_URL = "https://api.instappa.com/api"

// Header yang dipakai di kedua request
const HEADERS = {
  // Identitas browser, meniru Chrome di Windows
  "user-agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36",
  // Asal request. Cocokkan dengan "Request Headers" di DevTools
  "origin": "https://instappa.com",
  // Halaman asal request
  "referer": "https://instappa.com/"
}

// Function utama. "url" adalah link postingan Instagram
async function ig(url) {
  // try: kalau ada yang error, lompat ke catch
  try {
    // LANGKAH 1: minta session (tiket masuk) ke server
    const session = await axios.post(
      `${BASE_URL}/session`,
      // Argumen ke-2 = body. Langsung isinya, tanpa dibungkus "body"
      { turnstileToken: "" },
      // Argumen ke-3 = pengaturan. Header wajib ada di dalam "headers"
      { headers: HEADERS, timeout: 30000 }
    )

    // Ambil token dari respons. Nama field-nya cek di tab Response DevTools
    const token = session.data?.token || session.data?.sessionToken || session.data?.data?.token

    // Ambil cookie kalau server mengirimnya ("nama=nilai" saja)
    const cookie = session.headers["set-cookie"]?.map(c => c.split(";")[0]).join("; ")

    // Kalau dua-duanya kosong, hentikan dan tampilkan respons aslinya
    if (!token && !cookie) {
      throw new Error("Session tidak ditemukan. Respons: " + JSON.stringify(session.data))
    }

    // LANGKAH 2: kirim link Instagram untuk diproses
    const r = await axios.post(
      `${BASE_URL}/resolve`,
      // Body, sesuai tab "Payload" di DevTools
      { mode: "image", tool: "video", url: url },
      {
        headers: {
          // Salin semua header bersama
          ...HEADERS,
          // Tambahkan token kalau ada
          ...(token && { authorization: `Bearer ${token}` }),
          // Tambahkan cookie kalau ada
          ...(cookie && { cookie })
        },
        // Batas tunggu 30 detik
        timeout: 30000
      }
    )

    // Kembalikan datanya saja, bukan seluruh objek respons
    return r.data
  } catch (error) {
    // Tampilkan status HTTP (kalau server sempat menjawab)
    console.log("Status:", error.response?.status || "tidak ada")
    // Tampilkan pesan dari server, atau pesan error biasa
    console.log("Pesan:", error.response?.data || error.message)
    // null menandakan gagal
    return null
  }
}

// Tes function. Ganti link ini dengan link yang mau dicoba
ig("https://www.instagram.com/p/DgzkcXyzw4x/")
  // Cetak hasil sebagai JSON yang rapi, semua isinya terlihat
  .then(hasil => console.log(JSON.stringify(hasil, null, 2)))
