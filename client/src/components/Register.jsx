
import React from "react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { register } from "../api/api";

export default function Register() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const nav = useNavigate();

  const submit = async () => {
    try {
      await register({ name, email, password });
      nav("/login");
    } catch (error) {
      console.error("Register failed:", error);
      alert(error.response?.data?.msg || "Registration failed. Check your connection and try again.");
    }
  };

  return (
    <div className="card" style={{maxWidth: 420, margin: "40px auto"}}>
      <h2>Create account</h2>
      <input className="form-input" placeholder="Name" onChange={e=>setName(e.target.value)} />
      <input className="form-input" placeholder="Email" onChange={e=>setEmail(e.target.value)} />
      <input className="form-input" type="password" placeholder="Password" onChange={e=>setPassword(e.target.value)} />
      <button className="btn primary lg" onClick={submit}>Register</button>
    </div>
  );
}
