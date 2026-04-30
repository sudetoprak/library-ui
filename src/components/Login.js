import React, { useState } from 'react';
import axios from 'axios';

const API_URL = "https://localhost:64610/api";

function Login({ onLogin }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post(`${API_URL}/Auth/login`, { email, password });
      localStorage.setItem("token", res.data.token);
      onLogin();
    } catch (err) {
      setError("Email veya şifre hatalı!");
    }
  };

  return (
    <div className="container py-5" style={{ maxWidth: 400 }}>
      <h3 className="text-center fw-bold mb-4">Kütüphane Girişi</h3>
      {error && <div className="alert alert-danger">{error}</div>}
      <form onSubmit={handleLogin}>
        <div className="mb-3">
          <input
            type="email"
            className="form-control"
            placeholder="E-posta"
            value={email}
            onChange={e => setEmail(e.target.value)}
            required
          />
        </div>
        <div className="mb-3">
          <input
            type="password"
            className="form-control"
            placeholder="Şifre"
            value={password}
            onChange={e => setPassword(e.target.value)}
            required
            minLength={6}
          />
        </div>
        <button type="submit" className="btn btn-primary w-100">Giriş Yap</button>
      </form>
    </div>
  );
}

export default Login;
