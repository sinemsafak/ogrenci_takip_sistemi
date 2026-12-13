
// .env dosyasındaki ayarları yüklüyoruz.
require("dotenv").config();

// Gerekli kütüphaneleri içeri aktarıyoruz.
const express = require("express");
const cookieParser = require("cookie-parser");
const cors = require("cors");

// Veritabanı bağlantısını içeri aktarıyoruz.
const db = require("./config/db");

// Giriş sistemi route'larını içeri aktarıyoruz.
const authRoutes = require("./routes/authRoutes");

// Kullanıcı CRUD route'larını içeri aktarıyoruz.
const userRoutes = require("./routes/userRoutes");

// Express uygulamamızı oluşturuyoruz.
const app = express();

// Backend port numarasını belirliyoruz.
const PORT = process.env.PORT || 5000;

// JSON formatında gelen istekleri okumamızı sağlıyoruz.
app.use(express.json());

// Tarayıcıdan gelen Cookie bilgilerini okumamızı sağlıyoruz.
app.use(cookieParser());

// React uygulamasının Cookie ile istek göndermesine izin veriyoruz.
app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true
  })
);

// Sunucunun çalışıp çalışmadığını kontrol eden test adresi.
app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Backend sunucusu çalışıyor."
  });
});

// Kimlik doğrulama adreslerini uygulamaya bağlıyoruz.
app.use("/api/auth", authRoutes);

// Kullanıcı CRUD adreslerini uygulamaya bağlıyoruz.
app.use("/api/users", userRoutes);

// Önce MySQL bağlantısını test edip ardından sunucuyu başlatıyoruz.
async function startServer() {
  try {
    // MySQL bağlantısı oluşturuyoruz.
    const connection = await db.getConnection();

    console.log("MySQL veritabanı bağlantısı başarılı.");

    // Bağlantıyı havuza geri bırakıyoruz.
    connection.release();

    // Express sunucusunu başlatıyoruz.
    app.listen(PORT, () => {
      console.log(
        `Backend sunucusu http://localhost:${PORT} adresinde çalışıyor.`
      );
    });

  } catch (error) {
    // Veritabanı bağlantısı başarısızsa hata gösteriyoruz.
    console.error("MySQL bağlantı hatası:", error.message);

    // Sunucuyu başlatmıyoruz.
    process.exit(1);
  }
}

// Sunucuyu başlatıyoruz.
startServer();
