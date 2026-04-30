import React from 'react';

const formatDate = (date) => {
  if (!date) return "-";
  return new Date(date).toLocaleDateString();
};

const RentalList = ({ rentals, onReturn }) => (
  <div className="card shadow-sm border-0">
    <div className="card-header bg-dark text-white fw-bold">Kiralamalar & İade</div>
    <table className="table table-sm mb-0">
      <thead>
        <tr>
          <th>Kullanıcı</th>
          <th>Kitap</th>
          <th>Kiralama Tarihi</th>
          <th>Teslim Tarihi</th>
          <th>Durum</th>
          <th>Eylem</th>
        </tr>
      </thead>
      <tbody>
        {rentals.map(r => (
          <tr key={r.id}>
            <td>{r.userName ?? r.fullName}</td>
            <td>{r.bookTitle}</td>
            <td>{formatDate(r.rentalDate)}</td>
            <td>{formatDate(r.dueDate)}</td>
            <td>
              {r.isReturned
                ? <span className="text-muted">İade Edildi</span>
                : <span className="text-warning fw-bold">Emanet edildi</span>}
            </td>
            <td>
              {!r.isReturned && onReturn && (
                <button onClick={() => onReturn(r.id)} className="btn btn-sm btn-outline-danger py-0">
                  İade Et
                </button>
              )}
              {!r.isReturned && !onReturn && <span className="text-muted small">Yetki yok</span>}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

export default RentalList;
