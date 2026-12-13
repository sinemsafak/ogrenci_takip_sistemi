
// React özelliklerini içeri aktarıyoruz.
import { useState, useEffect } from "react";

// Kullanıcı listeleme API fonksiyonunu içeri aktarıyoruz.
import { getAllUsers } from "../services/userService";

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

  // Veritabanından gelen kullanıcı listesini tutuyoruz.
  const [users, setUsers] = useState([]);

  // Yüklenme durumunu tutuyoruz.
  const [loading, setLoading] = useState(true);

  // Hata mesajını tutuyoruz.
  const [error, setError] = useState("");

  // İstatistikleri yeniden yüklemek için sayaç.
  const [retryCount, setRetryCount] = useState(0);

  // Kullanıcının yönetici olup olmadığını kontrol ediyoruz.
  const isAdmin = user.type === "admin";

  // Dashboard açıldığında kullanıcıları getiriyoruz.
  useEffect(() => {

    // Yönetici olmayan kullanıcılar API isteği göndermez.
    if (!isAdmin) {
      return;
    }

    let cancelled = false;

    async function loadUsers() {

      try {

        // Backend üzerinden kullanıcıları getiriyoruz.
        const data = await getAllUsers();

        if (!cancelled) {
          setUsers(data);
          setError("");
        }

      } catch (error) {

        if (!cancelled) {
          setError(error.message);
        }

      } finally {

        if (!cancelled) {
          setLoading(false);
        }

      }

    }

    loadUsers();

    // Sayfa kapandığında eski isteklerin state'i
    // değiştirmesini engelliyoruz.
    return () => {
      cancelled = true;
    };

  }, [isAdmin, retryCount]);

  // Kullanıcı türlerine göre sayıları hesaplıyoruz.
  const totalUsers = users.length;

  const studentCount = users.filter(
    (item) => item.type === "student"
  ).length;

  const teacherCount = users.filter(
    (item) => item.type === "teacher"
  ).length;

  const parentCount = users.filter(
    (item) => item.type === "parent"
  ).length;

  const adminCount = users.filter(
    (item) => item.type === "admin"
  ).length;

  // İstatistik kartlarının bilgilerini hazırlıyoruz.
  const statistics = [
    {
      id: "total",
      title: "Toplam Kullanıcı",
      count: totalUsers,
      icon: "users"
    },
    {
      id: "student",
      title: "Öğrenciler",
      count: studentCount,
      icon: "student"
    },
    {
      id: "teacher",
      title: "Öğretmenler",
      count: teacherCount,
      icon: "teacher"
    },
    {
      id: "parent",
      title: "Veliler",
      count: parentCount,
      icon: "users"
    },
    {
      id: "admin",
      title: "Yöneticiler",
      count: adminCount,
      icon: "admin"
    }
  ];

  // Kullanıcı türlerinin dağılımını hazırlıyoruz.
  const distribution = [
    {
      id: "student",
      label: "Öğrenci",
      count: studentCount
    },
    {
      id: "teacher",
      label: "Öğretmen",
      count: teacherCount
    },
    {
      id: "parent",
      label: "Veli",
      count: parentCount
    },
    {
      id: "admin",
      label: "Yönetici",
      count: adminCount
    }
  ];

  // Kullanıcı sayısının yüzdelik oranını hesaplıyoruz.
  function getPercentage(count) {

    if (totalUsers === 0) {
      return 0;
    }

    return (count / totalUsers) * 100;

  }

  // İstatistikleri yeniden yükleme fonksiyonu.
  function handleRefresh() {

    setLoading(true);
    setError("");

    setRetryCount(
      (previousCount) => previousCount + 1
    );

  }

  // Harici kütüphane kullanmadan SVG ikonları oluşturuyoruz.
  function renderIcon(icon) {

    return (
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

        {icon === "users" && (
          <>
            <circle cx="9" cy="8" r="3" />
            <path d="M3 21v-3a6 6 0 0 1 12 0v3" />
            <path d="M16 5a3 3 0 0 1 0 6" />
            <path d="M18 14a5 5 0 0 1 3 5v2" />
          </>
        )}

        {icon === "student" && (
          <>
            <path d="M2 10l10-5 10 5-10 5-10-5z" />
            <path d="M6 12v5c3 3 9 3 12 0v-5" />
            <path d="M22 10v6" />
          </>
        )}

        {icon === "teacher" && (
          <>
            <path d="M12 7c-3-3-7-3-10-2v14c4-1 7 0 10 2" />
            <path d="M12 7c3-3 7-3 10-2v14c-4-1-7 0-10 2" />
            <path d="M12 7v14" />
          </>
        )}

        {icon === "admin" && (
          <>
            <path d="M12 2l9 4v6c0 5-4 9-9 10-5-1-9-5-9-10V6l9-4z" />
            <path d="m8 12 3 3 5-6" />
          </>
        )}

      </svg>
    );

  }

  return (
    <div className="dashboard-page">

      {/* Karşılama alanı */}
      <section className="dashboard-welcome">

        <h2>Hoş geldiniz, {user.username}!</h2>

        <p>
          Öğrenci Bilgi Sistemi kullanıcı paneline hoş geldiniz.
        </p>

      </section>

      {/* İstatistikleri yalnızca yönetici görebilir. */}
      {isAdmin && (

        <section className="statistics-section">

          <div className="statistics-header">

            <div>
              <h2>Sistem İstatistikleri</h2>
              <p>Güncel kullanıcı sayılarını görüntüleyin.</p>
            </div>

            <button
              type="button"
              className="statistics-refresh"
              onClick={handleRefresh}
              disabled={loading}
            >
              {loading ? "Yükleniyor..." : "Yenile"}
            </button>

          </div>

          {/* Yüklenme mesajı */}
          {loading && (
            <div className="statistics-loading" role="status">
              Kullanıcı istatistikleri yükleniyor...
            </div>
          )}

          {/* Hata mesajı */}
          {!loading && error && (
            <div className="statistics-error" role="alert">
              {error}
            </div>
          )}

          {/* Başarılı API isteğinden sonra kartları gösteriyoruz. */}
          {!loading && !error && (

            <>

              <div className="statistics-grid">

                {statistics.map((item) => (

                  <article
                    key={item.id}
                    className={`statistics-card ${item.id}`}
                  >

                    <div className={`statistics-icon ${item.id}`}>
                      {renderIcon(item.icon)}
                    </div>

                    <div className="statistics-info">

                      <span>{item.title}</span>

                      <strong>{item.count}</strong>

                    </div>

                  </article>

                ))}

              </div>

              {/* Kullanıcı türlerinin dağılımı */}
              <section className="distribution-card">

                <h2>Kullanıcı Dağılımı</h2>

                <p>
                  Sistemdeki kullanıcıların hesap türlerine göre dağılımı.
                </p>

                {totalUsers > 0 ? (

                  <div
                    className="distribution-bar"
                    aria-hidden="true"
                  >

                    {distribution.map((item) => (

                      <div
                        key={item.id}
                        className={`distribution-segment ${item.id}`}
                        style={{
                          width: `${getPercentage(item.count)}%`
                        }}
                      />

                    ))}

                  </div>

                ) : (

                  <p>Henüz kullanıcı bulunmuyor.</p>

                )}

                <div className="distribution-legend">

                  {distribution.map((item) => (

                    <div
                      key={item.id}
                      className="distribution-item"
                    >

                      <span
                        className={`distribution-dot ${item.id}`}
                      />

                      <span>{item.label}</span>

                      <strong>
                        {item.count} (%{getPercentage(item.count).toFixed(1)})
                      </strong>

                    </div>

                  ))}

                </div>

              </section>

            </>

          )}

        </section>

      )}

      {/* Bütün kullanıcıların görebileceği profil kartı */}
      <section className="profile-card">

        <div className="profile-header">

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
