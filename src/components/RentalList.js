import React from 'react';

const RentalList = ({ rentals, onReturn }) => (
  <div className="card shadow-sm border-0">
    <div className="card-header bg-dark text-white fw-bold"> Aktif Kiralamalar & İade</div>
    <table className="table table-sm mb-0">
      <thead><tr><th>Kullanıcı</th><th>Kitap</th><th>Tarih</th><th>Durum</th><th>Eylem</th></tr></thead>
      <tbody>
        {rentals.map(r => (
          <tr key={r.id}>
            <td>{r.fullName}</td>
            <td>{r.bookTitle}</td>
            <td>{new Date(r.rentalDate).toLocaleDateString()}</td>
            <td>{r.isReturned ? <span className="text-muted">İade Edildi</span> : <span className="text-warning fw-bold">Emanet edildi</span>}</td>
            <td>{!r.isReturned && <button onClick={() => onReturn(r.id)} className="btn btn-xs btn-outline-danger py-0">İade Et</button>}</td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

export default RentalList;