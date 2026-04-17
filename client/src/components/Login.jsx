
import React from "react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { login } from "../api/api";

export default function Login({ setToken }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const nav = useNavigate();

  const submit = async () => {
    try {
      const res = await login({ email, password });
      setToken(res.data.token);
      nav("/");
    } catch (error) {
      console.error("Login failed:", error);
      alert(error.response?.data?.msg || "Login failed. Check your connection and credentials.");
    }
  };

  return (
    <div className="card" style={{maxWidth: 420, margin: "40px auto"}}>
      <h2>Welcome back</h2>
      <input className="form-input" placeholder="Email" onChange={e=>setEmail(e.target.value)} />
      <input className="form-input" type="password" placeholder="Password" onChange={e=>setPassword(e.target.value)} />
      <button className="btn primary lg" onClick={submit}>Login</button>
    </div>
  );
}
