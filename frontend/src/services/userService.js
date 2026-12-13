
// Kullanıcı yönetimi API adresimizi belirliyoruz.
const API_URL = "http://localhost:5000/api/users";


// ==========================================
// ORTAK API İSTEK FONKSİYONU
// ==========================================

async function userRequest(endpoint = "", options = {}) {

  // Backend sunucusundan gelecek cevabı tutuyoruz.
  let response;

  try {

    // Fetch API ile backend sunucusuna istek gönderiyoruz.
    response = await fetch(`${API_URL}${endpoint}`, {

      // HTTP metodu ve diğer istek ayarları.
      ...options,

      // JWT Cookie bilgisinin backend'e gönderilmesini sağlıyoruz.
      credentials: "include",

      // Eski verilerin önbellekten gelmesini engelliyoruz.
      cache: "no-store"

    });

  } catch {

    // Backend çalışmıyorsa bağlantı hatası gösteriyoruz.
    throw new Error(
      "Sunucuya bağlanılamadı. Lütfen tekrar deneyiniz."
    );

  }

  // Backend cevabını JSON formatına dönüştürüyoruz.
  const data = await response.json().catch(() => null);

  // HTTP isteğinin başarılı olup olmadığını kontrol ediyoruz.
  if (!response.ok || !data?.success) {

    const error = new Error(
      data?.message || "Kullanıcı işlemi başarısız oldu."
    );

    // HTTP durum kodunu hata nesnesine ekliyoruz.
    error.status = response.status;

    throw error;

  }

  // Başarılı cevabı geri döndürüyoruz.
  return data;

}


// ==========================================
// READ - TÜM KULLANICILARI GETİR
// ==========================================

export async function getAllUsers() {

  // GET /api/users adresine istek gönderiyoruz.
  const data = await userRequest("", {
    method: "GET"
  });

  // Backend'den gelen kullanıcı listesini döndürüyoruz.
  return data.users;

}


// ==========================================
// READ - ID İLE KULLANICI GETİR
// ==========================================

export async function getUserById(id) {

  const data = await userRequest(`/${id}`, {
    method: "GET"
  });

  return data.user;

}


// ==========================================
// CREATE - YENİ KULLANICI OLUŞTUR
// ==========================================

export async function createUser(userData) {

  const data = await userRequest("", {

    method: "POST",

    headers: {
      "Content-Type": "application/json"
    },

    // Kullanıcı bilgilerini JSON formatında gönderiyoruz.
    body: JSON.stringify(userData)

  });

  return data.user;

}


// ==========================================
// UPDATE - KULLANICI GÜNCELLE
// ==========================================

export async function updateUser(id, userData) {

  const data = await userRequest(`/${id}`, {

    method: "PUT",

    headers: {
      "Content-Type": "application/json"
    },

    // Güncellenen kullanıcı bilgilerini gönderiyoruz.
    body: JSON.stringify(userData)

  });

  return data.user;

}


// ==========================================
// DELETE - KULLANICI SİL
// ==========================================

export async function deleteUser(id) {

  const data = await userRequest(`/${id}`, {

    method: "DELETE"

  });

  return data;

}
