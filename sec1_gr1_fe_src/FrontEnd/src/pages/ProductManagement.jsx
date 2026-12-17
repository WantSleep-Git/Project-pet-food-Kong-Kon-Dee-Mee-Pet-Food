import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { fetchAllProducts, updateProduct, deleteProduct } from '../sec1_gr1_ws_src/apiService';
import '../styles/theme-variables.css';
import '../styles/product-manage.css';

// แมพ Category_ID เป็นชื่อหมวดหมู่
const categoryIdToName = {
  'CAT-01': 'Cats',
  'DOG-01': 'Dogs',
  'BRD-01': 'Birds',
  'EXO-01': 'Exotics'
};

// หน้าจัดการสต็อกสินค้า (ProductManagement): แสดงตาราง ค้นหา กรอง แก้ไข (UPDATE) และลบ (DELETE) สินค้า
export default function ProductManagePage({ onNavigate, onSelectProduct }) {
  const [products, setProducts] = useState([]); // รายการสินค้าทั้งหมดจากฐานข้อมูล
  const [loading, setLoading] = useState(true); // สถานะกำลังโหลดข้อมูล
  const [searchKeyword, setSearchKeyword] = useState(''); // คำค้นหาชื่อหรือรหัสสินค้า
  const [selectedCategory, setSelectedCategory] = useState('All'); // หมวดหมู่ที่เลือกกรอง
  const [selectedStatus, setSelectedStatus] = useState('All'); // สถานะที่เลือกกรอง
  const [currentPage, setCurrentPage] = useState(1); // หน้าปัจจุบันของตาราง
  const itemsPerPage = 5; // จำนวนแถวสินค้าต่อ 1 หน้า

  // State สำหรับเก็บข้อมูลสินค้าที่กำลังเปิดฟอร์มแก้ไข (null = ปิดฟอร์ม)
  const [editingProduct, setEditingProduct] = useState(null);
  const [updating, setUpdating] = useState(false); // สถานะกำลังบันทึกการแก้ไข

  // ดึงข้อมูลสินค้าทั้งหมดจาก BackEnd และอัปเดต state products
  const loadProducts = useCallback(async () => {
    setLoading(true);
    try {
      const rows = await fetchAllProducts();
      setProducts(Array.isArray(rows) ? rows : (rows?.data || []));
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  // โหลดรายการสินค้าครั้งแรกเมื่อเปิดหน้านี้
  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  // กรองสินค้าตามคำค้นหา หมวดหมู่ และสถานะ
  const filteredProducts = useMemo(() => {
    const q = searchKeyword.trim().toLowerCase();
    return products.filter((item) => {
      const matchText =
        !q ||
        (item.Product_Name && item.Product_Name.toLowerCase().includes(q)) ||
        (item.Product_ID && item.Product_ID.toLowerCase().includes(q));

      const itemCatName =
        item.Category_Name || categoryIdToName[item.Category_ID] || item.Category_ID;
      const matchCat = selectedCategory === 'All' || itemCatName === selectedCategory;
      const matchStatus = selectedStatus === 'All' || item.Product_Status === selectedStatus;

      return matchText && matchCat && matchStatus;
    });
  }, [products, searchKeyword, selectedCategory, selectedStatus]);

  // คำนวณเลขหน้าและตัดแถวสินค้าที่จะแสดงในหน้าปัจจุบัน
  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / itemsPerPage));
  const safePage = Math.min(currentPage, totalPages);
  const startIdx = (safePage - 1) * itemsPerPage;
  const pageItems = filteredProducts.slice(startIdx, startIdx + itemsPerPage);

  // เปิดฟอร์มแก้ไขพร้อมเติมข้อมูลสินค้าเดิมจากแถวที่กด Edit (หยุด event ไม่ให้ไปเปิดหน้ารายละเอียดซ้อน)
  const handleStartEdit = (e, item) => {
    e.stopPropagation();
    setEditingProduct({
      Product_ID: item.Product_ID,
      Product_Name: item.Product_Name || '',
      Category_ID: item.Category_ID || 'CAT-01',
      Product_Status: item.Product_Status || 'Active',
      Picture: item.Picture || '',
      Price: item.Price ?? '',
      Net_Contents: item.Net_Contents || '',
      Rating: item.Rating ?? item.Review ?? '5.00',
      Ingredients: item.Ingredients || '',
      Origin: item.Origin || ''
    });
  };

  // อัปเดตค่าในฟอร์มแก้ไขตามช่องที่ถูกพิมพ์หรือเลือก
  const handleEditChange = (e) => {
    const { name, value } = e.target;
    setEditingProduct((prev) => ({ ...prev, [name]: value }));
  };

  // ส่งข้อมูลที่แก้ไขไปอัปเดตที่ BackEnd แล้วโหลดรายการสินค้าใหม่
  const handleUpdateSubmit = async (e) => {
    e.preventDefault();
    if (!editingProduct) return;
    setUpdating(true);
    try {
      const payload = {
        Product_Name: editingProduct.Product_Name,
        Category_ID: editingProduct.Category_ID,
        Product_Status: editingProduct.Product_Status,
        Picture: editingProduct.Picture,
        Price: Number(parseFloat(editingProduct.Price).toFixed(2)),
        Net_Contents: editingProduct.Net_Contents,
        Rating: Number(parseFloat(editingProduct.Rating).toFixed(2)),
        Ingredients: editingProduct.Ingredients,
        Origin: editingProduct.Origin
      };

      const res = await updateProduct(editingProduct.Product_ID, payload);
      if (res && (res.success || res.ok || !res.error)) {
        alert('อัปเดตสินค้าเรียบร้อยแล้ว');
        setEditingProduct(null);
        await loadProducts();
      } else {
        alert(res?.message || 'อัปเดตสินค้าไม่สำเร็จ');
      }
    } catch (err) {
      console.error(err);
      alert('เกิดข้อผิดพลาดในการอัปเดตสินค้า');
    } finally {
      setUpdating(false);
    }
  };

  // ยืนยันและส่งคำสั่งลบสินค้าไปยัง BackEnd แล้วโหลดรายการสินค้าใหม่
  const handleDeleteProduct = async (e, item) => {
    e.stopPropagation();
    const ok = window.confirm(`ยืนยันการลบสินค้า "${item.Product_Name}" (${item.Product_ID})?`);
    if (!ok) return;

    try {
      const res = await deleteProduct(item.Product_ID);
      if (res && (res.success || res.ok || !res.error)) {
        alert('ลบสินค้าเรียบร้อยแล้ว');
        if (editingProduct?.Product_ID === item.Product_ID) {
          setEditingProduct(null);
        }
        await loadProducts();
      } else {
        alert(res?.message || 'ลบสินค้าไม่สำเร็จ');
      }
    } catch (err) {
      console.error(err);
      alert('เกิดข้อผิดพลาดในการลบสินค้า');
    }
  };

  return (
    <main id="product-management-main" className="inventory-page-container">
      {/* ส่วนหัวหน้าและปุ่มเปิดหน้าเพิ่มสินค้าใหม่ */}
      <div className="inventory-header-row">
        <div>
          <div className="breadcrumb-eyebrow">Admin Portal &gt; <span>Catalog Control</span></div>
          <h1 className="page-main-heading">Pet Food Inventory Management</h1>
        </div>

        {onNavigate && (
          <button
            type="button"
            className="btn-add-product-solid"
            onClick={() => onNavigate('add-product')}
          >
            + Add Product
          </button>
        )}
      </div>

      {/* ฟอร์มแก้ไขข้อมูลสินค้า (แสดงเฉพาะเมื่อกดปุ่ม Edit ที่แถวสินค้า) */}
      {editingProduct && (
        <form
          onSubmit={handleUpdateSubmit}
          className="inventory-table-card"
          style={{ padding: '24px', marginBottom: '20px', display: 'flex', flexDirection: 'column', gap: '14px' }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2 style={{ fontSize: '18px', fontWeight: 700 }}>
              Edit Product: {editingProduct.Product_ID}
            </h2>
            <button
              type="button"
              className="admin-login-outline-btn"
              onClick={() => setEditingProduct(null)}
            >
              Cancel
            </button>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
            <div>
              <label className="form-label">Product Name</label>
              <input
                type="text"
                name="Product_Name"
                className="toolbar-search-input"
                style={{ paddingLeft: '14px' }}
                value={editingProduct.Product_Name}
                onChange={handleEditChange}
                required
              />
            </div>

            <div>
              <label className="form-label">Category</label>
              <select
                name="Category_ID"
                className="toolbar-select-box"
                style={{ width: '100%' }}
                value={editingProduct.Category_ID}
                onChange={handleEditChange}
              >
                <option value="CAT-01">CAT-01 (Cats)</option>
                <option value="DOG-01">DOG-01 (Dogs)</option>
                <option value="BRD-01">BRD-01 (Birds)</option>
                <option value="EXO-01">EXO-01 (Exotics)</option>
              </select>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: '14px' }}>
            <div>
              <label className="form-label">Price (THB)</label>
              <input
                type="number"
                step="0.01"
                min="0"
                max="99999999.99"
                name="Price"
                className="toolbar-search-input"
                style={{ paddingLeft: '14px' }}
                value={editingProduct.Price}
                onChange={handleEditChange}
                required
              />
            </div>

            <div>
              <label className="form-label">Net Contents</label>
              <input
                type="text"
                name="Net_Contents"
                className="toolbar-search-input"
                style={{ paddingLeft: '14px' }}
                value={editingProduct.Net_Contents}
                onChange={handleEditChange}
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
                value={editingProduct.Rating}
                onChange={handleEditChange}
                required
              />
            </div>

            <div>
              <label className="form-label">Status</label>
              <select
                name="Product_Status"
                className="toolbar-select-box"
                style={{ width: '100%' }}
                value={editingProduct.Product_Status}
                onChange={handleEditChange}
              >
                <option value="Active">Active</option>
                <option value="Out of Stock">Out of Stock</option>
              </select>
            </div>
          </div>

          <div>
            <label className="form-label">Ingredients</label>
            <input
              type="text"
              name="Ingredients"
              className="toolbar-search-input"
              style={{ paddingLeft: '14px' }}
              value={editingProduct.Ingredients}
              onChange={handleEditChange}
              required
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
            <div>
              <label className="form-label">Origin</label>
              <input
                type="text"
                name="Origin"
                className="toolbar-search-input"
                style={{ paddingLeft: '14px' }}
                value={editingProduct.Origin}
                onChange={handleEditChange}
                required
              />
            </div>

            <div>
              <label className="form-label">Picture URL / Path</label>
              <input
                type="text"
                name="Picture"
                className="toolbar-search-input"
                style={{ paddingLeft: '14px' }}
                value={editingProduct.Picture}
                onChange={handleEditChange}
                required
              />
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
            <button type="submit" className="btn-add-product-solid" disabled={updating}>
              {updating ? 'Updating...' : 'Update Product'}
            </button>
          </div>
        </form>
      )}

      {/* แถบค้นหาสินค้าและตัวกรองหมวดหมู่ / สถานะ */}
      <div className="inventory-filter-toolbar">
        <div className="toolbar-search-box">
          <input
            type="text"
            className="toolbar-search-input"
            placeholder="Search by Product ID or Name..."
            value={searchKeyword}
            onChange={(e) => {
              setSearchKeyword(e.target.value);
              setCurrentPage(1);
            }}
          />
        </div>

        <select
          className="toolbar-select-box"
          value={selectedCategory}
          onChange={(e) => {
            setSelectedCategory(e.target.value);
            setCurrentPage(1);
          }}
        >
          <option value="All">All Species / Categories</option>
          <option value="Cats">Cats</option>
          <option value="Dogs">Dogs</option>
          <option value="Birds">Birds</option>
          <option value="Exotics">Exotics</option>
        </select>

        <select
          className="toolbar-select-box"
          value={selectedStatus}
          onChange={(e) => {
            setSelectedStatus(e.target.value);
            setCurrentPage(1);
          }}
        >
          <option value="All">All Statuses</option>
          <option value="Active">Active</option>
          <option value="Out of Stock">Out of Stock</option>
        </select>
      </div>

      {/* ตารางแสดงรายการสินค้าและปุ่ม Edit / Delete */}
      <div className="inventory-table-card">
        <table className="inventory-data-table">
          <thead>
            <tr>
              <th>PRODUCT</th>
              <th>SKU / ID</th>
              <th>CATEGORY</th>
              <th>PRICE</th>
              <th>STATUS</th>
              <th>ACTIONS</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan="6" style={{ textAlign: 'center', padding: '24px' }}>
                  Loading products...
                </td>
              </tr>
            ) : pageItems.length === 0 ? (
              <tr>
                <td colSpan="6" style={{ textAlign: 'center', padding: '24px' }}>
                  No products found.
                </td>
              </tr>
            ) : (
              pageItems.map((item) => (
                <tr
                  key={item.Product_ID}
                  style={{ cursor: 'pointer' }}
                  onClick={() => onSelectProduct && onSelectProduct(item, 'product-manage')}
                >
                  <td>
                    <div className="food-cell">
                      <img src={item.Picture} alt={item.Product_Name} className="food-img" />
                      <div>
                        <div className="food-title">{item.Product_Name}</div>
                        <div className="food-brand">{item.Net_Contents}</div>
                      </div>
                    </div>
                  </td>
                  <td className="sku-text">{item.Product_ID}</td>
                  <td>
                    <span className="badge-tag-species">
                      {item.Category_Name || item.Category_ID}
                    </span>
                  </td>
                  <td className="base-price">฿{Number(item.Price).toFixed(2)}</td>
                  <td>
                    <span className={`status-pill ${item.Product_Status === 'Active' ? 'active' : 'oos'}`}>
                      {item.Product_Status}
                    </span>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button
                        type="button"
                        className="admin-login-outline-btn"
                        onClick={(e) => handleStartEdit(e, item)}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        className="status-pill oos"
                        onClick={(e) => handleDeleteProduct(e, item)}
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>

        {/* แถบปุ่มเปลี่ยนหน้าของตาราง */}
        {filteredProducts.length > itemsPerPage && (
          <div className="table-pagination-bar">
            <span className="pagination-status-text">
              Showing {startIdx + 1}–{Math.min(startIdx + itemsPerPage, filteredProducts.length)} of {filteredProducts.length} entries
            </span>
            <div className="pagination-buttons-group">
              <button
                type="button"
                className="page-nav-btn"
                disabled={safePage === 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              >
                &lt;
              </button>
              {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((num) => (
                <button
                  key={num}
                  type="button"
                  className={`page-num-btn ${num === safePage ? 'active' : ''}`}
                  onClick={() => setCurrentPage(num)}
                >
                  {num}
                </button>
              ))}
              <button
                type="button"
                className="page-nav-btn"
                disabled={safePage === totalPages}
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              >
                &gt;
              </button>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}