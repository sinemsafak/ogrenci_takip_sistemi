
import { useState, useEffect, useRef } from "react";

import UserTable from "../components/UserTable";
import UserForm from "../components/UserForm";

import {
  getAllUsers,
  createUser,
  updateUser,
  deleteUser
} from "../services/userService";

import { getCurrentUser } from "../services/authService";

import "./Users.css";

// Ortak modal pencere bileşeni.
function Modal({ children, onClose, busy, title }) {

  const modalRef = useRef(null);
  const closeRef = useRef(onClose);

  useEffect(() => {
    closeRef.current = onClose;
  }, [onClose]);

  // Pencere açıldığında arka plan kaydırmasını engelliyoruz.
  useEffect(() => {

    const previousOverflow = document.body.style.overflow;
    const previousFocus = document.activeElement;

    document.body.style.overflow = "hidden";

    modalRef.current?.focus();

    return () => {
      document.body.style.overflow = previousOverflow;

      if (previousFocus?.isConnected) {
        previousFocus.focus();
      }
    };

  }, []);

  // Escape ve klavye erişilebilirliği.
  useEffect(() => {

    function handleKeyDown(event) {

      if (event.key === "Escape" && !busy) {
        closeRef.current();
      }

      if (event.key === "Tab") {

        const elements = modalRef.current?.querySelectorAll(
          'button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), a[href]'
        );

        if (!elements?.length) {
          event.preventDefault();
          return;
        }

        const first = elements[0];
        const last = elements[elements.length - 1];

        if (!Array.from(elements).includes(document.activeElement)) {
          event.preventDefault();

          if (event.shiftKey) {
            last.focus();
          } else {
            first.focus();
          }

        } else if (
          event.shiftKey &&
          document.activeElement === first
        ) {
          event.preventDefault();
          last.focus();

        } else if (
          !event.shiftKey &&
          document.activeElement === last
        ) {
          event.preventDefault();
          first.focus();
        }

      }

    }

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };

  }, [busy]);

  return (
    <div className="users-modal-overlay">

      <div
        ref={modalRef}
        className="users-modal-content"
        role="dialog"
        aria-modal="true"
        aria-label={title}
        tabIndex={-1}
      >
        {children}
      </div>

    </div>
  );
}


// Kullanıcı yönetimi ana sayfası.
function Users() {

  const [users, setUsers] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);

  const [search, setSearch] = useState("");
  const [selectedType, setSelectedType] = useState("all");

  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [actionError, setActionError] = useState("");

  const [retryCount, setRetryCount] = useState(0);

  // Modal durumları.
  const [modal, setModal] = useState(null);
  const [selectedUser, setSelectedUser] = useState(null);


  // ==========================================
  // READ - KULLANICILARI GETİR
  // ==========================================

  useEffect(() => {

    let cancelled = false;

    async function loadUsers() {

      try {

        const [data, loggedInUser] = await Promise.all([
          getAllUsers(),
          getCurrentUser()
        ]);

        if (!loggedInUser || loggedInUser.type !== "admin") {
          throw new Error("Bu sayfaya erişim yetkiniz yok.");
        }

        if (!cancelled) {
          setUsers(data);
          setCurrentUser(loggedInUser);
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

    return () => {
      cancelled = true;
    };

  }, [retryCount]);


  // ==========================================
  // ARAMA VE FİLTRELEME
  // ==========================================

  const searchText = search.trim().toLocaleLowerCase("tr");

  const filteredUsers = users.filter((user) => {

    const matchesSearch =
      user.username.toLocaleLowerCase("tr").includes(searchText) ||
      user.email.toLocaleLowerCase("tr").includes(searchText) ||
      String(user.id).includes(searchText);

    const matchesType =
      selectedType === "all" ||
      user.type === selectedType;

    return matchesSearch && matchesType;

  });

  function handleClearFilters() {
    setSearch("");
    setSelectedType("all");
  }


  // ==========================================
  // LİSTEYİ YENİLE
  // ==========================================

  function handleRefresh() {

    if (loading || busy || modal) return;

    setLoading(true);
    setError("");
    setSuccess("");

    setRetryCount((previousCount) => previousCount + 1);

  }


  // ==========================================
  // MODAL PENCERELERİ
  // ==========================================

  function handleAdd() {

    if (busy || modal) return;

    setSelectedUser(null);
    setActionError("");
    setSuccess("");
    setModal("add");

  }

  function handleEdit(user) {

    if (busy || modal) return;

    setSelectedUser(user);
    setActionError("");
    setSuccess("");
    setModal("edit");

  }

  function handleDeleteRequest(user) {

    if (busy || modal) return;

    if (user.id === currentUser?.id) return;

    setSelectedUser(user);
    setActionError("");
    setSuccess("");
    setModal("delete");

  }

  function handleCloseModal() {

    if (busy) return;

    setModal(null);
    setSelectedUser(null);
    setActionError("");

  }


  // ==========================================
  // CREATE VE UPDATE
  // ==========================================

  async function handleSave(userData) {

    if (busy) return;

    setBusy(true);

    try {

      if (modal === "edit" && selectedUser) {

        // Kullanıcıyı güncelliyoruz.
        const updatedUser = await updateUser(
          selectedUser.id,
          userData
        );

        setUsers((previousUsers) =>
          previousUsers.map((user) =>
            user.id === updatedUser.id
              ? updatedUser
              : user
          )
        );

        if (updatedUser.id === currentUser?.id) {
          setCurrentUser(updatedUser);
        }

        setSuccess("Kullanıcı başarıyla güncellendi.");

      } else if (modal === "add") {

        // Yeni kullanıcı oluşturuyoruz.
        const newUser = await createUser(userData);

        setUsers((previousUsers) => [
          newUser,
          ...previousUsers
        ]);

        setSearch("");
        setSelectedType("all");

        setSuccess("Kullanıcı başarıyla oluşturuldu.");

      }

      // İşlem başarılıysa pencereyi kapatıyoruz.
      setModal(null);
      setSelectedUser(null);

    } finally {

      setBusy(false);

    }

  }


  // ==========================================
  // DELETE - KULLANICIYI SİL
  // ==========================================

  async function handleConfirmDelete() {

    if (!selectedUser || busy || modal !== "delete") {
      return;
    }

    setBusy(true);
    setActionError("");

    try {

      await deleteUser(selectedUser.id);

      setUsers((previousUsers) =>
        previousUsers.filter(
          (user) => user.id !== selectedUser.id
        )
      );

      setSuccess("Kullanıcı başarıyla silindi.");

      setModal(null);
      setSelectedUser(null);

    } catch (error) {

      setActionError(error.message);

    } finally {

      setBusy(false);

    }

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
          <p>Sisteme kayıtlı kullanıcıları görüntüleyin ve yönetin.</p>
        </div>

        <div className="users-page-actions">

          <button
            type="button"
            className="users-secondary-button"
            onClick={handleRefresh}
            disabled={loading || busy || Boolean(modal)}
          >
            Yenile
          </button>

          <button
            type="button"
            className="users-primary-button"
            onClick={handleAdd}
            disabled={
              loading || busy || Boolean(error) || Boolean(modal)
            }
          >
            + Yeni Kullanıcı
          </button>

        </div>

      </section>


      {/* Başarı mesajı */}
      {success && (

        <div className="users-success" role="status">

          <span>{success}</span>

          <button
            type="button"
            onClick={() => setSuccess("")}
            aria-label="Mesajı kapat"
          >
            ×
          </button>

        </div>

      )}


      {/* Kullanıcı sayıları */}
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


      {/* Arama ve filtreleme */}
      <section className="users-filter-card">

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
              onChange={(event) => setSearch(event.target.value)}
            />

          </div>

        </div>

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
            <option value="all">Tüm Kullanıcılar</option>
            <option value="admin">Yönetici</option>
            <option value="student">Öğrenci</option>
            <option value="teacher">Öğretmen</option>
            <option value="parent">Veli</option>
          </select>

        </div>

        <button
          type="button"
          className="users-secondary-button"
          onClick={handleClearFilters}
        >
          Filtreleri Temizle
        </button>

      </section>


      {/* Kullanıcı listesi */}
      <section className="users-list-card" aria-busy={loading}>

        <div className="users-list-header">
          <h2>Kullanıcı Listesi</h2>
          <p>Sisteme kayıtlı kullanıcı bilgileri.</p>
        </div>

        {loading && (
          <div className="users-loading" role="status">
            <div className="users-spinner"></div>
            <p>Kullanıcılar yükleniyor...</p>
          </div>
        )}

        {!loading && error && (
          <div className="users-error" role="alert">
            <p>{error}</p>
            <button type="button" onClick={handleRefresh}>
              Tekrar Dene
            </button>
          </div>
        )}

        {!loading && !error && (

          <>

            <UserTable
              users={filteredUsers}
              currentUserId={currentUser?.id}
              onEdit={handleEdit}
              onDelete={handleDeleteRequest}
              busy={busy || Boolean(modal)}
            />

            <div className="users-list-footer">
              {filteredUsers.length} / {users.length}
              {" "}kullanıcı gösteriliyor.
            </div>

          </>

        )}

      </section>


      {/* EKLEME VE DÜZENLEME MODAL PENCERESİ */}
      {(modal === "add" || modal === "edit") && (

        <Modal
          title={
            modal === "edit"
              ? "Kullanıcı Düzenle"
              : "Yeni Kullanıcı Ekle"
          }
          onClose={handleCloseModal}
          busy={busy}
        >

          <UserForm
            key={selectedUser?.id || "new"}
            user={selectedUser}
            currentUserId={currentUser?.id}
            onSubmit={handleSave}
            onCancel={handleCloseModal}
          />

        </Modal>

      )}


      {/* SİLME ONAY MODAL PENCERESİ */}
      {modal === "delete" && selectedUser && (

        <Modal
          title="Kullanıcıyı Sil"
          onClose={handleCloseModal}
          busy={busy}
        >

          <section className="users-delete-confirm">

            <div className="users-delete-icon">

              <svg
                width="28"
                height="28"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                aria-hidden="true"
              >
                <path d="M3 6h18" />
                <path d="M5 6l1 15h12l1-15" />
                <path d="M9 6V3h6v3" />
              </svg>

            </div>

            <h2>Kullanıcıyı Sil</h2>

            <p>
              <strong>{selectedUser.username}</strong>
              {" "}isimli kullanıcıyı silmek istediğinizden
              emin misiniz?
            </p>

            <p className="users-delete-warning">
              Bu işlem geri alınamaz.
            </p>

            {actionError && (
              <div className="user-form-error" role="alert">
                {actionError}
              </div>
            )}

            <div className="user-form-actions">

              <button
                type="button"
                className="users-secondary-button"
                onClick={handleCloseModal}
                disabled={busy}
              >
                İptal
              </button>

              <button
                type="button"
                className="users-danger-button"
                onClick={handleConfirmDelete}
                disabled={busy}
              >
                {busy ? "Siliniyor..." : "Kullanıcıyı Sil"}
              </button>

            </div>

          </section>

        </Modal>

      )}

    </div>
  );
}

export default Users;
