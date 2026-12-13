
// Dashboard tasarım dosyasını içeri aktarıyoruz.
import "./Dashboard.css";

// Kullanıcı türlerinin Türkçe karşılıkları.
const roleLabels = {
  admin: "Yönetici",
  student: "Öğrenci",
  teacher: "Öğretmen",
  parent: "Veli"
};

// Dashboard sayfasını oluşturuyoruz.
function Dashboard({ user }) {

  return (
    <div className="dashboard-page">

      {/* Karşılama alanı */}
      <section className="dashboard-welcome">

        <h2>Hoş geldiniz, {user.username}!</h2>

        <p>
          Öğrenci Bilgi Sistemi kullanıcı paneline hoş geldiniz.
        </p>

      </section>

      {/* Kullanıcı bilgileri kartı */}
      <section className="profile-card">

        <div className="profile-header">

          {/* Kullanıcı ikonu */}
          <div className="profile-icon">

            <svg
              width="28"
              height="28"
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

          <h2>Kullanıcı Bilgileri</h2>

        </div>

        {/* Kullanıcının veritabanından gelen bilgileri */}
        <div className="profile-details">

          <div className="profile-item">
            <span>Kullanıcı ID</span>
            <strong>{user.id}</strong>
          </div>

          <div className="profile-item">
            <span>Kullanıcı adı</span>
            <strong>{user.username}</strong>
          </div>

          <div className="profile-item">
            <span>E-posta adresi</span>
            <strong>{user.email}</strong>
          </div>

          <div className="profile-item">

            <span>Hesap türü</span>

            <strong className="profile-role">
              {roleLabels[user.type] || "Kullanıcı"}
            </strong>

          </div>

        </div>

        {/* Oturum durumu */}
        <div className="session-status">

          <span className="status-dot"></span>

          Son oturum kontrolü başarılı

        </div>

      </section>

    </div>
  );
}

// Dashboard bileşenini dışarı aktarıyoruz.
export default Dashboard;
