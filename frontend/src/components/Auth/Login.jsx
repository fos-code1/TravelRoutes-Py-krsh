// src/components/Auth/Login.jsx
import React, { useState } from "react";
import { loginUser } from "../../services/api";

const Login = ({ onLoginSuccess }) => {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit  = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrors({});

    try {
      const response = await loginUser(formData);
      localStorage.setItem('isLoggedIn', 'true');
      localStorage.setItem('access', response.data.access);
      localStorage.setItem('refresh', response.data.refresh);
      localStorage.setItem('user', JSON.stringify(response.data.user));
      onLoginSuccess({
        access: response.data.access,
        refresh: response.data.refresh,
      });
    } catch (error) {
      if (error.response?.data) {
        setErrors(error.response.data);
      } else {
        alert('Произошла ошибка при авторизации');
      }
    } finally {
      setLoading(false);
    }
  };
const togglePassword = () => setShowPassword(prev => !prev);

  return (
    <div className="auth-page">
      <div className="auth-card">
        <h2 className="auth-title">Авторизация</h2>
        <form onSubmit={handleSubmit}>
          <div className="auth-form-group">
            <input
              type="email"
              name="email"
              placeholder="Email"
              value={formData.email}
              onChange={handleChange}
              required
            />
            {errors.email && <span className="error">{errors.email}</span>}
            {errors.error && <span className="error">{errors.error}</span>}
          </div>
          <div className="auth-form-group password-wrapper">
            <input
              type={showPassword ? "text" : "password"}
              name="password"
              placeholder="Пароль"
              value={formData.password}
              onChange={handleChange}
              required
            />
            <span
              className = "password-toggle"
              onClick={togglePassword}
            >
              {showPassword ? '🙈' : '👁️'} 
            </span>
            {errors.password && <span className="error">{errors.password}</span>}
          </div>
          <button className="auth-btn" type="submit" disabled={loading}>
            {loading ? 'Авторизация...' : 'Войти'}
          </button>
        </form>
        <div className="auth-footer">
          Нет аккаунта? <a href="/register">Регистрация</a>
        </div>
      </div>
    </div>
  );
};

export default Login;