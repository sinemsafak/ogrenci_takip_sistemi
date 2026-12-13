
// React state özelliğini içeri aktarıyoruz.
import { useState } from "react";

// Header tasarım dosyasını içeri aktarıyoruz.
import "./Header.css";

// Kullanıcı türlerinin Türkçe karşılıkları.
const roleLabels = {
  admin: "Yönetici",
  student: "Öğrenci",
  teacher: "Öğretmen",
  parent: "Veli"
};

// Sayfa başlıklarını belirliyoruz.
const pageTitles = {
  dashboard: "Dashboard",
  users: "Kullanıcı Yönetimi",
  settings: "Ayarlar"
};

// Header bileşenimizi oluşturuyoruz.
function Header({ user, activePage, onLogout }) {

  // Çıkış işleminin devam edip etmediğini tutuyoruz.
  const [loading, setLoading] = useState(false);

  // Hata mesajlarını tutuyoruz.
  const [error, setError] = useState("");

  // Kullanıcı çıkış yapmak istediğinde çalışacak fonksiyon.
  async function handleLogout() {

    // Aynı anda birden fazla çıkış isteğini engelliyoruz.
    if (loading) return;

    setLoading(true);
    setError("");

    try {

      // App bileşeninden gelen çıkış fonksiyonunu çalıştırıyoruz.
      await onLogout();

    } catch (error) {

      // Çıkış işlemi başarısız olursa hata gösteriyoruz.
      setError(error.message);

    } finally {

      setLoading(false);

    }
  }

  return (
    <header className="main-header">

      <div className="header-content">

        {/* Aktif sayfanın başlığı */}
        <div className="header-title">

          <h1>
            {pageTitles[activePage] || "Dashboard"}
          </h1>

          <p>Öğrenci Bilgi Sistemi</p>

        </div>

        {/* Kullanıcı bilgileri ve çıkış butonu */}
        <div className="header-actions">

          <div className="header-user">

            {/* Kullanıcı ikonu */}
            <div className="header-avatar">

              <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <circle cx="12" cy="8" r="4" />
                <path d="M4 21v-2a8 8 0 0 1 16 0v2" />
              </svg>

            </div>

            {/* Kullanıcı adı ve türü */}
            <div className="header-user-info">

              <strong>{user.username}</strong>

              <span>
                {roleLabels[user.type] || "Kullanıcı"}
              </span>

            </div>

          </div>

          {/* Çıkış yap butonu */}
          <button
            type="button"
            className="header-logout-button"
            onClick={handleLogout}
            disabled={loading}
          >

            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M10 17l5-5-5-5" />
              <path d="M15 12H3" />
              <path d="M14 3h5a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-5" />
            </svg>

            <span>
              {loading ? "Çıkış yapılıyor..." : "Çıkış Yap"}
            </span>

          </button>

        </div>

      </div>

      {/* Çıkış sırasında oluşabilecek hata mesajı */}
      {error && (
        <div className="header-error" role="alert">
          {error}
        </div>
      )}

    </header>
  );
}

// Header bileşenini dışarı aktarıyoruz.
export default Header;
