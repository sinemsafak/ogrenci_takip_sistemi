
// Sidebar tasarım dosyasını içeri aktarıyoruz.
import "./Sidebar.css";

// Kullanıcı türlerinin Türkçe karşılıklarını belirliyoruz.
const roleLabels = {
  admin: "Yönetici",
  student: "Öğrenci",
  teacher: "Öğretmen",
  parent: "Veli"
};

// Sol menü bileşenimizi oluşturuyoruz.
function Sidebar({ user, activePage, onNavigate }) {

  // Bütün kullanıcıların erişebileceği menüler.
  const menuItems = [
    {
      id: "dashboard",
      label: "Dashboard",
      icon: "dashboard"
    }
  ];

  // Kullanıcı yönetimi menüsünü yalnızca admin görebilir.
  if (user.type === "admin") {
    menuItems.push({
      id: "users",
      label: "Kullanıcılar",
      icon: "users"
    });
  }

  // Ayarlar menüsünü bütün kullanıcılar görebilir.
  menuItems.push({
    id: "settings",
    label: "Ayarlar",
    icon: "settings"
  });

  // Harici kütüphane kullanmadan SVG ikonları oluşturuyoruz.
  function renderIcon(icon) {
    return (
      <svg
        width="22"
        height="22"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        {icon === "dashboard" && (
          <>
            <rect x="3" y="3" width="7" height="7" rx="1" />
            <rect x="14" y="3" width="7" height="7" rx="1" />
            <rect x="3" y="14" width="7" height="7" rx="1" />
            <rect x="14" y="14" width="7" height="7" rx="1" />
          </>
        )}

        {icon === "users" && (
          <>
            <circle cx="9" cy="8" r="3" />
            <path d="M3 21v-3a6 6 0 0 1 12 0v3" />
            <path d="M16 5a3 3 0 0 1 0 6" />
            <path d="M18 14a5 5 0 0 1 3 5v2" />
          </>
        )}

        {icon === "settings" && (
          <>
            <circle cx="12" cy="12" r="3" />
            <path d="M12 2v3M12 19v3" />
            <path d="M2 12h3M19 12h3" />
            <path d="m5 5 2 2m10 10 2 2" />
            <path d="m5 19 2-2M17 7l2-2" />
            <circle cx="12" cy="12" r="8" />
          </>
        )}
      </svg>
    );
  }

  return (
    <aside className="sidebar">

      {/* Sistem başlığı */}
      <div className="sidebar-brand">

        <svg
          width="34"
          height="34"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M2 10l10-5 10 5-10 5-10-5z" />
          <path d="M6 12v5c3 3 9 3 12 0v-5" />
          <path d="M22 10v6" />
        </svg>

        <span>Öğrenci Bilgi Sistemi</span>

      </div>

      {/* Menü başlığı */}
      <div className="sidebar-menu-title">
        ANA MENÜ
      </div>

      {/* Sayfa geçiş butonları */}
      <nav className="sidebar-nav" aria-label="Ana menü">

        {menuItems.map((item) => (

          <button
            key={item.id}
            type="button"
            className={
              activePage === item.id
                ? "sidebar-link active"
                : "sidebar-link"
            }
            aria-current={
              activePage === item.id ? "page" : undefined
            }
            onClick={() => onNavigate(item.id)}
          >

            {renderIcon(item.icon)}

            <span>{item.label}</span>

          </button>

        ))}

      </nav>

      {/* Giriş yapan kullanıcının bilgileri */}
      <div className="sidebar-user">

        <div className="sidebar-avatar">
          {user.username.charAt(0).toUpperCase()}
        </div>

        <div className="sidebar-user-info">

          <strong>{user.username}</strong>

          <span>
            {roleLabels[user.type] || "Kullanıcı"}
          </span>

        </div>

      </div>

    </aside>
  );
}

// Sidebar bileşenini dışarı aktarıyoruz.
export default Sidebar;
