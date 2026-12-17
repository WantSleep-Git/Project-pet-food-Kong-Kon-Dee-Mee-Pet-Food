import React from 'react';

// แปลงลิงก์ Facebook ให้มี https:// ครบถ้วนก่อนนำไปใส่ใน href
function normalizeFacebookUrl(rawUrl) {
  const trimmed = String(rawUrl || '').trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
    return trimmed;
  }
  return `https://${trimmed}`;
}

export default function AboutTeamPage() {
  // รายชื่อสมาชิกในทีม: ใส่ลิงก์ Facebook ของแต่ละคนในช่อง facebook ได้เลย
  const members = [
    {
      id: 'EMP-001',
      name: 'Thunyanun Triamlumlert',
      role: 'Manager (Tier 1)',
      email: 'thunyanun.tri@student.mahidol.edu',
      img: '/Screenshot 2026-05-22 222609 1.png',
      facebook: 'https://www.facebook.com/asterion.the.goat' // <-- ใส่ลิงก์ Facebook ของ Thunyanun ตรงนี้
    },
    {
      id: 'EMP-002',
      name: 'Achira Srivorarakkana',
      role: 'Stock Specialist (Tier 2)',
      email: 'achrira.sri@student.mahidol.edu',
      img: '/Screenshot 2026-08-09 210753 1.png',
      facebook: 'https://www.facebook.com/achira.sriworalukkana' // <-- ใส่ลิงก์ Facebook ของ Achira ตรงนี้
    },
    {
      id: 'EMP-003',
      name: 'Anan',
      role: 'Stock Specialist (Tier 2)',
      email: 'anan@student.mahidol.edu',
      img: '/Screenshot 2026-11-05 222818.png',
      facebook: 'https://www.facebook.com/khi.ceiyw.xrxy.cang.2024' // <-- ใส่ลิงก์ Facebook ของ Anan ตรงนี้
    },
    {
      id: 'EMP-004',
      name: 'Akarawin Chatsriudomsuk',
      role: 'IT Support (Tier 2)',
      email: 'akarawin.cha@student.mahidol.edu',
      img: '/Screenshot 2026-08-09 211633 1.png',
      facebook: 'https://www.facebook.com/akrawin.aun'
    },
    {
      id: 'EMP-005',
      name: 'Navapol Thantiworaphan',
      role: 'Owner (Tier 1)',
      email: 'navapol.tha@student.mahidol.edu',
      img: '/image 7.png',
      facebook: 'https://www.facebook.com/navapol.tn.1'
    }
  ];

  return (
    <main className="inventory-page-container">
      <div className="inventory-header-row">
        <div>
          <div className="breadcrumb-eyebrow">About Us &gt; <span>Our Team</span></div>
          <h1 className="page-main-heading">Meet the Kong Kon Dee Mee Pet Food Team</h1>
          <p className="page-sub-description">
            Dedicated specialists ensuring every pet receives safe, balanced, and wholesome nutrition.
          </p>
        </div>
      </div>

      {/* แสดงการ์ดข้อมูลสมาชิกแต่ละคน */}
      <div className="inventory-kpi-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}>
        {members.map((m) => {
          const fbUrl = normalizeFacebookUrl(m.facebook);

          return (
            <div
              key={m.id}
              className="kpi-stat-card"
              style={{ flexDirection: 'column', textAlign: 'center', padding: '24px' }}
            >
              <img
                src={m.img}
                alt={m.name}
                style={{ width: '80px', height: '80px', borderRadius: '50%', objectFit: 'cover' }}
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.style.display = 'none';
                }}
              />
              <span className="badge-tag-species">{m.role}</span>
              <div className="food-title" style={{ fontSize: '16px' }}>{m.name}</div>
              <div className="food-brand">{m.email}</div>

              {/* โลโก้ Facebook อยู่หน้าข้อความลิงก์ด้านล่างของการ์ด */}
              {fbUrl && (
                <a
                  href={fbUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '6px',
                    marginTop: '10px',
                    fontSize: '13px',
                    color: '#1877f2',
                    textDecoration: 'none',
                    fontWeight: 500,
                    wordBreak: 'break-all'
                  }}
                >
                  <i
                    className="fa-brands fa-facebook"
                    style={{ fontSize: '15px', flexShrink: 0 }}
                    aria-hidden="true"
                  ></i>
                  <span>{fbUrl}</span>
                </a>
              )}
            </div>
          );
        })}
      </div>
    </main>
  );
}