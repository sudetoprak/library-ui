import React from 'react';

const BookForm = ({ newBook, setNewBook, onAdd }) => (
  <div className="card shadow-sm mb-5 border-0 bg-light">
    <div className="card-body">
      <h5 className="fw-bold mb-3">Yeni Kitap Ekle</h5>
      <form onSubmit={onAdd} className="row g-3">
        <div className="col-md-3">
          <input
            type="text"
            className="form-control"
            placeholder="Kitap Adı"
            value={newBook.title}
            onChange={e => setNewBook({ ...newBook, title: e.target.value })}
            required
          />
        </div>
        <div className="col-md-3">
          <input
            type="text"
            className="form-control"
            placeholder="Yazar"
            value={newBook.author}
            onChange={e => setNewBook({ ...newBook, author: e.target.value })}
            required
          />
        </div>
        <div className="col-md-2">
          <input
            type="number"
            className="form-control"
            placeholder="Stok"
            min={0}
            required
            value={newBook.stockCount}
            onChange={e => setNewBook({ ...newBook, stockCount: Number(e.target.value) })}
          />
        </div>
        <div className="col-md-2">
          <input
            type="text"
            className="form-control"
            placeholder="ISBN"
            required
            value={newBook.isbn}
            onChange={e => setNewBook({ ...newBook, isbn: e.target.value })}
          />
        </div>
        <div className="col-md-2">
          <button type="submit" className="btn btn-success w-100 fw-bold">Kaydet</button>
        </div>
      </form>
    </div>
  </div>
);

export default BookForm;
