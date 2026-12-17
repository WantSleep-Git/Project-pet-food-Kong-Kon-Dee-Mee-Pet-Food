import React, { useState } from 'react';
import { createNewProduct } from '../sec1_gr1_ws_src/apiService';
import '../styles/theme-variables.css';
import '../styles/product-manage.css';

// หน้าเพิ่มสินค้าใหม่ (AddProduct): กรอกข้อมูลสินค้าครบทุกฟิลด์ ดูพรีวิวรูป และส่งไปบันทึกที่ BackEnd
export default function AddProductPage({ onNavigate }) {
  // เก็บค่าข้อมูลในฟอร์มให้ตรงกับคอลัมน์ของตาราง Product
  const [formData, setFormData] = useState({
    Product_ID: '',
    Product_Name: '',
    Category_ID: 'CAT-01',
    Product_Status: 'Active',
    Picture: '',
    Price: '',
    Net_Contents: '',
    Rating: '5.00',
    Ingredients: '',
    Origin: ''
  });
  const [saving, setSaving] = useState(false); // สถานะกำลังส่งข้อมูลไปบันทึก
  const [previewError, setPreviewError] = useState(false); // สถานะเมื่อรูปพรีวิวโหลดไม่สำเร็จ

  // อัปเดตค่า formData ตามชื่อ input/select/textarea ที่ถูกเปลี่ยน
  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === 'Picture') {
      setPreviewError(false); // รีเซ็ตสถานะ error ของรูปพรีวิวเมื่อเปลี่ยนลิงก์รูป
    }
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // ส่งข้อมูลสินค้าใหม่ไปให้ BackEnd บันทึกลงฐานข้อมูล
  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...formData,
        Price: Number(parseFloat(formData.Price).toFixed(2)),
        Rating: Number(parseFloat(formData.Rating).toFixed(2))
      };

      const res = await createNewProduct(payload);
      if (res && (res.success || res.ok || !res.error)) {
        alert('เพิ่มสินค้าใหม่เรียบร้อยแล้ว');
        onNavigate('product-manage'); // กลับไปหน้าจัดการสต็อกสินค้า
      } else {
        alert(res?.message || 'เกิดข้อผิดพลาดในการเพิ่มสินค้า');
      }
    } catch (err) {
      console.error(err);
      alert('ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้');
    } finally {
      setSaving(false);
    }
  };

  return (
    <main id="add-product-main" className="inventory-page-container" style={{ maxWidth: '780px' }}>
      {/* ส่วนหัวหน้าและปุ่มกลับไปหน้าคลังสินค้า */}
      <div className="inventory-header-row">
        <div>
          <div className="breadcrumb-eyebrow">Catalog Control &gt; <span>New Recipe</span></div>
          <h1 className="page-main-heading">Add New Food Product</h1>
        </div>
        <button
          type="button"
          className="admin-login-outline-btn"
          onClick={() => onNavigate('product-manage')}
        >
          Back to Inventory
        </button>
      </div>

      {/* ฟอร์มกรอกข้อมูลสินค้าใหม่ */}
      <form
        id="add-product-form"
        onSubmit={handleSubmit}
        className="inventory-table-card"
        style={{ padding: '28px', display: 'flex', flexDirection: 'column', gap: '16px' }}
      >
        {/* แถว 1: รหัสสินค้าและชื่อสินค้า */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '16px' }}>
          <div>
            <label className="form-label">Product ID (เช่น P-CAT-009)</label>
            <input
              type="text"
              name="Product_ID"
              className="toolbar-search-input"
              style={{ paddingLeft: '14px' }}
              value={formData.Product_ID}
              onChange={handleChange}
              required
            />
          </div>

          <div>
            <label className="form-label">Product Name</label>
            <input
              type="text"
              name="Product_Name"
              className="toolbar-search-input"
              style={{ paddingLeft: '14px' }}
              value={formData.Product_Name}
              onChange={handleChange}
              required
            />
          </div>
        </div>

        {/* แถว 2: หมวดหมู่และสถานะสินค้า */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
          <div>
            <label className="form-label">Category</label>
            <select
              name="Category_ID"
              className="toolbar-select-box"
              style={{ width: '100%' }}
              value={formData.Category_ID}
              onChange={handleChange}
            >
              <option value="CAT-01">CAT-01 (Cats)</option>
              <option value="DOG-01">DOG-01 (Dogs)</option>
              <option value="BRD-01">BRD-01 (Birds)</option>
              <option value="EXO-01">EXO-01 (Exotics)</option>
            </select>
          </div>

          <div>
            <label className="form-label">Status</label>
            <select
              name="Product_Status"
              className="toolbar-select-box"
              style={{ width: '100%' }}
              value={formData.Product_Status}
              onChange={handleChange}
            >
              <option value="Active">Active</option>
              <option value="Out of Stock">Out of Stock</option>
            </select>
          </div>
        </div>

        {/* แถว 3: ราคา ปริมาณสุทธิ และคะแนน Rating */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px' }}>
          <div>
            <label className="form-label">Price (THB)</label>
            <input
              type="number"
              step="0.01"
              min="0"
              name="Price"
              className="toolbar-search-input"
              style={{ paddingLeft: '14px' }}
              value={formData.Price}
              onChange={handleChange}
              required
            />
          </div>

          <div>
            <label className="form-label">Net Contents (เช่น 70 g, 1 kg)</label>
            <input
              type="text"
              name="Net_Contents"
              className="toolbar-search-input"
              style={{ paddingLeft: '14px' }}
              value={formData.Net_Contents}
              onChange={handleChange}
              required
            />
          </div>

          <div>
            <label className="form-label">Rating (0.00 - 5.00)</label>
            <input
              type="number"
              step="0.01"
              min="0"
              max="5"
              name="Rating"
              className="toolbar-search-input"
              style={{ paddingLeft: '14px' }}
              value={formData.Rating}
              onChange={handleChange}
              required
            />
          </div>
        </div>

        {/* ส่วนผสมของสินค้า */}
        <div>
          <label className="form-label">Ingredients</label>
          <textarea
            name="Ingredients"
            rows="2"
            className="toolbar-search-input"
            style={{ height: 'auto', padding: '10px 14px' }}
            value={formData.Ingredients}
            onChange={handleChange}
            required
          />
        </div>

        {/* แหล่งผลิต / ต้นกำเนิดสินค้า */}
        <div>
          <label className="form-label">Origin</label>
          <input
            type="text"
            name="Origin"
            className="toolbar-search-input"
            style={{ paddingLeft: '14px' }}
            value={formData.Origin}
            onChange={handleChange}
            required
          />
        </div>

        {/* ลิงก์รูปภาพสินค้าและกล่องแสดงตัวอย่างรูป (Preview) */}
        <div>
          <label className="form-label">Product Image URL หรือ Path ใน public (เช่น /Dog-img-1.png)</label>
          <input
            type="text"
            name="Picture"
            className="toolbar-search-input"
            style={{ paddingLeft: '14px' }}
            value={formData.Picture}
            onChange={handleChange}
            required
          />

          {formData.Picture.trim() !== '' && (
            <div style={{ marginTop: '12px', display: 'flex', alignItems: 'center', gap: '12px' }}>
              {!previewError ? (
                <img
                  src={formData.Picture}
                  alt="Preview"
                  onError={() => setPreviewError(true)}
                  style={{
                    width: '72px',
                    height: '72px',
                    objectFit: 'contain',
                    borderRadius: '8px',
                    border: '1px solid var(--border-subtle)',
                    background: 'var(--bg-page)'
                  }}
                />
              ) : (
                <span className="sku-text">ไม่สามารถโหลดรูปพรีวิวได้ (ตรวจสอบ URL หรือไฟล์ใน public)</span>
              )}
            </div>
          )}
        </div>

        {/* ปุ่มยกเลิกและปุ่มบันทึกเพิ่มสินค้าใหม่ */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '8px' }}>
          <button
            type="button"
            className="admin-login-outline-btn"
            onClick={() => onNavigate('product-manage')}
          >
            Cancel
          </button>
          <button type="submit" className="btn-add-product-solid" disabled={saving}>
            {saving ? 'Saving...' : 'Add Product'}
          </button>
        </div>
      </form>
    </main>
  );
}