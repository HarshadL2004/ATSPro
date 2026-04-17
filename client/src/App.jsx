
import React from "react";
import { useEffect, useState } from "react";
import { Routes, Route, Navigate, Link } from "react-router-dom";
import Login from "./components/Login.jsx";
import Register from "./components/Register.jsx";
import Dashboard from "./components/Dashboard.jsx";
// import './styles.css'
export default function App() {
  const [token, setToken] = useState(localStorage.getItem("token"));

  useEffect(() => {
    if (token) localStorage.setItem("token", token);
  }, [token]);

  return (
    <div className="container">
      <div className="nav">
        <div className="brand">ATSPro</div>
        <div>
          {!token ? (
            <>
              <Link to="/login"><button className="btn">Login</button></Link>
              <Link to="/register"><button className="btn">Register</button></Link>
            </>
          ) : (
            <button className="btn" onClick={() => { localStorage.removeItem('token'); setToken(null); }}>Logout</button>
          )}
        </div>
      </div>

      <Routes>
        <Route path="/login" element={<Login setToken={setToken} />} />
        <Route path="/register" element={<Register />} />
        <Route path="/" element={token ? <Dashboard token={token} /> : <Navigate to="/login" />} />
      </Routes>
    </div>
  );
}
