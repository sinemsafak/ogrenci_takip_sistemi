
const jwt = require("jsonwebtoken"); // JWT doğrulama kütüphanesi.
const User = require("../models/userModel"); // Kullanıcı modelini içeri aktarıyoruz.

// Her istekte kullanıcının oturumunu kontrol eder.
async function authMiddleware(req, res, next) {
  try {
    // Tarayıcının gönderdiği token'ı Cookie içerisinden alıyoruz.
    const token = req.cookies?.token;

    // Cookie içerisinde token yoksa erişimi engelliyoruz.
    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Bu işlem için giriş yapmalısınız."
      });
    }

    // JWT'nin imzasını ve geçerlilik süresini kontrol ediyoruz.
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET,
      { algorithms: ["HS256"] }
    );

    // Token içerisindeki kullanıcı ID'sinin geçerli olup olmadığını kontrol ediyoruz.
    if (
      typeof decoded.sub !== "string" ||
      !/^[1-9]\d*$/.test(decoded.sub)
    ) {
      return res.status(401).json({
        success: false,
        message: "Geçersiz kullanıcı oturumu."
      });
    }

    // Kullanıcıyı güncel bilgileriyle MySQL üzerinden buluyoruz.
    const user = await User.getById(Number(decoded.sub));

    // Kullanıcı veritabanında bulunmuyorsa oturumu reddediyoruz.
    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Kullanıcı bulunamadı."
      });
    }

    // Kullanıcının bilgilerini sonraki middleware ve controller'lara aktarıyoruz.
    req.user = {
      id: user.id,
      username: user.username,
      email: user.email,
      type: user.type
    };

    // Kimlik doğrulaması başarılı, sonraki işleme geçiyoruz.
    next();

  } catch (error) {
    // JWT geçersizse veya veritabanı işlemi hata verirse isteği durduruyoruz.
    console.error("Kimlik doğrulama hatası:", error.message);

    return res.status(401).json({
      success: false,
      message: "Oturum geçersiz veya süresi dolmuş."
    });
  }
}

// Middleware fonksiyonunu dışarı aktarıyoruz.
module.exports = authMiddleware;
