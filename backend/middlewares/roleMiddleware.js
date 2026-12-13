
// Kullanıcının yetkili olup olmadığını kontrol eden middleware.

// İzin verilen kullanıcı türlerini parametre olarak alıyoruz.
function roleMiddleware(...allowedRoles) {

  // Bu fonksiyon Express middleware fonksiyonunu döndürür.
  return function (req, res, next) {

    // Önce kullanıcının giriş yapıp yapmadığını kontrol ediyoruz.
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Önce sisteme giriş yapmalısınız."
      });
    }

    // Kullanıcının türünün izin verilen türler arasında olup olmadığını kontrol ediyoruz.
    if (!allowedRoles.includes(req.user.type)) {
      return res.status(403).json({
        success: false,
        message: "Bu işlemi gerçekleştirmek için yetkiniz bulunmuyor."
      });
    }

    // Kullanıcının yetkisi varsa sonraki işleme geçiyoruz.
    next();
  };
}

// Middleware fonksiyonunu dışarı aktarıyoruz.
module.exports = roleMiddleware;
