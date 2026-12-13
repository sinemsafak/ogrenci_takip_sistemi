
// React özelliklerini içeri aktarıyoruz.
import { useState, useEffect } from "react";

// Kullanıcı tablosu bileşenini içeri aktarıyoruz.
import UserTable from "../components/UserTable";

// Kullanıcı listeleme API fonksiyonunu içeri aktarıyoruz.
import { getAllUsers } from "../services/userService";

// Kullanıcı yönetimi tasarım dosyasını içeri aktarıyoruz.
import "./Users.css";


// Kullanıcı yönetimi sayfasını oluşturuyoruz.
function Users() {

  // Veritabanından gelen kullanıcıları tutuyoruz.
  const [users, setUsers] = useState([]);

  // Arama kutusuna yazılan değeri tutuyoruz.
  const [search, setSearch] = useState("");

  // Seçilen kullanıcı türünü tutuyoruz.
  const [selectedType, setSelectedType] = useState("all");

  // Yüklenme durumunu tutuyoruz.
  const [loading, setLoading] = useState(true);

  // Hata mesajını tutuyoruz.
  const [error, setError] = useState("");

  // Kullanıcı listesini yeniden yüklemek için sayaç.
  const [retryCount, setRetryCount] = useState(0);


  // ==========================================
  // KULLANICILARI API ÜZERİNDEN GETİR
  // ==========================================

  useEffect(() => {

    let cancelled = false;

    async function loadUsers() {

      try {

        // Backend üzerinden bütün kullanıcıları getiriyoruz.
        const data = await getAllUsers();

        // Sayfa hâlâ açıksa kullanıcıları state'e kaydediyoruz.
        if (!cancelled) {

          setUsers(data);
          setError("");

        }

      } catch (error) {

        // API isteği başarısız olursa hata gösteriyoruz.
        if (!cancelled) {

          setError(error.message);

        }

      } finally {

        // Yüklenme işlemini sonlandırıyoruz.
        if (!cancelled) {

          setLoading(false);

        }

      }

    }

    // Kullanıcıları getiren fonksiyonu çalıştırıyoruz.
    loadUsers();

    // Sayfa kapandığında eski isteklerin
    // state'i değiştirmesini engelliyoruz.
    return () => {

      cancelled = true;

    };

  }, [retryCount]);


  // ==========================================
  // KULLANICI ARAMA VE FİLTRELEME
  // ==========================================

  // Arama metnini küçük harfe dönüştürüyoruz.
  const searchText = search.trim().toLocaleLowerCase("tr");

  // Arama ve kullanıcı türüne göre listeyi filtreliyoruz.
  const filteredUsers = users.filter((user) => {

    // Kullanıcı adında arama yapıyoruz.
    const usernameMatches = user.username
      .toLocaleLowerCase("tr")
      .includes(searchText);

    // E-posta adresinde arama yapıyoruz.
    const emailMatches = user.email
      .toLocaleLowerCase("tr")
      .includes(searchText);

    // Kullanıcı ID bilgisinde arama yapıyoruz.
    const idMatches = String(user.id)
      .includes(searchText);

    // Arama koşulunu kontrol ediyoruz.
    const matchesSearch =
      usernameMatches || emailMatches || idMatches;

    // Kullanıcı türü koşulunu kontrol ediyoruz.
    const matchesType =
      selectedType === "all" ||
      user.type === selectedType;

    // İki koşulu da sağlayan kullanıcıları gösteriyoruz.
    return matchesSearch && matchesType;

  });


  // ==========================================
  // LİSTEYİ YENİLE
  // ==========================================

  function handleRefresh() {

    // Yüklenme devam ediyorsa yeni istek başlatmıyoruz.
    if (loading) return;

    setLoading(true);
    setError("");

    // Sayacı artırarak useEffect'i yeniden çalıştırıyoruz.
    setRetryCount(
      (previousCount) => previousCount + 1
    );

  }


  // ==========================================
  // FİLTRELERİ TEMİZLE
  // ==========================================

  function handleClearFilters() {

    // Arama kutusunu temizliyoruz.
    setSearch("");

    // Bütün kullanıcı türlerini seçiyoruz.
    setSelectedType("all");

  }


  // ==========================================
  // SAYFA TASARIMI
  // ==========================================

  return (
    <div className="users-page">

      {/* Sayfa başlığı */}
      <section className="users-page-header">

        <div className="users-page-title">

          <h2>Kullanıcı Yönetimi</h2>

          <p>
            Sisteme kayıtlı kullanıcıları görüntüleyin ve yönetin.
          </p>

        </div>

        {/* Listeyi yenileme butonu */}
        <button
          type="button"
          className="users-refresh-button"
          onClick={handleRefresh}
          disabled={loading}
        >

          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M20 7v5h-5" />
            <path d="M4 17v-5h5" />
            <path d="M6 8a7 7 0 0 1 12-2l2 6" />
            <path d="M18 16a7 7 0 0 1-12 2l-2-6" />
          </svg>

          {loading ? "Yükleniyor..." : "Yenile"}

        </button>

      </section>


      {/* Kullanıcı sayısı kartları */}
      <section className="users-summary">

        <article className="users-summary-card">

          <span>Toplam Kullanıcı</span>

          <strong>
            {loading || error ? "-" : users.length}
          </strong>

        </article>

        <article className="users-summary-card">

          <span>Listelenen Kullanıcı</span>

          <strong>
            {loading || error ? "-" : filteredUsers.length}
          </strong>

        </article>

      </section>


      {/* Arama ve filtreleme alanı */}
      <section
        className="users-filter-card"
        aria-label="Kullanıcı filtreleri"
      >

        {/* Kullanıcı arama kutusu */}
        <div className="users-filter-group">

          <label htmlFor="user-search">
            Kullanıcı Ara
          </label>

          <div className="users-search-wrapper">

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
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-4-4" />
            </svg>

            <input
              id="user-search"
              type="search"
              placeholder="ID, kullanıcı adı veya e-posta..."
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
            />

          </div>

        </div>


        {/* Kullanıcı türü seçme alanı */}
        <div className="users-filter-group">

          <label htmlFor="user-type">
            Hesap Türü
          </label>

          <select
            id="user-type"
            value={selectedType}
            onChange={(event) =>
              setSelectedType(event.target.value)
            }
          >

            <option value="all">
              Tüm Kullanıcılar
            </option>

            <option value="admin">
              Yönetici
            </option>

            <option value="student">
              Öğrenci
            </option>

            <option value="teacher">
              Öğretmen
            </option>

            <option value="parent">
              Veli
            </option>

          </select>

        </div>


        {/* Filtreleri temizleme butonu */}
        <button
          type="button"
          className="users-clear-button"
          onClick={handleClearFilters}
        >
          Filtreleri Temizle
        </button>

      </section>


      {/* Kullanıcı listesi kartı */}
      <section
        className="users-list-card"
        aria-busy={loading}
      >

        <div className="users-list-header">

          <h2>Kullanıcı Listesi</h2>

          <p>
            Sisteme kayıtlı kullanıcı bilgileri.
          </p>

        </div>


        {/* Yüklenme ekranı */}
        {loading && (

          <div className="users-loading" role="status">

            <div className="users-spinner"></div>

            <p>Kullanıcılar yükleniyor...</p>

          </div>

        )}


        {/* Hata mesajı */}
        {!loading && error && (

          <div className="users-error" role="alert">

            <p>{error}</p>

            <button
              type="button"
              onClick={handleRefresh}
            >
              Tekrar Dene
            </button>

          </div>

        )}


        {/* Başarılı API isteğinden sonra tabloyu gösteriyoruz. */}
        {!loading && !error && (

          <>

            {/* Filtrelenmiş kullanıcıları tabloya gönderiyoruz. */}
            <UserTable users={filteredUsers} />

            {/* Tablo altındaki kullanıcı sayısı */}
            <div className="users-list-footer">

              <span role="status">

                {filteredUsers.length} / {users.length}
                {" "}kullanıcı gösteriliyor.

              </span>

            </div>

          </>

        )}

      </section>

    </div>
  );

}

// Users bileşenini dışarı aktarıyoruz.
export default Users;
