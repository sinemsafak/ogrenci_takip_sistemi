
// Şifreleri güvenli şekilde hashlemek için bcrypt kullanıyoruz.
const bcrypt = require("bcrypt");

// Kullanıcı veritabanı işlemlerini içeren modeli çağırıyoruz.
const User = require("../models/userModel");

// Sistemde izin verilen kullanıcı türlerini belirliyoruz.
const allowedTypes = ["admin", "student", "teacher", "parent"];


// ==========================================
// 1. CREATE - YENİ KULLANICI EKLEME
// ==========================================

async function createUser(req, res) {
  try {
    // Frontend tarafından gönderilen kullanıcı bilgilerini alıyoruz.
    const { username, email, password, type } = req.body || {};

    // Kullanıcı adı, e-posta ve şifre kontrolü yapıyoruz.
    if (
      typeof username !== "string" ||
      typeof email !== "string" ||
      typeof password !== "string" ||
      !username.trim() ||
      !email.trim() ||
      !password
    ) {
      return res.status(400).json({
        success: false,
        message: "Kullanıcı adı, e-posta ve şifre zorunludur."
      });
    }

    // Kullanıcı adı uzunluğunu kontrol ediyoruz.
    if (username.trim().length > 50) {
      return res.status(400).json({
        success: false,
        message: "Kullanıcı adı en fazla 50 karakter olabilir."
      });
    }

    // E-posta formatını kontrol ediyoruz.
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(email.trim())) {
      return res.status(400).json({
        success: false,
        message: "Geçerli bir e-posta adresi giriniz."
      });
    }

    // Şifre uzunluğunu kontrol ediyoruz.
    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Şifre en az 8 karakter olmalıdır."
      });
    }

    // Kullanıcı türünü kontrol ediyoruz.
    if (!allowedTypes.includes(type)) {
      return res.status(400).json({
        success: false,
        message: "Geçersiz kullanıcı türü."
      });
    }

    // Aynı e-posta adresinin daha önce kullanılıp kullanılmadığını kontrol ediyoruz.
    const existingUser = await User.getByEmail(email.trim());

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "Bu e-posta adresi zaten kayıtlı."
      });
    }

    // Kullanıcının şifresini bcrypt ile hashliyoruz.
    const hashedPassword = await bcrypt.hash(password, 12);

    // Hashlenmiş şifreyle yeni kullanıcıyı veritabanına kaydediyoruz.
    const userId = await User.create(
      username.trim(),
      email.trim(),
      hashedPassword,
      type
    );

    // Oluşturulan kullanıcıyı veritabanından tekrar getiriyoruz.
    const newUser = await User.getById(userId);

    // Başarılı kayıt cevabını gönderiyoruz.
    return res.status(201).json({
      success: true,
      message: "Kullanıcı başarıyla oluşturuldu.",
      user: newUser
    });

  } catch (error) {
    // Aynı e-posta nedeniyle oluşan MySQL hatasını yakalıyoruz.
    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        success: false,
        message: "Bu e-posta adresi zaten kayıtlı."
      });
    }

    console.error("Kullanıcı oluşturma hatası:", error.message);

    return res.status(500).json({
      success: false,
      message: "Kullanıcı oluşturulurken sunucu hatası oluştu."
    });
  }
}


// ==========================================
// 2. READ - TÜM KULLANICILARI LİSTELEME
// ==========================================

async function getAllUsers(req, res) {
  try {
    // Veritabanındaki kullanıcıların tamamını getiriyoruz.
    const users = await User.getAll();

    // Kullanıcı listesini frontend'e gönderiyoruz.
    return res.status(200).json({
      success: true,
      count: users.length,
      users: users
    });

  } catch (error) {
    console.error("Kullanıcı listeleme hatası:", error.message);

    return res.status(500).json({
      success: false,
      message: "Kullanıcılar listelenirken sunucu hatası oluştu."
    });
  }
}


// ==========================================
// 3. READ - ID İLE KULLANICI GETİRME
// ==========================================

async function getUserById(req, res) {
  try {
    // URL içerisinden kullanıcı ID'sini alıyoruz.
    const userId = Number(req.params.id);

    // ID'nin geçerli olup olmadığını kontrol ediyoruz.
    if (!Number.isSafeInteger(userId) || userId < 1) {
      return res.status(400).json({
        success: false,
        message: "Geçersiz kullanıcı ID."
      });
    }

    // İstenen kullanıcıyı veritabanından getiriyoruz.
    const user = await User.getById(userId);

    // Kullanıcı bulunamazsa 404 döndürüyoruz.
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "Kullanıcı bulunamadı."
      });
    }

    // Kullanıcı bilgilerini gönderiyoruz.
    return res.status(200).json({
      success: true,
      user: user
    });

  } catch (error) {
    console.error("Kullanıcı getirme hatası:", error.message);

    return res.status(500).json({
      success: false,
      message: "Kullanıcı bilgileri alınırken sunucu hatası oluştu."
    });
  }
}


// ==========================================
// 4. UPDATE - KULLANICI BİLGİLERİNİ GÜNCELLEME
// ==========================================

async function updateUser(req, res) {
  try {
    // URL içerisinden kullanıcı ID'sini alıyoruz.
    const userId = Number(req.params.id);

    // İstek içerisinden yeni kullanıcı bilgilerini alıyoruz.
    const { username, email, type } = req.body || {};

    // ID kontrolü yapıyoruz.
    if (!Number.isSafeInteger(userId) || userId < 1) {
      return res.status(400).json({
        success: false,
        message: "Geçersiz kullanıcı ID."
      });
    }

    // Zorunlu alanların kontrolünü yapıyoruz.
    if (
      typeof username !== "string" ||
      typeof email !== "string" ||
      typeof type !== "string" ||
      !username.trim() ||
      !email.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Kullanıcı adı, e-posta ve tür zorunludur."
      });
    }

    // Kullanıcı adı uzunluğunu kontrol ediyoruz.
    if (username.trim().length > 50) {
      return res.status(400).json({
        success: false,
        message: "Kullanıcı adı en fazla 50 karakter olabilir."
      });
    }

    // E-posta formatını kontrol ediyoruz.
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(email.trim())) {
      return res.status(400).json({
        success: false,
        message: "Geçerli bir e-posta adresi giriniz."
      });
    }

    // Kullanıcı türünün geçerli olup olmadığını kontrol ediyoruz.
    if (!allowedTypes.includes(type)) {
      return res.status(400).json({
        success: false,
        message: "Geçersiz kullanıcı türü."
      });
    }

    // Güncellenmek istenen kullanıcının varlığını kontrol ediyoruz.
    const existingUser = await User.getById(userId);

    if (!existingUser) {
      return res.status(404).json({
        success: false,
        message: "Kullanıcı bulunamadı."
      });
    }

    // Yönetici kendi hesabının rolünü bu işlemle değiştiremez.
    if (req.user.id === userId && type !== existingUser.type) {
      return res.status(403).json({
        success: false,
        message: "Kendi kullanıcı türünüzü değiştiremezsiniz."
      });
    }

    // Yeni e-posta başka bir kullanıcıya ait mi kontrol ediyoruz.
    const emailOwner = await User.getByEmail(email.trim());

    if (emailOwner && Number(emailOwner.id) !== userId) {
      return res.status(409).json({
        success: false,
        message: "Bu e-posta adresi başka bir kullanıcıya ait."
      });
    }

    // Kullanıcı bilgilerini güncelliyoruz.
    await User.update(
      userId,
      username.trim(),
      email.trim(),
      type
    );

    // Güncellenmiş kullanıcı bilgilerini tekrar getiriyoruz.
    const updatedUser = await User.getById(userId);

    return res.status(200).json({
      success: true,
      message: "Kullanıcı başarıyla güncellendi.",
      user: updatedUser
    });

  } catch (error) {
    // Veritabanında benzersiz e-posta hatasını yakalıyoruz.
    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        success: false,
        message: "Bu e-posta adresi zaten kayıtlı."
      });
    }

    console.error("Kullanıcı güncelleme hatası:", error.message);

    return res.status(500).json({
      success: false,
      message: "Kullanıcı güncellenirken sunucu hatası oluştu."
    });
  }
}


// ==========================================
// 5. DELETE - KULLANICI SİLME
// ==========================================

async function deleteUser(req, res) {
  try {
    // Silinmek istenen kullanıcının ID'sini alıyoruz.
    const userId = Number(req.params.id);

    // ID kontrolü yapıyoruz.
    if (!Number.isSafeInteger(userId) || userId < 1) {
      return res.status(400).json({
        success: false,
        message: "Geçersiz kullanıcı ID."
      });
    }

    // Kullanıcının kendisini silmesini engelliyoruz.
    if (req.user.id === userId) {
      return res.status(403).json({
        success: false,
        message: "Kendi hesabınızı silemezsiniz."
      });
    }

    // Silinecek kullanıcının varlığını kontrol ediyoruz.
    const user = await User.getById(userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "Kullanıcı bulunamadı."
      });
    }

    // Kullanıcıyı veritabanından siliyoruz.
    await User.delete(userId);

    // Silme işleminin başarılı olduğunu bildiriyoruz.
    return res.status(200).json({
      success: true,
      message: "Kullanıcı başarıyla silindi."
    });

  } catch (error) {
    console.error("Kullanıcı silme hatası:", error.message);

    return res.status(500).json({
      success: false,
      message: "Kullanıcı silinirken sunucu hatası oluştu."
    });
  }
}


// ==========================================
// FONKSİYONLARI DIŞARI AKTARMA
// ==========================================

module.exports = {
  createUser,
  getAllUsers,
  getUserById,
  updateUser,
  deleteUser
};
