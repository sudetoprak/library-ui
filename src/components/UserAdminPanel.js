import React from 'react';

const roles = [
  { id: 1, name: 'Admin' },
  { id: 2, name: 'Staff' },
  { id: 3, name: 'Member' }
];

const UserAdminPanel = ({ users, onRoleChange }) => (
  <div className="card shadow-sm border-0 mb-5">
    <div className="card-header bg-primary text-white fw-bold">Kullanıcı Yönetimi</div>
    <div className="table-responsive">
      <table className="table table-hover mb-0">
        <thead className="table-light">
          <tr>
            <th>ID</th>
            <th>Ad Soyad</th>
            <th>E-posta</th>
            <th>Rol</th>
            <th className="text-center">Rol Değiştir</th>
          </tr>
        </thead>
        <tbody>
          {users.map(user => (
            <tr key={user.id}>
              <td>{user.id}</td>
              <td className="fw-bold">{user.fullName}</td>
              <td>{user.email}</td>
              <td>{user.roleName}</td>
              <td className="text-center">
                <select
                  className="form-select form-select-sm mx-auto"
                  style={{ maxWidth: 160 }}
                  value={user.roleId}
                  onChange={e => onRoleChange(user.id, Number(e.target.value))}
                >
                  {roles.map(role => (
                    <option key={role.id} value={role.id}>
                      {role.name}
                    </option>
                  ))}
                </select>
              </td>
            </tr>
          ))}
          {users.length === 0 && (
            <tr>
              <td colSpan="5" className="text-center text-muted py-4">
                Kullanıcı bulunamadı.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  </div>
);

export default UserAdminPanel;
