
// Kullanıcı türlerinin Türkçe karşılıkları.
const roleLabels = {
  admin: "Yönetici",
  student: "Öğrenci",
  teacher: "Öğretmen",
  parent: "Veli"
};

// Kullanıcı tablosu bileşenini oluşturuyoruz.
function UserTable({ users }) {

  // Gösterilecek kullanıcı bulunmuyorsa mesaj gösteriyoruz.
  if (users.length === 0) {

    return (
      <div className="users-empty">

        <svg
          width="48"
          height="48"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <circle cx="12" cy="8" r="4" />
          <path d="M4 21v-2a8 8 0 0 1 16 0v2" />
        </svg>

        <h3>Kullanıcı bulunamadı</h3>

        <p>
          Arama veya filtreleme kriterlerinizi değiştiriniz.
        </p>

      </div>
    );

  }

  return (

    // Mobil cihazlarda tablonun yatay kaydırılmasını sağlıyoruz.
    <div
      className="users-table-wrapper"
      role="region"
      aria-label="Kullanıcı listesi"
      tabIndex={0}
    >

      <table className="users-table">

        {/* Tablo başlıkları */}
        <thead>

          <tr>
            <th scope="col">ID</th>
            <th scope="col">Kullanıcı Adı</th>
            <th scope="col">E-posta Adresi</th>
            <th scope="col">Hesap Türü</th>
          </tr>

        </thead>

        {/* Veritabanından gelen kullanıcılar */}
        <tbody>

          {users.map((user) => (

            <tr key={user.id}>

              {/* Kullanıcı ID bilgisi */}
              <td>
                <span className="users-id">
                  #{user.id}
                </span>
              </td>

              {/* Kullanıcı adı ve profil simgesi */}
              <td>

                <div className="users-name">

                  <div
                    className="users-avatar"
                    aria-hidden="true"
                  >
                    {user.username.charAt(0).toUpperCase()}
                  </div>

                  <strong>{user.username}</strong>

                </div>

              </td>

              {/* Kullanıcının e-posta adresi */}
              <td>
                <span className="users-email">
                  {user.email}
                </span>
              </td>

              {/* Kullanıcının hesap türü */}
              <td>

                <span
                  className={`users-role ${user.type}`}
                >
                  {roleLabels[user.type] || "Kullanıcı"}
                </span>

              </td>

            </tr>

          ))}

        </tbody>

      </table>

    </div>

  );

}

// UserTable bileşenini dışarı aktarıyoruz.
export default UserTable;
