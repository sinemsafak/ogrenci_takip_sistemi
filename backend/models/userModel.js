
// MySQL veritabanı bağlantımızı içeri aktarıyoruz.
const db = require("../config/db");

// Kullanıcı modelimizi oluşturuyoruz.
const User = {

  // 1. READ: Sistemdeki bütün kullanıcıları getirir.
  async getAll() {
    const [users] = await db.execute(
      "SELECT id, username, email, type FROM users ORDER BY id DESC"
    );

    return users;
  },

  // 2. READ: ID numarasına göre kullanıcı getirir.
  async getById(id) {
    const [users] = await db.execute(
      "SELECT id, username, email, type FROM users WHERE id = ?",
      [id]
    );

    return users[0] || null;
  },

  // 3. READ: E-posta adresine göre kullanıcı getirir.
  // Şifre hash'i sadece kimlik doğrulama işlemi için alınır.
  async getByEmail(email) {
    const [users] = await db.execute(
      "SELECT id, username, email, password, type FROM users WHERE email = ? LIMIT 1",
      [email]
    );

    return users[0] || null;
  },

  // 4. CREATE: Yeni kullanıcı oluşturur.
  // password alanına düz şifre değil, bcrypt hash'i gönderilmelidir.
  async create(username, email, password, type) {
    const [result] = await db.execute(
      "INSERT INTO users (username, email, password, type) VALUES (?, ?, ?, ?)",
      [username, email, password, type]
    );

    return result.insertId;
  },

  // 5. UPDATE: Kullanıcının bilgilerini günceller.
  async update(id, username, email, type) {
    const [result] = await db.execute(
      "UPDATE users SET username = ?, email = ?, type = ? WHERE id = ?",
      [username, email, type, id]
    );

    return result.affectedRows;
  },

  // 6. DELETE: Kullanıcıyı veritabanından siler.
  async delete(id) {
    const [result] = await db.execute(
      "DELETE FROM users WHERE id = ?",
      [id]
    );

    return result.affectedRows;
  }

};

// Kullanıcı modelini diğer dosyalarda kullanabilmek için dışarı aktarıyoruz.
module.exports = User;
