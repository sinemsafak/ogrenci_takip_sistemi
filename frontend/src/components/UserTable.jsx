const roleLabels = {
  admin: "Yönetici",
  student: "Öğrenci",
  teacher: "Öğretmen",
  parent: "Veli"
};

function UserTable({
  users,
  currentUserId,
  onEdit,
  onDelete,
  busy
}) {

  // Kullanıcı bulunmadığında mesaj gösteriyoruz.
  if (users.length === 0) {
    return (
      <div className="users-empty">
        <h3>Kullanıcı bulunamadı</h3>
        <p>Arama veya filtreleme kriterlerini değiştiriniz.</p>
      </div>
    );
  }

  return (
    <div
      className="users-table-wrapper"
      role="region"
      aria-label="Kullanıcı listesi"
      tabIndex={0}
    >
      <table className="users-table">

        <thead>
          <tr>
            <th scope="col">ID</th>
            <th scope="col">Kullanıcı Adı</th>
            <th scope="col">E-posta Adresi</th>
            <th scope="col">Hesap Türü</th>
            <th scope="col">İşlemler</th>
          </tr>
        </thead>

        <tbody>

          {users.map((user) => (

            <tr key={user.id}>

              <td>
                <span className="users-id">
                  #{user.id}
                </span>
              </td>

              <td>
                <div className="users-name">

                  <div className="users-avatar">
                    {user.username.charAt(0).toUpperCase()}
                  </div>

                  <div className="users-name-info">

                    <strong>{user.username}</strong>

                    {user.id === currentUserId && (
                      <small>Mevcut hesabınız</small>
                    )}

                  </div>

                </div>
              </td>

              <td>
                <span className="users-email">
                  {user.email}
                </span>
              </td>

              <td>
                <span className={`users-role ${user.type}`}>
                  {roleLabels[user.type] || "Kullanıcı"}
                </span>
              </td>

              <td>
                <div className="users-row-actions">

                  {/* Modern düzenleme butonu */}
                  <button
                    type="button"
                    className="users-edit-button"
                    onClick={() => onEdit(user)}
                    disabled={busy}
                    title="Kullanıcıyı düzenle"
                    aria-label={`${user.username} düzenle`}
                  >
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="m16 3 5 5-12 12-6 1 1-6z" />
                      <path d="m13 6 5 5" />
                    </svg>
                  </button>

                  {/* Modern silme butonu */}
                  <button
                    type="button"
                    className="users-delete-button"
                    onClick={() => onDelete(user)}
                    disabled={
                      busy || user.id === currentUserId
                    }
                    title={
                      user.id === currentUserId
                        ? "Kendi hesabınızı silemezsiniz."
                        : "Kullanıcıyı sil"
                    }
                    aria-label={`${user.username} sil`}
                  >
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M3 6h18" />
                      <path d="M5 6l1 15h12l1-15" />
                      <path d="M9 6V3h6v3" />
                      <path d="M10 10v7M14 10v7" />
                    </svg>
                  </button>

                </div>
              </td>

            </tr>

          ))}

        </tbody>

      </table>
    </div>
  );
}

export default UserTable;