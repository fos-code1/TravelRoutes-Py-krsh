// src/App.jsx
import React, { useState, useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Header from './components/Header.jsx';
import Register from './components/Auth/Register.jsx';
import Login from './components/Auth/Login.jsx';
import Feed from './components/Feed.jsx';
import Profile from './components/Profile.jsx'; 
import { getCurrentUser } from './services/api.js';


function App() {
  const [currentUser, setCurrentUser] = useState(null);
  const [loadingUser, setLoadingUser] = useState(true);
  

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const res = await getCurrentUser();
        setCurrentUser(res.data);
        localStorage.setItem('isLoggedIn', 'true');
      } catch (err) {
        localStorage.removeItem('isLoggedIn');
        localStorage.removeItem('access');
        localStorage.removeItem('refresh');
      } finally {
        setLoadingUser(false);
      }
    };
    checkAuth();
  }, []);


  const handleLoginSuccess = async (loginData) => {
    localStorage.setItem('access', loginData.access);
    localStorage.setItem('refresh', loginData.refresh);
    localStorage.setItem('isLoggedIn', 'true');

  setLoadingUser(true);
  try {
    const res = await getCurrentUser(); // подтягиваем профиль пользователя
    setCurrentUser(res.data);
  } catch (err) {
    console.error(err);
    setCurrentUser(null);
    localStorage.removeItem('access');
    localStorage.removeItem('refresh');
    localStorage.removeItem('isLoggedIn');
  } finally {
    setLoadingUser(false);
  }
  };

  const handleRegisterSuccess = (userData) => {
   setCurrentUser(userData);
  };

  const handleLogout = () => {
    localStorage.removeItem('isLoggedIn');
    localStorage.removeItem('access');
    localStorage.removeItem('refresh');
    setCurrentUser(null);
  };

 

  if (loadingUser) {
    return <div className="loader">Загрузка...</div>;
  }

  return (
    <>
      <Header currentUser={currentUser} onLogout={handleLogout} />
      <main>
        <Routes>
          <Route
            path="/"
            element= {<Navigate to="/feed" replace />}
          />
          <Route
            path="/feed"
            element={currentUser ? <Feed currentUser={currentUser} /> : <Navigate to="/login" replace />}
          />
          <Route
            path="/profile"
            element={currentUser ? <Profile currentUser={currentUser} onProfileUpdated={setCurrentUser} /> : <Navigate to="/login" replace />}
          />
          <Route
            path="/login"
            element={
              currentUser ? <Navigate to="/feed" replace /> : <Login onLoginSuccess={handleLoginSuccess} />
            }
          />
          <Route 
            path="/register" 
            element={<Register onRegisterSuccess={handleRegisterSuccess} />} 
          />
        </Routes>
      </main>
    </>
  );
}

export default App;