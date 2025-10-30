// =============================
// CREATIVE SERVICE BOT 💼
// Jual Jasa Edit Foto & Pembuatan Website
// =============================

const TelegramBot = require("node-telegram-bot-api");

// === MASUKKAN TOKEN TELEGRAM ANDA DI SINI ===
const token =
  process.env.BOT_TOKEN || "8203155643:AAE84V2TCj1pe_osicPg_1YRuFAoCr3tjaI";

// Jalankan bot dengan polling
const bot = new TelegramBot(token, { polling: true });

bot.on('message', (msg) => {
    bot.sendMessage(msg.chat.id, 'Halo! Bot kamu sudah aktif di Railway 🚀');
  });
// =============================
// Data Layanan
// =============================
const services = {
  "Edit Foto": [
    { name: "Retouch Wajah", price: 20000 },
    { name: "Hapus Background", price: 15000 },
    { name: "Edit Produk", price: 25000 },
    { name: "Desain Feed IG", price: 30000 },
  ],
  "Pembuatan Website": [
    { name: "Landing Page", price: 300000 },
    { name: "Web Portfolio", price: 400000 },
    { name: "Website Bisnis", price: 600000 },
    { name: "Toko Online Sederhana", price: 800000 },
  ],
};

// =============================
// Inline Keyboard Menu Utama
// =============================
const mainMenu = {
  reply_markup: {
    inline_keyboard: [
      [{ text: "🎨 Jasa Edit Foto", callback_data: "edit_foto" }],
      [{ text: "🌐 Jasa Pembuatan Website", callback_data: "buat_website" }],
      [{ text: "💬 Hubungi Admin", callback_data: "hubungi_admin" }],
      [{ text: "ℹ️ Info Layanan & Harga", callback_data: "info_layanan" }],
    ],
  },
};

// =============================
// COMMAND /START
// =============================
bot.onText(/\/start/, (msg) => {
  const chatId = msg.chat.id;

  bot.sendMessage(
    chatId,
    `
👋 Hai, selamat datang di *Creative Service Bot!*  
Saya siap bantu kamu untuk:
- ✨ Edit foto profesional  
- 💻 Buat website modern dan responsif  

Silakan pilih layanan di bawah ini 👇
    `,
    { parse_mode: "Markdown", ...mainMenu }
  );
});

// =============================
// HANDLER CALLBACK BUTTON
// =============================
bot.on("callback_query", async (query) => {
  const chatId = query.message.chat.id;
  const action = query.data;

  switch (action) {
    // === LIHAT INFO LAYANAN ===
    case "info_layanan":
      await bot.sendMessage(
        chatId,
        `
💼 *Daftar Layanan & Harga:*

🎨 *Edit Foto*:
- Retouch wajah: Rp20.000
- Hapus background: Rp15.000
- Edit produk: Rp25.000
- Desain feed IG: Rp30.000

🌐 *Pembuatan Website*:
- Landing page: Rp300.000
- Web portfolio: Rp400.000
- Website bisnis: Rp600.000
- Toko online sederhana: Rp800.000

Ketik *pesan* untuk mulai order.
        `,
        { parse_mode: "Markdown" }
      );
      break;

    // === EDIT FOTO ===
    case "edit_foto":
      await showServiceOptions(chatId, "Edit Foto");
      break;

    // === WEBSITE ===
    case "buat_website":
      await showServiceOptions(chatId, "Pembuatan Website");
      break;

    // === HUBUNGI ADMIN ===
    case "hubungi_admin":
      await bot.sendMessage(
        chatId,
        `
📞 *Hubungi Admin Freelance Service*  
- WhatsApp: 0812-8183-4184  
- Email: elisabetlenta@gmail.com  

Atau kirim pesan langsung ke admin untuk konsultasi gratis ✨
        `,
        { parse_mode: "Markdown", ...mainMenu }
      );
      break;

    default:
      fallback(chatId);
  }

  bot.answerCallbackQuery(query.id);
});

// =============================
// Tampilkan Pilihan Layanan
// =============================
async function showServiceOptions(chatId, category) {
  const options = services[category];
  const keyboard = options.map((s) => [
    {
      text: `${s.name} – Rp${s.price.toLocaleString("id-ID")}`,
      callback_data: `pesan_${category}_${s.name}`,
    },
  ]);

  await bot.sendMessage(
    chatId,
    `Pilih layanan *${category}* yang kamu inginkan:`,
    {
      parse_mode: "Markdown",
      reply_markup: { inline_keyboard: keyboard },
    }
  );
}

// =============================
// Handler Pemesanan Jasa
// =============================
bot.on("callback_query", async (query) => {
  const chatId = query.message.chat.id;
  const data = query.data;

  // Deteksi jika callback dari tombol "pesan_xxx"
  if (data.startsWith("pesan_")) {
    const [, category, serviceName] = data.split("_");
    const decodedService = serviceName.replace(/_/g, " ");
    const selectedService = services[category].find(
      (s) => s.name === decodedService
    );

    await bot.sendMessage(
      chatId,
      `
📝 Kamu memilih layanan *${decodedService}*  
💰 Harga: Rp${selectedService.price.toLocaleString("id-ID")}

Silakan kirim detail kebutuhan kamu (contoh: jumlah foto, tema, atau referensi desain).
      `,
      { parse_mode: "Markdown" }
    );

    bot.once("message", async (msg) => {
      const userDetail = msg.text;

      await bot.sendMessage(
        chatId,
        `
✅ Terima kasih! Berikut ringkasan pesanan kamu:

🛠️ Layanan: *${decodedService}*
💬 Detail: ${userDetail}
💰 Estimasi harga: Rp${selectedService.price.toLocaleString("id-ID")}

Ketik *ya* untuk lanjut konfirmasi, atau *batal* untuk membatalkan.
        `,
        { parse_mode: "Markdown" }
      );

      bot.once("message", async (reply) => {
        if (reply.text.toLowerCase() === "ya") {
          await bot.sendMessage(
            chatId,
            `
Silakan kirim *nama dan nomor HP* kamu untuk konfirmasi pesanan.
            `,
            { parse_mode: "Markdown" }
          );

          bot.once("message", async (contact) => {
            await bot.sendMessage(
              chatId,
              `
Terima kasih *${contact.text.split(" ")[0]}*! 🙏  
Admin kami akan segera menghubungi kamu untuk konfirmasi lebih lanjut.

✨ *Creative Service siap bantu proyek kamu!* ✨
              `,
              { parse_mode: "Markdown", ...mainMenu }
            );
          });
        } else {
          await bot.sendMessage(
            chatId,
            "Baik, pesanan dibatalkan. Kamu bisa pilih layanan lain di menu utama.",
            mainMenu
          );
        }
      });
    });
  }
});

// =============================
// FALLBACK / ERROR HANDLER
// =============================
function fallback(chatId) {
  bot.sendMessage(
    chatId,
    `
Maaf, saya belum paham maksud kamu 😅  
Silakan pilih layanan di bawah ini:
    `,
    mainMenu
  );
}

console.log("🤖 Creative Service Bot is running...");
