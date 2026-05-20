import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './components/Login';
import Register from './components/Register';
import YourResumes from './components/YourResumes';
import './styles/globals.css';

function App() {
  const [token, setToken] = useState(localStorage.getItem('token'));

  const ProtectedRoute = ({ children }) => {
    return token ? children : <Navigate to="/login" />;
  };

  const AuthRoute = ({ children }) => {
    return !token ? children : <Navigate to="/dashboard" />;
  };

  return (
    <Router>
      <Routes>
        <Route 
          path="/login" 
          element={
            <AuthRoute>
              <Login setToken={setToken} />
            </AuthRoute>
          } 
        />
        <Route 
          path="/register" 
          element={
            <AuthRoute>
              <Register setToken={setToken} />
            </AuthRoute>
          } 
        />
        <Route 
          path="/dashboard" 
          element={
            <ProtectedRoute>
              <YourResumes />
            </ProtectedRoute>
          } 
        />
        <Route path="/" element={<Navigate to={token ? "/dashboard" : "/login"} />} />
      </Routes>
    </Router>
  );
}

export default App;
