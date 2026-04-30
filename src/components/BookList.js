import React from 'react';

const BookList = ({ books, onRent, onDelete }) => {
  return (
    <div className="card shadow-sm border-0 mb-5">
      <div className="card-header bg-primary text-white fw-bold">Mevcut Kitaplar</div>
      <div className="table-responsive">
        <table className="table table-hover mb-0">
          <thead className="table-light">
            <tr>
              <th>ID</th>
              <th>Kitap Başlığı</th>
              <th>Yazar</th>
              <th>Stok</th>
              <th className="text-center">İşlem</th>
            </tr>
          </thead>
          <tbody>
            {books.map(book => (
              <tr key={book.id}>
                <td>{book.id}</td>
                <td className="fw-bold">{book.title}</td>
                <td>{book.author}</td>
                <td>
                  <span className={`badge ${book.stockCount > 0 ? 'bg-success' : 'bg-danger'}`}>
                    {book.stockCount} Adet
                  </span>
                </td>
                <td className="text-center">
                  <div className="d-flex gap-2 justify-content-center">
                    {onRent && (
                      <button
                        onClick={() => onRent(book.id)}
                        className={`btn btn-sm ${book.stockCount > 0 ? 'btn-primary' : 'btn-secondary disabled'}`}
                        disabled={book.stockCount === 0}
                      >
                        {book.stockCount > 0 ? "Kirala" : "Tükendi"}
                      </button>
                    )}

                    {onDelete && (
                      <button
                        onClick={() => onDelete(book.id)}
                        className="btn btn-sm btn-outline-danger"
                        title="Kitabı Sil"
                      >
                        Sil
                      </button>
                    )}

                    {!onRent && !onDelete && (
                      <span className="text-muted small">Yetki yok</span>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default BookList;
