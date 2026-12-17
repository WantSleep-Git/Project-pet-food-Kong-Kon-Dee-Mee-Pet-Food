import React, { useEffect, useState } from 'react';

// แถบเมนูนำทางด้านบน: ซ่อนรูปโปรไฟล์คนเมื่อยังไม่ล็อกอิน และส่งการเปลี่ยนหน้าผ่าน onNavigate
export default function Navbar({ activePage, onNavigate, currentUser }) {
  // สถานะสำหรับหยุดยิง request ซ้ำเมื่อรูปโปรไฟล์โหลดไม่สำเร็จ
  const [avatarBroken, setAvatarBroken] = useState(false);

  // ดึง URL รูปโปรไฟล์ของผู้ใช้ที่ล็อกอินอยู่
  const avatarUrl =
    currentUser?.Profile_Picture ||
    currentUser?.profilePic ||
    '';

  useEffect(() => {
    setAvatarBroken(false);
  }, [avatarUrl]);

  // ข้อความแสดงชื่อและอีเมลเมื่อชี้ที่รูปโปรไฟล์
  const displayName = currentUser
    ? `${currentUser.A_First_Name || currentUser.Username} (${currentUser.Email})`
    : 'Guest';

  return (
    <header className="top-navbar">
      <div className="navbar-inner-container">
        <div className="navbar-left-group">
          <a
            href="#home"
            className="brand-logo-link"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('home');
            }}
          >
            <img
              src="/HomeLogo.png"
              alt="Logo"
              className="brand-logo-icon"
            />
            <span className="brand-title-text">Kong Kon Dee Mee Pet Food</span>
          </a>

          <nav className="main-nav-menu">
            <a
              href="#home"
              className={`nav-menu-item ${activePage === 'home' ? 'active' : ''}`}
              onClick={(e) => {
                e.preventDefault();
                onNavigate('home');
              }}
            >
              Home
            </a>
            <a
              href="#search"
              className={`nav-menu-item ${activePage === 'search' ? 'active' : ''}`}
              onClick={(e) => {
                e.preventDefault();
                onNavigate('search');
              }}
            >
              Search Products
            </a>
            <a
              href="#team"
              className={`nav-menu-item ${activePage === 'team' ? 'active' : ''}`}
              onClick={(e) => {
                e.preventDefault();
                onNavigate('team');
              }}
            >
              About Us
            </a>
            <span className="nav-menu-divider">|</span>
            <a
              href="#product-manage"
              className={`nav-menu-item ${activePage === 'product-manage' ? 'active' : ''}`}
              onClick={(e) => {
                e.preventDefault();
                onNavigate('product-manage');
              }}
            >
              Product Management
            </a>
            <a
              href="#user-manage"
              className={`nav-menu-item ${activePage === 'user-manage' ? 'active' : ''}`}
              onClick={(e) => {
                e.preventDefault();
                onNavigate('user-manage');
              }}
            >
              User Management
            </a>
          </nav>
        </div>

        <div className="navbar-right-group">
          <a
            href="#login"
            className="admin-login-outline-btn"
            title={displayName}
            onClick={(e) => {
              e.preventDefault();
              onNavigate('login');
            }}
          >
            {currentUser ? currentUser.Username : 'Admin Login'}
          </a>

          {/* ส่วนแสดงรูป Admin Profile ขวาบน */}
          {!avatarBroken && avatarUrl ? (
            <img
              src={avatarUrl}
              alt="Admin Profile"
              title={displayName}
              className="nav-avatar-img"
              style={{
                width: '36px',
                height: '36px',
                borderRadius: '50%',
                objectFit: 'cover',
                display: 'block',
                flexShrink: 0
              }}
              onError={(e) => {
                e.currentTarget.onerror = null;
                setAvatarBroken(true);
              }}
            />
          ) : (
            <div className="nav-avatar-fallback" title={displayName}>
              {(currentUser?.Username || currentUser?.username || 'A').charAt(0).toUpperCase()}
            </div>
          )}
        </div>
      </div>
    </header>
  );
}