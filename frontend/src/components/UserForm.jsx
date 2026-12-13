
import { useState } from "react";

// Kullanıcı ekleme ve düzenleme formu.
function UserForm({
  user,
  currentUserId,
  onSubmit,
  onCancel
}) {

  // Düzenleme modunda olup olmadığımızı belirliyoruz.
  const isEditing = Boolean(user);

  const isSelf = user?.id === currentUserId;

  // Form bilgilerini tutuyoruz.
  const [username, setUsername] = useState(
    user?.username || ""
  );

  const [email, setEmail] = useState(
    user?.email || ""
  );

  const [password, setPassword] = useState("");

  const [type, setType] = useState(
    user?.type || "student"
  );

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Form gönderildiğinde çalışacak fonksiyon.
  async function handleSubmit(event) {

    event.preventDefault();

    if (loading) return;

    setError("");

    // Zorunlu alanları kontrol ediyoruz.
    if (!username.trim() || !email.trim()) {
      setError("Lütfen bütün zorunlu alanları doldurunuz.");
      return;
    }

    if (username.trim().length > 50) {
      setError("Kullanıcı adı en fazla 50 karakter olabilir.");
      return;
    }

    // E-posta adresini doğruluyoruz.
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(email.trim())) {
      setError("Geçerli bir e-posta adresi giriniz.");
      return;
    }

    if (email.trim().length > 255) {
      setError("E-posta adresi çok uzun.");
      return;
    }

    // Yeni kullanıcı oluşturuluyorsa şifreyi kontrol ediyoruz.
    if (!isEditing && password.length < 8) {
      setError("Şifre en az 8 karakter olmalıdır.");
      return;
    }

    // bcrypt için şifre uzunluğunu kontrol ediyoruz.
    if (!isEditing &&
        new TextEncoder().encode(password).length > 72) {
      setError("Şifre en fazla 72 bayt olabilir.");
      return;
    }

    // Backend'e gönderilecek kullanıcı bilgileri.
    const userData = {
      username: username.trim(),
      email: email.trim(),
      type
    };

    // Şifre yalnızca yeni kullanıcı oluşturulurken gönderilir.
    if (!isEditing) {
      userData.password = password;
    }

    setLoading(true);

    try {

      await onSubmit(userData);

    } catch (error) {

      setError(error.message);

    } finally {

      setLoading(false);

    }

  }

  return (
    <section
      className="user-form-card"
      aria-labelledby="user-form-title"
    >

      <div className="user-form-header">

        <div>

          <h2 id="user-form-title">
            {isEditing
              ? "Kullanıcı Düzenle"
              : "Yeni Kullanıcı Ekle"}
          </h2>

          <p>
            {isEditing
              ? "Kullanıcı bilgilerini güncelleyin."
              : "Sisteme yeni bir kullanıcı kaydedin."}
          </p>

        </div>

        <button
          type="button"
          className="user-close-button"
          onClick={onCancel}
          disabled={loading}
          aria-label="Formu kapat"
        >
          ×
        </button>

      </div>

      <form
        className="user-form"
        onSubmit={handleSubmit}
        noValidate
        aria-busy={loading}
      >

        {/* Kullanıcı adı */}
        <div className="user-form-group">

          <label htmlFor="form-username">
            Kullanıcı Adı
          </label>

          <input
            id="form-username"
            type="text"
            value={username}
            maxLength={50}
            placeholder="Kullanıcı adını giriniz"
            onChange={(event) =>
              setUsername(event.target.value)
            }
            disabled={loading}
            required
          />

        </div>

        {/* E-posta adresi */}
        <div className="user-form-group">

          <label htmlFor="form-email">
            E-posta Adresi
          </label>

          <input
            id="form-email"
            type="email"
            value={email}
            maxLength={255}
            placeholder="ornek@example.com"
            onChange={(event) =>
              setEmail(event.target.value)
            }
            disabled={loading}
            required
          />

        </div>

        {/* Şifre alanı yalnızca ekleme işleminde görünür. */}
        {!isEditing && (

          <div className="user-form-group">

            <label htmlFor="form-password">
              Şifre
            </label>

            <div className="user-password-wrapper">

              <input
                id="form-password"
                type={showPassword ? "text" : "password"}
                value={password}
                placeholder="En az 8 karakter"
                autoComplete="new-password"
                onChange={(event) =>
                  setPassword(event.target.value)
                }
                disabled={loading}
                required
              />

              <button
                type="button"
                className="user-password-toggle"
                onClick={() =>
                  setShowPassword(!showPassword)
                }
                disabled={loading}
              >
                {showPassword ? "Gizle" : "Göster"}
              </button>

            </div>

          </div>

        )}

        {/* Kullanıcı türü */}
        <div className="user-form-group">

          <label htmlFor="form-type">
            Hesap Türü
          </label>

          <select
            id="form-type"
            value={type}
            onChange={(event) =>
              setType(event.target.value)
            }
            disabled={loading || isSelf}
          >

            <option value="student">Öğrenci</option>
            <option value="teacher">Öğretmen</option>
            <option value="parent">Veli</option>
            <option value="admin">Yönetici</option>

          </select>

          {isSelf && (
            <small>
              Kendi hesap türünüzü değiştiremezsiniz.
            </small>
          )}

        </div>

        {/* Hata mesajı */}
        {error && (
          <div className="user-form-error" role="alert">
            {error}
          </div>
        )}

        {/* Form butonları */}
        <div className="user-form-actions">

          <button
            type="button"
            className="users-secondary-button"
            onClick={onCancel}
            disabled={loading}
          >
            İptal
          </button>

          <button
            type="submit"
            className="users-primary-button"
            disabled={loading}
          >
            {loading
              ? "Kaydediliyor..."
              : isEditing
                ? "Değişiklikleri Kaydet"
                : "Kullanıcı Ekle"}
          </button>

        </div>

      </form>

    </section>
  );

}

export default UserForm;
