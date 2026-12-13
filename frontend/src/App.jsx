
// React özelliklerini içeri aktarıyoruz.
import { useState, useEffect } from "react";

// Uygulama sayfalarını içeri aktarıyoruz.
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Users from "./pages/Users";

// Ortak sayfa iskeletini içeri aktarıyoruz.
import MainLayout from "./layouts/MainLayout";

// Kimlik doğrulama fonksiyonlarını içeri aktarıyoruz.
import {
  getCurrentUser,
  logoutUser
} from "./services/authService";

// Genel durum ekranlarının CSS dosyası.
import "./App.css";

function App() {

  // Giriş yapan kullanıcının bilgileri.
  const [user, setUser] = useState(null);

  // İlk oturum kontrolünün yüklenme durumu.
  const [loading, setLoading] = useState(true);

  // Bağlantı hatası mesajı.
  const [error, setError] = useState("");

  // Oturum kontrolünü tekrar başlatmak için sayaç.
  const [retryCount, setRetryCount] = useState(0);

  // Oturumun sona erdiğini belirten mesaj.
  const [sessionMessage, setSessionMessage] = useState("");

  // Kullanıcının görüntülediği aktif sayfa.
  const [activePage, setActivePage] = useState("dashboard");

  // Kullanıcının giriş yapıp yapmadığını belirliyoruz.
  const isAuthenticated = Boolean(user);


  // ==========================================
  // İLK OTURUM KONTROLÜ
  // ==========================================

  useEffect(() => {

    let cancelled = false;

    async function checkSession() {

      try {

        const currentUser = await getCurrentUser();

        if (!cancelled) {

          setUser(currentUser);
          setError("");

          // Yönetici olmayan kullanıcıların
          // kullanıcı yönetimine erişimini engelliyoruz.
          if (currentUser?.type !== "admin") {

            setActivePage((previousPage) =>
              previousPage === "users"
                ? "dashboard"
                : previousPage
            );

          }

        }

      } catch (error) {

        if (!cancelled) {
          setUser(null);
          setError(error.message);
        }

      } finally {

        if (!cancelled) {
          setLoading(false);
        }

      }

    }

    checkSession();

    return () => {
      cancelled = true;
    };

  }, [retryCount]);


  // ==========================================
  // OTOMATİK OTURUM KONTROLÜ
  // ==========================================

  useEffect(() => {

    // Giriş yapılmamışsa kontrol başlatmıyoruz.
    if (!isAuthenticated) {
      return;
    }

    let cancelled = false;
    let checking = false;

    async function validateSession() {

      // Aynı anda birden fazla kontrol yapılmasını engelliyoruz.
      if (cancelled || checking) {
        return;
      }

      checking = true;

      try {

        // Backend üzerinden JWT oturumunu kontrol ediyoruz.
        const currentUser = await getCurrentUser();

        if (cancelled) {
          return;
        }

        // Oturum geçersizse giriş ekranına dönüyoruz.
        if (!currentUser) {

          setUser(null);
          setActivePage("dashboard");

          setSessionMessage(
            "Oturumunuz sona erdi. Lütfen tekrar giriş yapınız."
          );

        } else {

          // Kullanıcı bilgilerini güncelliyoruz.
          setUser(currentUser);

          // Yönetici yetkisi kaldırılmışsa
          // kullanıcılar sayfasına erişimi engelliyoruz.
          if (currentUser.type !== "admin") {

            setActivePage((previousPage) =>
              previousPage === "users"
                ? "dashboard"
                : previousPage
            );

          }

        }

      } catch (error) {

        // Bağlantı hatasında hata ekranını gösteriyoruz.
        if (!cancelled) {
          setUser(null);
          setError(error.message);
        }

      } finally {

        checking = false;

      }

    }

    // Her 30 saniyede bir oturum kontrolü yapıyoruz.
    const intervalId = setInterval(
      validateSession,
      30000
    );

    // Kullanıcı sekmeye geri döndüğünde oturumu kontrol ediyoruz.
    function handleVisibilityChange() {

      if (document.visibilityState === "visible") {
        validateSession();
      }

    }

    document.addEventListener(
      "visibilitychange",
      handleVisibilityChange
    );

    // Oturum kapandığında zamanlayıcıyı temizliyoruz.
    return () => {

      cancelled = true;

      clearInterval(intervalId);

      document.removeEventListener(
        "visibilitychange",
        handleVisibilityChange
      );

    };

  }, [isAuthenticated]);


  // ==========================================
  // GİRİŞ İŞLEMİ
  // ==========================================

  async function handleLogin() {

    // Başarılı giriş sonrasında oturumu doğruluyoruz.
    const currentUser = await getCurrentUser();

    if (!currentUser) {

      throw new Error(
        "Oturum oluşturulamadı. Lütfen tekrar giriş yapınız."
      );

    }

    setUser(currentUser);
    setError("");
    setSessionMessage("");

    // Her yeni girişte Dashboard sayfasını açıyoruz.
    setActivePage("dashboard");

  }


  // ==========================================
  // ÇIKIŞ İŞLEMİ
  // ==========================================

  async function handleLogout() {

    // Backend üzerinden JWT Cookie bilgisini temizliyoruz.
    await logoutUser();

    // Kullanıcı bilgilerini sıfırlıyoruz.
    setUser(null);
    setError("");
    setSessionMessage("");
    setActivePage("dashboard");

  }


  // ==========================================
  // BAĞLANTI HATASINDA TEKRAR DENE
  // ==========================================

  function handleRetry() {

    setError("");
    setLoading(true);

    setRetryCount(
      (previousCount) => previousCount + 1
    );

  }


  // ==========================================
  // SAYFA GEÇİŞLERİ
  // ==========================================

  function handleNavigate(page) {

    // Geçerli sayfaları belirliyoruz.
    const allowedPages = [
      "dashboard",
      "users",
      "settings"
    ];

    // Giriş yapılmamışsa veya sayfa geçersizse
    // işlem yapmıyoruz.
    if (!user || !allowedPages.includes(page)) {
      return;
    }

    // Kullanıcı yönetimine yalnızca admin erişebilir.
    if (page === "users" && user.type !== "admin") {
      return;
    }

    // Aktif sayfayı değiştiriyoruz.
    setActivePage(page);

  }


  // ==========================================
  // AKTİF SAYFANIN İÇERİĞİ
  // ==========================================

  function renderPage() {

    switch (activePage) {

      // Kullanıcı yönetimi sayfası.
      case "users":

        // Kullanıcı yönetimine yalnızca yönetici erişebilir.
        if (user.type !== "admin") {
          return <Dashboard user={user} />;
        }

        // Gerçek kullanıcı yönetimi sayfasını gösteriyoruz.
        return <Users />;


      // Ayarlar sayfası.
      case "settings":

        // Ayarlar sayfası sonraki aşamada geliştirilecek.
        return (
          <section className="profile-card">

            <h2>Hesap Ayarları</h2>

            <p>
              Kullanıcı bilgileri ve şifre değiştirme
              işlemleri burada yer alacaktır.
            </p>

          </section>
        );


      // Dashboard sayfası.
      case "dashboard":
      default:

        return <Dashboard user={user} />;

    }

  }


  // ==========================================
  // YÜKLENME EKRANI
  // ==========================================

  if (loading) {

    return (
      <main className="app-status-page">

        <section
          className="app-status-card"
          role="status"
        >

          <div className="loading-spinner"></div>

          <h2>Oturum kontrol ediliyor...</h2>

          <p>Lütfen bekleyiniz.</p>

        </section>

      </main>
    );

  }


  // ==========================================
  // BAĞLANTI HATASI EKRANI
  // ==========================================

  if (error) {

    return (
      <main className="app-status-page">

        <section className="app-status-card">

          <h2>Bağlantı Hatası</h2>

          <p role="alert">{error}</p>

          <button
            type="button"
            className="retry-button"
            onClick={handleRetry}
          >
            Tekrar Dene
          </button>

        </section>

      </main>
    );

  }


  // ==========================================
  // GİRİŞ YAPILMIŞSA YÖNETİM PANELİ
  // ==========================================

  if (user) {

    return (
      <MainLayout
        user={user}
        activePage={activePage}
        onNavigate={handleNavigate}
        onLogout={handleLogout}
      >

        {/* Seçilen sayfanın içeriğini gösteriyoruz. */}
        {renderPage()}

      </MainLayout>
    );

  }


  // ==========================================
  // GİRİŞ YAPILMAMIŞSA LOGIN EKRANI
  // ==========================================

  return (
    <>

      {/* Oturum sona erdiğinde mesaj gösteriyoruz. */}
      {sessionMessage && (

        <div
          className="session-message"
          role="alert"
        >
          {sessionMessage}
        </div>

      )}

      {/* Giriş sayfasını gösteriyoruz. */}
      <Login onLogin={handleLogin} />

    </>
  );

}

// App bileşenini dışarı aktarıyoruz.
export default App;
