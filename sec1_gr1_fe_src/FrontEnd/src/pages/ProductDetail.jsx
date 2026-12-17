import React from 'react';
import '../styles/theme-variables.css';
import '../styles/product-manage.css';

// แมพ Category_ID เป็นชื่อหมวดหมู่
const categoryIdToName = {
  'CAT-01': 'Cats',
  'DOG-01': 'Dogs',
  'BRD-01': 'Birds',
  'EXO-01': 'Exotics'
};

// แปลงคะแนน Rating เป็นรูปดาวเต็ม (★) และดาวว่าง (☆) รวม 5 ดวง
function formatStars(score) {
  const num = Math.max(0, Math.min(5, Math.round(Number(score) || 0)));
  return `${'★'.repeat(num)}${'☆'.repeat(5 - num)}`;
}

// หน้าแสดงรายละเอียดสินค้าแบบเต็ม (ProductDetail) ตามข้อมูลในตาราง Product
export default function ProductDetail({ product, onBack }) {
  // กรณีไม่มีข้อมูลสินค้าที่เลือก ให้แสดงหน้าแจ้งเตือนและปุ่มย้อนกลับ
  if (!product) {
    return (
      <main id="product-detail-main" className="inventory-page-container">
        <div className="inventory-header-row">
          <h1 className="page-main-heading">Product Not Found</h1>
          <button
            type="button"
            className="admin-login-outline-btn"
            onClick={onBack}
          >
            Back
          </button>
        </div>
      </main>
    );
  }

  // ดึงและจัดรูปแบบข้อมูลสินค้าแต่ละฟิลด์ พร้อมรองรับชื่อฟิลด์สำรอง
  const rawRating =
    product.Rating ?? product.rating ?? product.Review ?? product.review ?? 0;
  const ratingText = Number(rawRating).toFixed(2);
  const priceText = Number(product.Price ?? product.price ?? 0).toFixed(2);
  const categoryId = product.Category_ID || product.category_id || '-';
  const categoryLabel =
    product.Category_Name || categoryIdToName[categoryId] || categoryId;
  const statusText = product.Product_Status || product.product_status || 'Active';
  const ingredientsText =
    product.Ingredients || product.ingredients || 'Not specified';
  const originText = product.Origin || product.origin || 'Not specified';
  const sourceText = product.Picture || product.picture || 'Not specified';

  return (
    <main id="product-detail-main" className="inventory-page-container">
      {/* ส่วนหัวหน้า แสดง breadcrumb ชื่อสินค้า และปุ่มย้อนกลับ */}
      <div className="inventory-header-row">
        <div>
          <div className="breadcrumb-eyebrow">
            Catalog &gt; {categoryLabel} &gt; <span>{product.Product_ID}</span>
          </div>
          <h1 className="page-main-heading">{product.Product_Name}</h1>
        </div>

        <button
          type="button"
          className="admin-login-outline-btn"
          onClick={onBack}
        >
          ← Back
        </button>
      </div>

      {/* กล่องแสดงรายละเอียดสินค้า แบ่งเป็นฝั่งรูปภาพและฝั่งข้อมูลรายละเอียด */}
      <div
        className="inventory-table-card"
        style={{
          padding: '28px',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
          gap: '28px',
          alignItems: 'start'
        }}
      >
        {/* ฝั่งซ้าย: รูปภาพสินค้า */}
        <div
          style={{
            backgroundColor: 'var(--bg-card-alt)',
            borderRadius: '14px',
            padding: '20px',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            minHeight: '300px'
          }}
        >
          <img
            src={product.Picture}
            alt={product.Product_Name}
            style={{
              maxWidth: '100%',
              maxHeight: '280px',
              objectFit: 'contain',
              borderRadius: '10px'
            }}
          />
        </div>

        {/* ฝั่งขวา: หมวดหมู่ สถานะ เรตติ้ง ราคา และรายละเอียดเชิงลึก */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
            <span className="badge-tag-species">
              {categoryLabel} ({categoryId})
            </span>
            <span className={`status-pill ${statusText === 'Active' ? 'active' : 'oos'}`}>
              {statusText}
            </span>
          </div>

          <h2 style={{ fontSize: '22px', fontWeight: 700, color: 'var(--text-heading)' }}>
            {product.Product_Name}
          </h2>

          {/* แสดงคะแนน Rating แบบดาวและตัวเลข */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ color: 'var(--color-warning)', fontSize: '18px', letterSpacing: '1px' }}>
              {formatStars(rawRating)}
            </span>
            <strong style={{ fontSize: '15px' }}>{ratingText} / 5.00</strong>
          </div>

          {/* แสดงราคาสินค้า */}
          <div className="base-price" style={{ fontSize: '26px' }}>
            ฿{priceText}
          </div>

          {/* รายละเอียดรหัสสินค้า ปริมาณสุทธิ ส่วนผสม และแหล่งผลิต */}
          <div
            style={{
              borderTop: '1px solid var(--border-light)',
              paddingTop: '14px',
              display: 'grid',
              gap: '10px'
            }}
          >
            <div className="page-sub-description">
              <strong>Product ID:</strong> {product.Product_ID}
            </div>
            <div className="page-sub-description">
              <strong>Net Contents:</strong> {product.Net_Contents || '-'}
            </div>
            <div className="page-sub-description">
              <strong>Ingredients:</strong> {ingredientsText}
            </div>
            <div className="page-sub-description">
              <strong>Origin:</strong> {originText}
            </div>
            <div className="page-sub-description">
              <strong>Source:</strong>{' '}
              {sourceText && sourceText !== 'Not specified' ? (
                <a
                  href={sourceText}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    color: 'var(--color-primary, #2563eb)',
                    textDecoration: 'underline',
                    wordBreak: 'break-all'
                  }}
                >
                  {sourceText}
                </a>
              ) : (
                sourceText
              )}
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}