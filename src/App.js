import React, { useCallback, useEffect, useState } from 'react';
import axios from 'axios';
import 'bootstrap/dist/css/bootstrap.min.css';
import Login from './components/Login';
import BookForm from './components/BookForm';
import BookList from './components/BookList';
import RentalList from './components/RentalList';
import UserAdminPanel from './components/UserAdminPanel';

const API_URL = "https://localhost:64610/api";

function getRoleFromToken(token) {
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    return payload["http://schemas.microsoft.com/ws/2008/06/identity/claims/role"] || null;
  } catch {
    return null;
  }
}

function isTokenValid(token) {
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    return !payload.exp || payload.exp * 1000 > Date.now();
  } catch {
    return false;
  }
}

function App() {
  const storedToken = localStorage.getItem("token");
  const [books, setBooks] = useState([]);
  const [rentals, setRentals] = useState([]);
  const [overdueRentals, setOverdueRentals] = useState([]);
  const [users, setUsers] = useState([]);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [newBook, setNewBook] = useState({ title: "", author: "", stockCount: 1, isbn: "" });
  const [isLoggedIn, setIsLoggedIn] = useState(() => isTokenValid(storedToken));
  const [userRole, setUserRole] = useState(() => {
    return isTokenValid(storedToken) ? getRoleFromToken(storedToken) : null;
  });
  const [activeTab, setActiveTab] = useState("list");

  const isAdmin = userRole === "Admin";
  const isStaff = userRole === "Staff";
  const isAdminOrStaff = isAdmin || isStaff;

  const clearAuth = useCallback(() => {
    localStorage.removeItem("token");
    delete axios.defaults.headers.common["Authorization"];
    setIsLoggedIn(false);
    setUserRole(null);
    setBooks([]);
    setRentals([]);
    setOverdueRentals([]);
    setUsers([]);
  }, []);





  const getBooks = useCallback(async () => {
    try {
      const res = await axios.get(`${API_URL}/Books`);
      setBooks(res.data.items ?? res.data);
    } catch (err) {
      if (err.response?.status === 401) {
        clearAuth();
        return;
      }
      console.error("Kitaplar çekilemedi", err);
    }
  }, [clearAuth]);





  const getRentals = useCallback(async () => {
    try {
      const res = await axios.get(`${API_URL}/Rentals`);
      setRentals(res.data.items ??res.data);
    } catch (err) {
      if (err.response?.status === 401) {
        clearAuth();
        return;
      }
      console.error("Kiralamalar çekilemedi", err);
    }
  }, [clearAuth]);






  const getOverdueRentals = useCallback(async () => {
    try {
      const res = await axios.get(`${API_URL}/Rentals/overdue`);
      setOverdueRentals(res.data.items ?? res.data);
    } catch (err) {
      if (err.response?.status === 401) {
        clearAuth();
        return;
      }
      console.error("Gecikmiş kiralamalar çekilemedi", err);
    }
  }, [clearAuth]);

  const getUsers = useCallback(async () => {
    if (!isAdmin) return;

    try {
      const res = await axios.get(`${API_URL}/Users`);
      setUsers(res.data.items ?? res.data);
    } catch (err) {
      if (err.response?.status === 401) {
        clearAuth();
        return;
      }
      console.error("Kullanıcılar çekilemedi", err);
    }
  }, [clearAuth, isAdmin]);

  const refreshData = useCallback(async () => {
    await getBooks();
    await getRentals();
    await getOverdueRentals();
    await getUsers();
  }, [getBooks, getRentals, getOverdueRentals, getUsers]);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!isTokenValid(token)) {
      clearAuth();
      return;
    }

    axios.defaults.headers.common["Authorization"] = `Bearer ${token}`;
    refreshData();
  }, [clearAuth, refreshData]);




  const addBook = async (e) => {
    e.preventDefault();
    const bookToSend = {
      Title: newBook.title,
      Author: newBook.author,
      StockCount: Number(newBook.stockCount),
      Isbn: newBook.isbn
    };

    try {
      await axios.post(`${API_URL}/Books`, bookToSend);
      alert("Kitap başarıyla eklendi!");
      setNewBook({ title: "", author: "", stockCount: 1, isbn: "" });
      await getBooks();
      setActiveTab("list");
    } catch (err) {
      alert("Ekleme hatası! Stoğu doğru giriniz.");
    }
  };




  const rentBook = async (bookId) => {
    if (!fullName || !email) {
      alert("Lütfen önce Kiralayan Bilgileri alanını doldurun!");
      return;
    }

    try {
      await axios.post(`${API_URL}/Rentals/rent`, {
        FullName: fullName,
        Email: email,
        BookId: Number(bookId)
      });
      alert("Kitap kiralandı!");
      setFullName("");
      setEmail("");
      await refreshData();
      setActiveTab("history");
    } catch (err) {
      alert(err.response?.data?.error || "Hata oluştu!");
    }
  };




  const returnBook = async (rentalId) => {
    try {
      await axios.post(`${API_URL}/Rentals/return/${rentalId}`);
      alert("İade alındı!");
      await refreshData();
    } catch (err) {
      alert("İade hatası!");
    }
  };





  const deleteBook = async (bookId) => {
    if (window.confirm("Bu kitabı silmek istediğinize emin misiniz?")) {
      try {
        await axios.delete(`${API_URL}/Books/${bookId}`);
        alert("Kitap başarıyla silindi.");
        await getBooks();
      } catch (err) {
        alert("Silme hatası! Kitap kiralık durumda olabilir.");
      }
    }
  };

  const updateUserRole = async (userId, roleId) => {
    try {
      await axios.put(`${API_URL}/Users/${userId}/role`, { roleId });
      await getUsers();
    } catch (err) {
      alert(err.response?.data?.error || "Rol güncelleme hatası!");
    }
  };




  const handleLoginSuccess = async () => {
    const token = localStorage.getItem("token");
    if (!isTokenValid(token)) {
      clearAuth();
      return;
    }

    axios.defaults.headers.common["Authorization"] = `Bearer ${token}`;
    setUserRole(getRoleFromToken(token));
    setIsLoggedIn(true);
    await refreshData();
  };

  if (!isLoggedIn) {
    return <Login onLogin={handleLoginSuccess} />;
  }

  return (
    <div className="container py-5">
      <div className="text-center mb-5">
        <h1 className="fw-bold text-primary display-5">Kütüphane Sistemi</h1>
        <button className="btn btn-outline-secondary btn-sm mt-3" onClick={clearAuth}>
          Çıkış Yap
        </button>
        <div className="btn-group mt-4 shadow-sm border rounded-3 overflow-hidden">
          <button className={`btn px-4 py-2 ${activeTab === "list" ? "btn-primary" : "btn-light text-primary"}`} onClick={() => setActiveTab("list")}>
            Kitapları Gör & Kirala
          </button>
          {isAdmin && (
            <button className={`btn px-4 py-2 ${activeTab === "add" ? "btn-primary" : "btn-light text-primary"}`} onClick={() => setActiveTab("add")}>
              Yeni Kitap Tanımla
            </button>
          )}
          {isAdmin && (
            <button className={`btn px-4 py-2 ${activeTab === "users" ? "btn-primary" : "btn-light text-primary"}`} onClick={() => setActiveTab("users")}>
              Kullanıcılar
            </button>
          )}
          <button className={`btn px-4 py-2 ${activeTab === "history" ? "btn-primary" : "btn-light text-primary"}`} onClick={() => setActiveTab("history")}>
            İade & Takip
          </button>
          <button className={`btn px-4 py-2 ${activeTab === "overdue" ? "btn-primary" : "btn-light text-primary"}`} onClick={() => setActiveTab("overdue")}>
            Gecikenler
          </button>
        </div>
      </div>

      <div className="row justify-content-center">
        <div className="col-lg-11">
          {activeTab === "list" && (
            <div>
              {isAdminOrStaff && (
                <div className="card shadow-sm border-0 p-4 mb-4 bg-light rounded-4">
                  <h5 className="fw-bold mb-3 text-secondary">Kiralayan Bilgileri</h5>
                  <div className="row g-3">
                    <div className="col-md-6">
                      <input type="text" className="form-control form-control-lg border-0 shadow-sm" placeholder="Ad Soyad" value={fullName} onChange={e => setFullName(e.target.value)} />
                    </div>
                    <div className="col-md-6">
                      <input type="email" className="form-control form-control-lg border-0 shadow-sm" placeholder="E-posta" value={email} onChange={e => setEmail(e.target.value)} />
                    </div>
                  </div>
                </div>
              )}
              <BookList books={books} onRent={isAdminOrStaff ? rentBook : null} onDelete={isAdmin ? deleteBook : null} />
            </div>
          )}

          {activeTab === "add" && (
            <div className="card shadow border-0 p-5 rounded-4">
              <h3 className="fw-bold text-center mb-4 text-success">Yeni Eser Girişi</h3>
              <BookForm newBook={newBook} setNewBook={setNewBook} onAdd={addBook} />
            </div>
          )}

          {activeTab === "history" && (
            <div className="card shadow-sm border-0 rounded-4 overflow-hidden">
              <RentalList rentals={rentals} onReturn={isAdminOrStaff ? returnBook : null} />
            </div>
          )}

          {activeTab === "overdue" && (
            <div className="card shadow-sm border-0 rounded-4 overflow-hidden">
              <RentalList rentals={overdueRentals} onReturn={isAdminOrStaff ? returnBook : null} />
            </div>
          )}

          {activeTab === "users" && isAdmin && (
            <UserAdminPanel users={users} onRoleChange={updateUserRole} />
          )}
        </div>
      </div>
    </div>
  );
}

export default App;
