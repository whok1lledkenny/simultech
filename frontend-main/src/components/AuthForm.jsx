import React, { useState } from "react";
import axios from "axios";
import { useNavigate, Link } from "react-router-dom";
import { API_BASE_URL } from "../config/api";
import "./AuthForm.css";

const AuthForm = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [middleName, setMiddleName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!isLogin && password !== confirmPassword) {
      setError("Пароли не совпадают");
      return;
    }

    setLoading(true);

    try {
      if (isLogin) {
        const res = await axios.post(`${API_BASE_URL}/auth/sign-in`, {
          email,
          password,
        });

        if (res.data) {
          localStorage.setItem("token", res.data);
          localStorage.setItem("email", email);
          setSuccess("Успешный вход");
          navigate("/profile");
        }
      } else {
        const res = await axios.post(`${API_BASE_URL}/auth/sign-up`, {
          firstName,
          lastName,
          middleName,
          email,
          password,
        });

        setSuccess(res.data || "Регистрация успешна");
      }
    } catch (err) {
      if (!isLogin && err.response?.status === 400) {
        setError("Пользователь с таким email уже существует");
      } else if (err.response?.status === 500) {
        setError("Внутренняя ошибка сервера. Попробуйте позже.");
      } else if (typeof err.response?.data === "string") {
        setError(err.response.data);
      } else {
        setError("Ошибка при отправке запроса");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <h2>{isLogin ? "Вход" : "Регистрация"}</h2>
      <form onSubmit={handleSubmit}>
        {!isLogin && (
          <>
            <div className="form-group">
              <label htmlFor="lastName">Фамилия</label>
              <input
                type="text"
                id="lastName"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="firstName">Имя</label>
              <input
                type="text"
                id="firstName"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="middleName">Отчество</label>
              <input
                type="text"
                id="middleName"
                value={middleName}
                onChange={(e) => setMiddleName(e.target.value)}
              />
            </div>
          </>
        )}

        <div className="form-group">
          <label htmlFor="email">Email</label>
          <input
            type="email"
            id="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>

        <div className="form-group password-group">
          <label htmlFor="password">Пароль</label>
          <div className="password-wrapper">
            <input
              type={showPassword ? "text" : "password"}
              id="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <button
              type="button"
              className="toggle-password"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? "Скрыть" : "Показать"}
            </button>
          </div>
        </div>

        {!isLogin && (
          <div className="form-group password-group">
            <label htmlFor="confirmPassword">Подтверждение пароля</label>
            <div className="password-wrapper">
              <input
                type={showPassword ? "text" : "password"}
                id="confirmPassword"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
              />
            </div>
          </div>
        )}

        {error && <p className="error">{error}</p>}
        {success && <p className="success">{success}</p>}

        <button type="submit" className="submit-btn" disabled={loading}>
          {loading ? "Загрузка..." : isLogin ? "Войти" : "Зарегистрироваться"}
        </button>
      </form>

      <div className="auth-links">
        {isLogin ? (
          <>
            <p>
              <Link to="/forgot-password">Забыли пароль?</Link>
            </p>
            <p>
              Еще нет аккаунта?{" "}
              <button type="button" onClick={() => setIsLogin(false)}>
                Зарегистрируйтесь
              </button>
            </p>
          </>
        ) : (
          <p>
            Уже есть аккаунт?{" "}
            <button type="button" onClick={() => setIsLogin(true)}>
              Войдите
            </button>
          </p>
        )}
      </div>
    </div>
  );
};

export default AuthForm;
