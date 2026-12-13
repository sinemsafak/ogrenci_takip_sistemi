
// Sol menü bileşenini içeri aktarıyoruz.
import Sidebar from "../components/Sidebar";

// Üst menü bileşenini içeri aktarıyoruz.
import Header from "../components/Header";

// Layout tasarım dosyasını içeri aktarıyoruz.
import "./MainLayout.css";

// Uygulamanın ortak sayfa iskeletini oluşturuyoruz.
function MainLayout({
  user,
  activePage,
  onNavigate,
  onLogout,
  children
}) {

  return (
    <div className="main-layout">

      {/* Sol menü alanı */}
      <Sidebar
        user={user}
        activePage={activePage}
        onNavigate={onNavigate}
      />

      {/* Uygulamanın sağ tarafındaki ana alan */}
      <div className="main-layout-body">

        {/* Üst menü alanı */}
        <Header
          user={user}
          activePage={activePage}
          onLogout={onLogout}
        />

        {/* Seçilen sayfanın içeriği */}
        <main className="main-layout-content">

          {children}

        </main>

        {/* Sayfanın alt bilgi alanı */}
        <footer className="main-layout-footer">

          <p>
            Öğrenci Bilgi Sistemi © {new Date().getFullYear()}
          </p>

          <span>Tüm hakları saklıdır.</span>

        </footer>

      </div>

    </div>
  );
}

// MainLayout bileşenini dışarı aktarıyoruz.
export default MainLayout;
