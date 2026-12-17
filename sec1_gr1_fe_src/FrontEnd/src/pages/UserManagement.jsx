import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  fetchAllUsers,
  AddUsers as createUser,
  UpdateUsers as updateUser,
  DelUsers as deleteUser
} from '../sec1_gr1_ws_src/apiService';

// ค่าเริ่มต้นของฟอร์มสำหรับสร้างบัญชี Admin ใหม่
const emptyAdminForm = {
  Account_ID: '',
  Emp_ID: '',
  Username: '',
  Password: '',
  Email: '',
  A_First_Name: '',
  A_Last_Name: '',
  Account_Role: 'Manager',
  Admin_Role: 'Manager',
  Tier_Tag: 'Tier1',
  Status: 'Active',
  Address: '',
  Age: '20',
  Profile_Picture: '',
  Facebook_Url: ''
};

// แปลงลิงก์ Facebook ให้มีโปรโตคอลครบถ้วนก่อนนำไปใช้ใน href
function normalizeFacebookUrl(rawUrl) {
  const trimmed = String(rawUrl || '').trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
    return trimmed;
  }
  return `https://${trimmed}`;
}

// หน้าจัดการผู้ดูแลระบบและพนักงาน (UserManagement): ค้นหา กรอง และทำ ADD / UPDATE / DELETE บัญชี Admin
export default function UserManagePage() {
  const [users, setUsers] = useState([]);
  const [searchKeyword, setSearchKeyword] = useState('');
  const [roleFilter, setRoleFilter] = useState('All');

  // โหมดฟอร์ม: null = ซ่อนฟอร์ม, 'add' = เพิ่ม Admin ใหม่, 'edit' = แก้ไขข้อมูล Admin
  const [formMode, setFormMode] = useState(null);
  const [formData, setFormData] = useState(emptyAdminForm);
  const [submitting, setSubmitting] = useState(false);

  // ดึงรายชื่อบัญชีผู้ใช้งานทั้งหมดจาก BackEnd
  const loadUsers = useCallback(async () => {
    try {
      const data = await fetchAllUsers();
      const list = Array.isArray(data) ? data : (data?.users || data?.data || []);
      setUsers(list);
    } catch (err) {
      console.error(err);
    }
  }, []);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  // กรองรายชื่อผู้ใช้งานตามคำค้นหาและ Role
  const filteredUsers = useMemo(() => {
    const q = searchKeyword.trim().toLowerCase();
    return users.filter((u) => {
      const fullName = `${u.A_First_Name || ''} ${u.A_Last_Name || ''}`.toLowerCase();
      const matchText =
        !q ||
        fullName.includes(q) ||
        (u.Username && u.Username.toLowerCase().includes(q)) ||
        (u.Email && u.Email.toLowerCase().includes(q)) ||
        (u.Account_ID && u.Account_ID.toLowerCase().includes(q));
      const matchRole = roleFilter === 'All' || u.Account_Role === roleFilter;
      return matchText && matchRole;
    });
  }, [users, searchKeyword, roleFilter]);

  // เปิดฟอร์มโหมดเพิ่ม Admin ใหม่
  const handleOpenAdd = () => {
    setFormData(emptyAdminForm);
    setFormMode('add');
  };

  // เปิดฟอร์มโหมดแก้ไข โดยดึงข้อมูลของบัญชีที่เลือกมาใส่ในฟอร์ม
  const handleOpenEdit = (u) => {
    setFormData({
      Account_ID: u.Account_ID || '',
      Emp_ID: u.Emp_ID || '',
      Username: u.Username || '',
      Password: '',
      Email: u.Email || '',
      A_First_Name: u.A_First_Name || '',
      A_Last_Name: u.A_Last_Name || '',
      Account_Role: u.Account_Role || 'Manager',
      Admin_Role: u.Admin_Role || u.Account_Role || 'Manager',
      Tier_Tag: u.Tier_Tag || 'Tier1',
      Status: u.Status || 'Active',
      Address: u.Address || '',
      Age: u.Age ?? '20',
      Profile_Picture: u.Profile_Picture || '',
      Facebook_Url: u.Facebook_Url || u.facebook_url || u.Facebook || ''
    });
    setFormMode('edit');
  };

  // อัปเดตค่าในฟอร์มตามช่อง input/select ที่เปลี่ยน
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // บันทึกข้อมูลทั้งโหมดเพิ่มใหม่ (add) และแก้ไข (edit) ไปยัง BackEnd
  const handleSaveAdmin = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const cleanFacebookUrl = formData.Facebook_Url.trim();

      if (formMode === 'add') {
        const payload = {
          ...formData,
          Facebook_Url: cleanFacebookUrl,
          Admin_Role: formData.Admin_Role || formData.Account_Role,
          Age: Number(formData.Age || 20)
        };
        const res = await createUser(payload);
        if (res && (res.success || !res.error)) {
          alert('เพิ่ม Admin เรียบร้อยแล้ว');
          setFormMode(null);
          await loadUsers();
        } else {
          alert(res?.message || 'เพิ่ม Admin ไม่สำเร็จ');
        }
      } else if (formMode === 'edit') {
        const payload = {
          Username: formData.Username,
          Email: formData.Email,
          Status: formData.Status,
          Profile_Picture: formData.Profile_Picture,
          Facebook_Url: cleanFacebookUrl,
          Account_Role: formData.Account_Role,
          Tier_Tag: formData.Tier_Tag,
          A_First_Name: formData.A_First_Name,
          A_Last_Name: formData.A_Last_Name,
          Admin_Role: formData.Admin_Role || formData.Account_Role,
          Address: formData.Address,
          Age: Number(formData.Age || 20)
        };
        if (formData.Password.trim() !== '') {
          payload.Password = formData.Password.trim();
        }

        const res = await updateUser(formData.Account_ID, payload);
        if (res && (res.success || !res.error)) {
          alert('อัปเดตข้อมูล Admin เรียบร้อยแล้ว');
          setFormMode(null);
          await loadUsers();
        } else {
          alert(res?.message || 'อัปเดต Admin ไม่สำเร็จ');
        }
      }
    } catch (err) {
      console.error(err);
      alert(err?.response?.data?.message || 'เกิดข้อผิดพลาดในการบันทึกข้อมูล Admin');
    } finally {
      setSubmitting(false);
    }
  };

  // ยืนยันและลบบัญชี Admin ออกจากระบบ
  const handleDeleteAdmin = async (u) => {
    const ok = window.confirm(
      `ยืนยันการลบบัญชี "${u.Username || u.Account_ID}" (${u.Account_ID})?`
    );
    if (!ok) return;

    try {
      const res = await deleteUser(u.Account_ID);
      if (res && (res.success || !res.error)) {
        alert('ลบ Admin เรียบร้อยแล้ว');
        if (formMode === 'edit' && formData.Account_ID === u.Account_ID) {
          setFormMode(null);
        }
        await loadUsers();
      } else {
        alert(res?.message || 'ลบ Admin ไม่สำเร็จ');
      }
    } catch (err) {
      console.error(err);
      alert(err?.response?.data?.message || 'เกิดข้อผิดพลาดในการลบ Admin');
    }
  };

  return (
    <main id="user-management-main" className="inventory-page-container">
      <div className="inventory-header-row">
        <div>
          <div className="breadcrumb-eyebrow">Admin Portal &gt; <span>Access Control</span></div>
          <h1 className="page-main-heading">Staff &amp; Admin User Management</h1>
        </div>

        <button
          type="button"
          className="btn-add-product-solid"
          onClick={handleOpenAdd}
        >
          + Add Admin
        </button>
      </div>

      {/* ฟอร์ม ADD / UPDATE Admin */}
      {formMode && (
        <form
          onSubmit={handleSaveAdmin}
          className="inventory-table-card"
          style={{ padding: '24px', marginBottom: '20px', display: 'flex', flexDirection: 'column', gap: '14px' }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2 style={{ fontSize: '18px', fontWeight: 700 }}>
              {formMode === 'add' ? 'Add New Admin' : `Update Admin: ${formData.Account_ID}`}
            </h2>
            <button
              type="button"
              className="admin-login-outline-btn"
              onClick={() => setFormMode(null)}
            >
              Cancel
            </button>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '14px' }}>
            <div>
              <label className="form-label">Account ID (เช่น ACC-101)</label>
              <input
                type="text"
                name="Account_ID"
                className="toolbar-search-input"
                style={{ paddingLeft: '14px' }}
                value={formData.Account_ID}
                onChange={handleChange}
                disabled={formMode === 'edit'}
                required
              />
            </div>

            <div>
              <label className="form-label">Emp ID (เช่น EMP-101)</label>
              <input
                type="text"
                name="Emp_ID"
                className="toolbar-search-input"
                style={{ paddingLeft: '14px' }}
                value={formData.Emp_ID}
                onChange={handleChange}
                disabled={formMode === 'edit'}
                required
              />
            </div>

            <div>
              <label className="form-label">Username</label>
              <input
                type="text"
                name="Username"
                className="toolbar-search-input"
                style={{ paddingLeft: '14px' }}
                value={formData.Username}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
            <div>
              <label className="form-label">Email</label>
              <input
                type="email"
                name="Email"
                className="toolbar-search-input"
                style={{ paddingLeft: '14px' }}
                value={formData.Email}
                onChange={handleChange}
                required
              />
            </div>

            <div>
              <label className="form-label">
                Password {formMode === 'edit' ? '(เว้นว่างหากไม่เปลี่ยน)' : ''}
              </label>
              <input
                type="text"
                name="Password"
                className="toolbar-search-input"
                style={{ paddingLeft: '14px' }}
                value={formData.Password}
                onChange={handleChange}
                required={formMode === 'add'}
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '14px' }}>
            <div>
              <label className="form-label">First Name</label>
              <input
                type="text"
                name="A_First_Name"
                className="toolbar-search-input"
                style={{ paddingLeft: '14px' }}
                value={formData.A_First_Name}
                onChange={handleChange}
                required
              />
            </div>

            <div>
              <label className="form-label">Last Name</label>
              <input
                type="text"
                name="A_Last_Name"
                className="toolbar-search-input"
                style={{ paddingLeft: '14px' }}
                value={formData.A_Last_Name}
                onChange={handleChange}
                required
              />
            </div>

            <div>
              <label className="form-label">Age</label>
              <input
                type="number"
                name="Age"
                className="toolbar-search-input"
                style={{ paddingLeft: '14px' }}
                value={formData.Age}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '14px' }}>
            <div>
              <label className="form-label">Role</label>
              <select
                name="Account_Role"
                className="toolbar-select-box"
                style={{ width: '100%' }}
                value={formData.Account_Role}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    Account_Role: e.target.value,
                    Admin_Role: e.target.value
                  }))
                }
              >
                <option value="Owner">Owner</option>
                <option value="Manager">Manager</option>
                <option value="Stock">Stock</option>
                <option value="It Support">It Support</option>
              </select>
            </div>

            <div>
              <label className="form-label">Tier</label>
              <select
                name="Tier_Tag"
                className="toolbar-select-box"
                style={{ width: '100%' }}
                value={formData.Tier_Tag}
                onChange={handleChange}
              >
                <option value="Tier1">Tier1</option>
                <option value="Tier2">Tier2</option>
              </select>
            </div>

            <div>
              <label className="form-label">Status</label>
              <select
                name="Status"
                className="toolbar-select-box"
                style={{ width: '100%' }}
                value={formData.Status}
                onChange={handleChange}
              >
                <option value="Active">Active</option>
                <option value="InActive">InActive</option>
              </select>
            </div>
          </div>

          <div>
            <label className="form-label">Address</label>
            <input
              type="text"
              name="Address"
              className="toolbar-search-input"
              style={{ paddingLeft: '14px' }}
              value={formData.Address}
              onChange={handleChange}
              required={formMode === 'add'}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
            <div>
              <label className="form-label">Profile Picture (URL หรือ Path ใน public)</label>
              <input
                type="text"
                name="Profile_Picture"
                className="toolbar-search-input"
                style={{ paddingLeft: '14px' }}
                value={formData.Profile_Picture}
                onChange={handleChange}
              />
            </div>

            <div>
              <label className="form-label">Facebook Link (เช่น https://facebook.com/username)</label>
              <input
                type="text"
                name="Facebook_Url"
                placeholder="https://facebook.com/..."
                className="toolbar-search-input"
                style={{ paddingLeft: '14px' }}
                value={formData.Facebook_Url}
                onChange={handleChange}
              />
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
            <button type="submit" className="btn-add-product-solid" disabled={submitting}>
              {submitting
                ? 'Saving...'
                : formMode === 'add'
                  ? 'Add Admin'
                  : 'Update Admin'}
            </button>
          </div>
        </form>
      )}

      {/* แถบค้นหาและกรองตาม Role */}
      <div className="inventory-filter-toolbar">
        <div className="toolbar-search-box">
          <i className="fa-solid fa-magnifying-glass search-glass-icon"></i>
          <input
            type="text"
            className="toolbar-search-input"
            placeholder="Search by name, username, or email..."
            value={searchKeyword}
            onChange={(e) => setSearchKeyword(e.target.value)}
          />
        </div>

        <select
          className="toolbar-select-box"
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
        >
          <option value="All">All Roles</option>
          <option value="Owner">Owner</option>
          <option value="Manager">Manager</option>
          <option value="Stock">Stock</option>
          <option value="It Support">IT Support</option>
        </select>
      </div>

      {/* ตารางรายชื่อผู้ดูแลระบบ */}
      <div className="inventory-table-card">
        <table className="inventory-data-table">
          <thead>
            <tr>
              <th>STAFF MEMBER</th>
              <th>ACCOUNT ID</th>
              <th>ROLE &amp; TIER</th>
              <th>STATUS</th>
              <th>ACTIONS</th>
            </tr>
          </thead>
          <tbody>
            {filteredUsers.map((u, idx) => {
              const accId = u.Account_ID || u.account_id || `row-${idx}`;
              const role = u.Account_Role || u.account_role || 'Staff';
              const tier = u.Tier_Tag || u.tier_tag || '';
              const status = u.Status || u.status || 'Active';
              const pic = u.Profile_Picture || u.profile_picture || '/Dog-img-1.png';
              const fbUrl = normalizeFacebookUrl(
                u.Facebook_Url || u.facebook_url || u.Facebook || ''
              );

              return (
                <tr key={accId}>
                  <td>
                    <div className="food-cell">
                      <img
                        src={pic}
                        alt={u.Username || u.username || accId}
                        className="food-img"
                        style={{ borderRadius: '50%', objectFit: 'cover' }}
                        onError={(e) => {
                          e.currentTarget.onerror = null;
                          e.currentTarget.src = '/Dog-img-1.png';
                        }}
                      />
                      <div>
                        <div className="food-title">
                          {u.A_First_Name || u.a_first_name
                            ? `${u.A_First_Name || u.a_first_name} ${u.A_Last_Name || u.a_last_name || ''}`
                            : (u.Username || u.username)}
                        </div>
                        <div className="food-brand">{u.Email || u.email}</div>

                        {/* โลโก้ Facebook อยู่ด้านหน้าลิงก์ */}
                        {fbUrl && (
                          <a
                            href={fbUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '6px',
                              marginTop: '4px',
                              fontSize: '12px',
                              color: '#1877f2',
                              textDecoration: 'none',
                              fontWeight: 500
                            }}
                          >
                            <i
                              className="fa-brands fa-facebook"
                              style={{ fontSize: '14px' }}
                              aria-hidden="true"
                            ></i>
                            <span>{fbUrl}</span>
                          </a>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="sku-text">{accId} ({u.Emp_ID || u.emp_id || '-'})</td>
                  <td>
                    <span className="badge-tag-species">
                      {role} {tier ? `• ${tier}` : ''}
                    </span>
                  </td>
                  <td>
                    <span className={`status-pill ${status === 'Active' ? 'active' : 'oos'}`}>
                      {status}
                    </span>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button
                        type="button"
                        className="admin-login-outline-btn"
                        onClick={() => handleOpenEdit(u)}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        className="status-pill oos"
                        onClick={() => handleDeleteAdmin(u)}
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </main>
  );
}