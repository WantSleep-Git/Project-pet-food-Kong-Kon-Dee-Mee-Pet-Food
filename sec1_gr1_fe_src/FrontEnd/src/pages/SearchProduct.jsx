import React, { useEffect, useMemo, useState } from 'react';
import { fetchAllProducts } from '../sec1_gr1_ws_src/apiService';

// แมพ Category_ID จากฐานข้อมูลให้เป็นชื่อหมวดหมู่ที่อ่านง่าย
const categoryIdToName = {
  'CAT-01': 'Cats',
  'DOG-01': 'Dogs',
  'BRD-01': 'Birds',
  'EXO-01': 'Exotics'
};

// หน้าค้นหาสินค้า (SearchProduct): ค้นหาคำสำคัญ กรองหมวดหมู่/เรตติ้ง แบ่งหน้า และเปิดหน้ารายละเอียดสินค้า
export default function SearchProductPage({ initialCategory = 'All', onSelectProduct }) {
  const [products, setProducts] = useState([]); // รายการสินค้าทั้งหมดจากฐานข้อมูล
  const [keyword, setKeyword] = useState(''); // คำค้นหาจากชื่อหรือรหัสสินค้า
  const [category, setCategory] = useState(initialCategory); // หมวดหมู่ที่เลือกกรอง
  const [minRating, setMinRating] = useState('All'); // คะแนน Rating ขั้นต่ำที่เลือกกรอง
  const [currentPage, setCurrentPage] = useState(1); // หมายเลขหน้าปัจจุบันของการแบ่งหน้า
  const itemsPerPage = 8; // จำนวนการ์ดสินค้าต่อ 1 หน้า

  // ซิงก์หมวดหมู่เริ่มต้น หากกดมาจากหน้า HomePage
  useEffect(() => {
    setCategory(initialCategory || 'All');
  }, [initialCategory]);

  // ดึงข้อมูลสินค้าทั้งหมดจาก BackEnd เมื่อเปิดหน้านี้
  useEffect(() => {
    fetchAllProducts()
      .then(setProducts)
      .catch((err) => console.error(err));
  }, []);

  // กรองรายการสินค้าตามคำค้นหา หมวดหมู่ และคะแนน Rating ขั้นต่ำ
  const filtered = useMemo(() => {
    const q = keyword.trim().toLowerCase();
    return products.filter((item) => {
      const matchText =
        !q ||
        (item.Product_Name && item.Product_Name.toLowerCase().includes(q)) ||
        (item.Product_ID && item.Product_ID.toLowerCase().includes(q));

      const itemCatName =
        item.Category_Name || categoryIdToName[item.Category_ID] || item.Category_ID;
      const matchCat = category === 'All' || itemCatName === category;

      const score = Number(item.Review ?? item.review ?? item.Rating ?? item.rating ?? 0);
      const matchRating = minRating === 'All' || score >= Number(minRating);

      return matchText && matchCat && matchRating;
    });
  }, [products, keyword, category, minRating]);

  // คำนวณจำนวนหน้าทั้งหมดและตัดเฉพาะสินค้าที่จะแสดงในหน้าปัจจุบัน
  const totalPages = Math.max(1, Math.ceil(filtered.length / itemsPerPage));
  const safePage = Math.min(currentPage, totalPages);
  const pageItems = filtered.slice((safePage - 1) * itemsPerPage, safePage * itemsPerPage);

  return (
    <main className="inventory-page-container">
      <div className="inventory-header-row">
        <div>
          <div className="breadcrumb-eyebrow">Catalog &gt; <span>All Recipes</span></div>
          <h1 className="page-main-heading">Search Pet Food Products</h1>
        </div>
      </div>

      {/* แถบค้นหาชื่อ/รหัสสินค้า และตัวกรองหมวดหมู่ + คะแนน Rating ขั้นต่ำ */}
      <div className="inventory-filter-toolbar">
        <div className="toolbar-search-box">
          <i className="fa-solid fa-magnifying-glass search-glass-icon"></i>
          <input
            type="text"
            className="toolbar-search-input"
            placeholder="Search recipe name or product ID..."
            value={keyword}
            onChange={(e) => {
              setKeyword(e.target.value);
              setCurrentPage(1); // รีเซ็ตกลับไปหน้า 1 เมื่อคำค้นหาเปลี่ยน
            }}
          />
        </div>

        <select
          className="toolbar-select-box"
          value={category}
          onChange={(e) => {
            setCategory(e.target.value);
            setCurrentPage(1); // รีเซ็ตกลับไปหน้า 1 เมื่อหมวดหมู่เปลี่ยน
          }}
        >
          <option value="All">All Species</option>
          <option value="Cats">Cats</option>
          <option value="Dogs">Dogs</option>
          <option value="Birds">Birds</option>
          <option value="Exotics">Exotics</option>
        </select>

        <select
          className="toolbar-select-box"
          value={minRating}
          onChange={(e) => {
            setMinRating(e.target.value);
            setCurrentPage(1); // รีเซ็ตกลับไปหน้า 1 เมื่อตัวกรอง Rating เปลี่ยน
          }}
          aria-label="Filter by minimum rating"
        >
          <option value="All">All Ratings</option>
          <option value="4.8">4.8★ &amp; up</option>
          <option value="4.5">4.5★ &amp; up</option>
          <option value="4.0">4.0★ &amp; up</option>
          <option value="3.5">3.5★ &amp; up</option>
        </select>
      </div>

      {/* กริดแสดงการ์ดสินค้า (กดที่การ์ดเพื่อเปิดหน้า ProductDetail) */}
      <div className="inventory-kpi-grid">
        {pageItems.map((item) => {
          const ratingVal = Number(item.Review ?? item.review ?? item.Rating ?? item.rating ?? 5);
          return (
            <div
              key={item.Product_ID}
              className="kpi-stat-card"
              style={{ flexDirection: 'column', alignItems: 'flex-start', cursor: 'pointer' }}
              onClick={() => onSelectProduct && onSelectProduct(item)}
            >
              <img
                src={item.Picture}
                alt={item.Product_Name}
                style={{ width: '100%', height: '150px', objectFit: 'contain', borderRadius: '8px' }}
              />
              <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%' }}>
                <span className="badge-tag-species">{item.Category_Name || item.Category_ID}</span>
                <span className="sku-text">★ {ratingVal.toFixed(2)}</span>
              </div>
              <div className="food-title">{item.Product_Name}</div>
              <div className="food-brand">{item.Net_Contents}</div>
              <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', marginTop: '8px' }}>
                <span className="base-price">฿{Number(item.Price).toFixed(2)}</span>
                <span className={`status-pill ${item.Product_Status === 'Active' ? 'active' : 'oos'}`}>
                  {item.Product_Status}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* แถบปุ่มเปลี่ยนหน้า (แสดงเมื่อจำนวนสินค้าเกิน itemsPerPage) */}
      {filtered.length > itemsPerPage && (
        <div className="table-pagination-bar">
          <span className="pagination-status-text">
            Page {safePage} of {totalPages} ({filtered.length} items)
          </span>
          <div className="pagination-buttons-group">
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
          </div>
        </div>
      )}
    </main>
  );
}