
// Express yönlendirme sistemini içeri aktarıyoruz.
const express = require("express");

// Kullanıcı işlemlerini gerçekleştiren Controller fonksiyonlarını alıyoruz.
const {
  createUser,
  getAllUsers,
  getUserById,
  updateUser,
  deleteUser
} = require("../controllers/userController");

// Kullanıcının giriş yapıp yapmadığını kontrol ediyoruz.
const authMiddleware = require("../middlewares/authMiddleware");

// Kullanıcının admin yetkisine sahip olup olmadığını kontrol ediyoruz.
const roleMiddleware = require("../middlewares/roleMiddleware");

// Express Router oluşturuyoruz.
const router = express.Router();


// ==========================================
// KİMLİK DOĞRULAMA VE YETKİ KONTROLÜ
// ==========================================

// Bu rotaların tamamına erişmek için giriş yapılmış olmalı
// ve kullanıcının türü admin olmalıdır.
router.use(authMiddleware, roleMiddleware("admin"));


// ==========================================
// 1. READ - TÜM KULLANICILARI LİSTELE
// ==========================================

// GET /api/users
router.get("/", getAllUsers);


// ==========================================
// 2. CREATE - YENİ KULLANICI EKLE
// ==========================================

// POST /api/users
router.post("/", createUser);


// ==========================================
// 3. READ - ID İLE KULLANICI GETİR
// ==========================================

// GET /api/users/:id
router.get("/:id", getUserById);


// ==========================================
// 4. UPDATE - KULLANICI BİLGİLERİNİ GÜNCELLE
// ==========================================

// PUT /api/users/:id
router.put("/:id", updateUser);


// ==========================================
// 5. DELETE - KULLANICI SİL
// ==========================================

// DELETE /api/users/:id
router.delete("/:id", deleteUser);


// Router dosyasını diğer dosyalarda kullanabilmek için dışarı aktarıyoruz.
module.exports = router;
