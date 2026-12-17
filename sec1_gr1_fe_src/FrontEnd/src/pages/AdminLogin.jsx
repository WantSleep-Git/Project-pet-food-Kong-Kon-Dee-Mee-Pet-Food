import React, { useState } from 'react';
import { loginAdminAccount } from '../sec1_gr1_ws_src/apiService';
import '../styles/AdminLogin.css';

// หน้าจอเข้าสู่ระบบผู้ดูแลระบบ (Admin Login)
export default function AdminLoginPage({ onLoginSuccess }) {
  // State เก็บค่าที่ผู้ใช้กรอกในฟอร์มและสถานะการแสดงผล
  const [email, setEmail] = useState(''); // อีเมลที่กรอกเข้าสู่ระบบ
  const [password, setPassword] = useState(''); // รหัสผ่านที่กรอกเข้าสู่ระบบ
  const [showPassword, setShowPassword] = useState(false); // true = แสดงรหัสผ่าน, false = ซ่อนเป็นจุด
  const [errorMessage, setErrorMessage] = useState(''); // ข้อความแจ้งเตือนเมื่อล็อกอินไม่สำเร็จ
  const [isSubmitting, setIsSubmitting] = useState(false); // สถานะกำลังส่งข้อมูลไปตรวจสอบกับ BackEnd

  // ทำงานเมื่อกดปุ่ม Log In หรือกด Enter ในฟอร์ม
  const handleSubmit = async (e) => {
    e.preventDefault(); // ป้องกันเบราว์เซอร์รีเฟรชหน้าเมื่อ submit ฟอร์ม
    setErrorMessage('');
    setIsSubmitting(true);

    try {
      // ส่งอีเมลและรหัสผ่านไปให้ BackEnd ตรวจสอบกับฐานข้อมูล
      const res = await loginAdminAccount(email, password);
      if (res && (res.success || res.user)) {
        // ล็อกอินสำเร็จ ให้ส่งข้อมูล user กลับไปให้ App.jsx เปลี่ยนหน้า
        if (typeof onLoginSuccess === 'function') {
          onLoginSuccess(res.user);
        }
      } else {
        setErrorMessage((res && res.message) || 'Invalid email or password.');
      }
    } catch (err) {
      setErrorMessage('Cannot connect to server. Please try again.');
    } finally {
      setIsSubmitting(false); // คืนสถานะปุ่มให้กดได้อีกครั้ง
    }
  };

  return (
    <div className="login-page-wrapper">
      <div className="login-card">
        {/* แถบสีตกแต่งด้านบนของการ์ด */}
        <div className="card-accent-bar"></div>

        {/* ส่วนหัวการ์ด: โลโก้ ป้ายชื่อระบบ และคำอธิบาย */}
        <div className="card-header">
          <img src="/KongLogo.png" alt="Logo" className="logo" />
          <div className="badge">
            <span className="badge-dot"></span>
            Internal Workspace
          </div>
          <h1 className="portal-title">
            Kong Kon Dee Mee Pet Food<br />Staff &amp; Admin Portal
          </h1>
          <p className="portal-subtitle">Enter your credentials to access system management</p>
        </div>

        {/* ฟอร์มกรอก Email และ Password */}
        <form className="login-form" id="admin-login-form" onSubmit={handleSubmit}>
          {/* ช่องกรอก Email */}
          <div className="form-group">
            <label htmlFor="email" className="form-label">Email</label>
            <div className="input-wrapper">
              <i className="fa-regular fa-user input-icon-left"></i>
              <input
                type="email"
                id="email"
                name="mail"
                placeholder="e.g. admin@gmail.com"
                className="form-input"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (errorMessage) setErrorMessage('');
                }}
                required
              />
            </div>
            {errorMessage && (
              <span id="email-error" className="error-msg" style={{ display: 'block' }}>
                {errorMessage}
              </span>
            )}
          </div>

          {/* ช่องกรอก Password พร้อมปุ่มสลับเปิด/ปิดการมองเห็นรหัสผ่าน */}
          <div className="form-group">
            <div className="label-row">
              <label htmlFor="password" className="form-label">Password</label>
            </div>
            <div className="input-wrapper">
              <i className="fa-solid fa-lock input-icon-left"></i>
              <input
                type={showPassword ? 'text' : 'password'}
                name="passwrd"
                id="password"
                placeholder="••••••••••••"
                className="form-input"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (errorMessage) setErrorMessage('');
                }}
                required
              />
              <button
                type="button"
                className="icon-btn-right"
                id="toggle-password"
                title="Show / Hide Password"
                onClick={() => setShowPassword((prev) => !prev)}
              >
                <i className={`fa-regular ${showPassword ? 'fa-eye-slash' : 'fa-eye'}`} id="eye-icon"></i>
              </button>
            </div>
          </div>

          {/* ปุ่มกดเข้าสู่ระบบ */}
          <div className="btn-container">
            <button type="submit" className="submit-btn" disabled={isSubmitting}>
              <span>{isSubmitting ? 'Logging in...' : 'Log In'}</span>
              <i className="fa-solid fa-arrow-right"></i>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}