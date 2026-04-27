import React, { useState, useEffect } from 'react';
import axios from 'axios';
import 'bootstrap/dist/css/bootstrap.min.css';
import Login from './components/Login';
// Bileşenler
import BookForm from './components/BookForm';
import BookList from './components/BookList';
import RentalList from './components/RentalList';
// Ana Uygulama Bileşeni



function getRoleFromToken(token) {
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    return payload["http://schemas.microsoft.com/ws/2008/06/identity/claims/role"] || null;
  } catch {
    return null;
  }
}


function App() {
  const [books, setBooks] = useState([]);
  const [rentals, setRentals] = useState([]);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [newBook, setNewBook] = useState({ title: "", author: "", stockCount: 1, isbn: "" });
  const [isLoggedIn, setIsLoggedIn] = useState(!!localStorage.getItem("token"));
  const [userRole, setUserRole] = useState(() => {
  const token = localStorage.getItem("token");
  return token ? getRoleFromToken(token) : null;
});

const isAdmin = userRole === "Admin";
const isStaff = userRole === "Staff";
const isMember = userRole === "Member";
const isAdminOrStaff = isAdmin || isStaff;
  const [activeTab, setActiveTab] = useState("list"); 

  const API_URL = "https://localhost:64610/api";

useEffect(() => {
  const token = localStorage.getItem("token");
  if (token) {
    axios.defaults.headers.common["Authorization"] = `Bearer ${token}`;
  }
  refreshData();
}, []);
  const refreshData = async () => { 
    await getBooks(); 
    await getRentals(); 
  };

  const getBooks = async () => {
    try {
      const res = await axios.get(`${API_URL}/Books`);
      setBooks(res.data);
    } catch (err) { console.error("Kitaplar çekilemedi"); }
  };

  const getRentals = async () => {
    try {
      const res = await axios.get(`${API_URL}/Rentals`);
      setRentals(res.data);
    } catch (err) { console.error("Kiralamalar çekilemedi"); }
  };

  // Kitap Ekleme Fonksiyonu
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
      setActiveTab("list"); // Eklendikten sonra listeye atar
    } catch (err) { alert("Ekleme hatası! Stoğu dogru giriniz."); }
  };

  // Kitap Kiralama Fonksiyonu
  const rentBook = async (bookId) => {
    if (!fullName || !email) {
      alert(" Lütfen önce Kiralayan Bilgileri alanını doldurun!");
      return;
    }
    try {
      await axios.post(`${API_URL}/Rentals/rent`, {
        FullName: fullName,
        Email: email,
        BookId: Number(bookId)
      });
      alert(" Kitap kiralandı!");
      setFullName(""); setEmail("");
      await refreshData();
      setActiveTab("history"); // Kiralayınca takip ekranına atar
    } catch (err) {
      alert(err.response?.data?.error || "Hata oluştu!");
    }
  };

  // Kitap İade Fonksiyonu
  const returnBook = async (rentalId) => {
    try {
      await axios.post(`${API_URL}/Rentals/return/${rentalId}`);
      alert("İade alındı!");
      await refreshData();
    } catch (err) { alert("İade hatası!"); }
  };

  //  Kitap Silme (Soft Delete) Fonksiyonu ---
  const deleteBook = async (bookId) => {
    if (window.confirm("Bu kitabı silmek istediğinize emin misiniz?")) {
      try {
        await axios.delete(`${API_URL}/Books/${bookId}`);
        alert("Kitap başarıyla silindi.");
        await getBooks(); // Listeyi güncelle
      } catch (err) {
        alert("Silme hatası! Kitap kiralık durumda olabilir.");
      }
    }
  };


if (!isLoggedIn) return <Login onLogin={() => {
  const token = localStorage.getItem("token");
  setUserRole(getRoleFromToken(token));
  setIsLoggedIn(true);
}} />;

  return (
    <div className="container py-5">
      <div className="text-center mb-5">
        <h1 className="fw-bold text-primary display-5"> Kutuphane Sistemi</h1>
        <div className="btn-group mt-4 shadow-sm border rounded-3 overflow-hidden">
          <button className={`btn px-4 py-2 ${activeTab === "list" ? "btn-primary" : "btn-light text-primary"}`} onClick={() => setActiveTab("list")}>📖 Kitapları Gör & Kirala</button>
          {isAdmin && (
          <button className={`btn px-4 py-2 ${activeTab === "add" ? "btn-primary" : "btn-light text-primary"}`} onClick={() => setActiveTab("add")}>➕ Yeni Kitap Tanımla</button>
          )}
          <button className={`btn px-4 py-2 ${activeTab === "history" ? "btn-primary" : "btn-light text-primary"}`} onClick={() => setActiveTab("history")}>🔄 İade & Takip</button>
        </div>
      </div>

      <div className="row justify-content-center">
        <div className="col-lg-11">
          
          {activeTab === "list" && (
  <div>
    {isAdminOrStaff && (
      <div className="card shadow-sm border-0 p-4 mb-4 bg-light rounded-4">
        <h5 className="fw-bold mb-3 text-secondary"> Kiralayan Bilgileri</h5>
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

          {/* EKLEME */}
          {activeTab === "add" && (
            <div className="card shadow border-0 p-5 rounded-4">
              <h3 className="fw-bold text-center mb-4 text-success">Yeni Eser Girişi</h3>
              <BookForm newBook={newBook} setNewBook={setNewBook} onAdd={addBook} />
            </div>
          )}

          {/* EMANET TAKİBİ */}
          {activeTab === "history" && (
            <div className="card shadow-sm border-0 rounded-4 overflow-hidden">
              <RentalList rentals={rentals} onReturn={isAdminOrStaff ? returnBook : null} />
            </div>
          )}

        </div>
      </div>
    </div>
  );
}

export default App;