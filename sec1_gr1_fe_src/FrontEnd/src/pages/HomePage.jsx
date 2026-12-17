import React, { useEffect, useState } from 'react';
import { fetchAllProducts, fetchRandomDog } from '../sec1_gr1_ws_src/apiService';

// หน้าแรก (HomePage): แสดง Hero Banner หมวดหมู่สัตว์เลี้ยง และสินค้าแนะนำ
export default function HomePage({ onNavigate, onSelectCategory, onSelectProduct }) {
  // เก็บรายการสินค้าแนะนำ 4 รายการที่ได้จากฐานข้อมูล
  const [featuredProducts, setFeaturedProducts] = useState([]);
  // เก็บ URL รูปน้องหมาที่ได้จาก public web service (dog.ceo) โดยมีรูปใน public เป็นค่าเริ่มต้น
  const [dogImage, setDogImage] = useState('/Dog-img-1.png');
  const [loadingDog, setLoadingDog] = useState(false);

  // ดึงรูปสุนัขแบบสุ่มจาก public API (dog.ceo)
  const handleLoadRandomDog = async () => {
    setLoadingDog(true);
    try {
      const url = await fetchRandomDog();
      if (url) {
        setDogImage(url);
      }
    } catch (err) {
      console.error(err);
      setDogImage('/Dog-img-1.png');
    } finally {
      setLoadingDog(false);
    }
  };

  // ดึงข้อมูลสินค้าทั้งหมดและสุ่มรูปน้องหมาเมื่อเปิดหน้านี้
  useEffect(() => {
    fetchAllProducts()
      .then((rows) => {
        const list = Array.isArray(rows) ? [...rows] : [];
        // สุ่มลำดับ array (Fisher-Yates shuffle) แล้วหยิบมา 4 ชิ้นแรก
        for (let i = list.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [list[i], list[j]] = [list[j], list[i]];
        }
        setFeaturedProducts(list.slice(0, 4));
      })
      .catch((err) => console.error(err));

    handleLoadRandomDog();
  }, []);

  // ข้อมูลหมวดหมู่สัตว์เลี้ยงทั้ง 4 ประเภทสำหรับแสดงในการ์ดหมวดหมู่
  const categories = [
    { name: 'Cats', desc: 'Grain-free wet & dry food', icon: '/image_001.png' },
    { name: 'Dogs', desc: 'Balanced nutrition & treats', icon: '/image_002.png' },
    { name: 'Birds', desc: 'Organic seeds & supplements', icon: '/image_003.png' },
    { name: 'Exotics', desc: 'Small pets & natural blends', icon: '/image_004.png' }
  ];

  return (
    <main className="inventory-page-container">
      {/* ส่วน Hero Banner ต้อนรับ: รูปน้องหมาพร้อมป้าย 100% Organic Certified มุมบนขวาและการ์ด Whole Superfoods ด้านล่าง */}
      <section
        style={{
          background: 'var(--color-primary-light)',
          borderRadius: '20px',
          padding: '36px 36px',
          marginBottom: '32px',
          display: 'grid',
          gridTemplateColumns: 'minmax(0, 1.25fr) minmax(300px, 1fr)',
          alignItems: 'center',
          gap: '28px'
        }}
      >
        <div>
          <div className="breadcrumb-eyebrow">NORDIC WARMTH &amp; MINDFUL WELLNESS</div>
          <h1 className="page-main-heading" style={{ marginBottom: '12px' }}>
            Wholesome Pet Nutrition for Every Companion
          </h1>
          <p className="page-sub-description" style={{ maxWidth: '540px', marginBottom: '22px' }}>
            Discover sustainably sourced, grain-free pet meals, treats, and supplements crafted for digestive balance and daily vitality.
          </p>
          {/* ปุ่มไปหน้าค้นหาสินค้าทั้งหมด */}
          <button
            type="button"
            className="btn-add-product-solid"
            onClick={() => onNavigate('search')}
          >
            Explore Catalog
          </button>
        </div>

        {/* กรอบรูปน้องหมา + ป้าย 100% Organic Certified มุมบนขวา + การ์ดด้านล่าง + ปุ่ม Random Dog ขวาล่าง */}
        <div
          style={{
            position: 'relative',
            backgroundColor: '#ffffff',
            borderRadius: '18px',
            padding: '10px',
            boxShadow: '0 12px 28px rgba(30, 27, 46, 0.09)',
            border: '1px solid rgba(255, 255, 255, 0.95)',
            overflow: 'visible'
          }}
        >
          {/* ป้าย 100% Organic Certified เกาะมุมบนขวาของกรอบรูป */}
          <div
            style={{
              position: 'absolute',
              top: '-14px',
              right: '-10px',
              zIndex: 2,
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              backgroundColor: '#ffffff',
              color: '#18181b',
              fontSize: '13px',
              fontWeight: 600,
              padding: '8px 16px',
              borderRadius: '999px',
              boxShadow: '0 8px 20px rgba(30, 27, 46, 0.12)',
              border: '1px solid rgba(107, 78, 177, 0.12)',
              whiteSpace: 'nowrap'
            }}
          >
            <i
              className="fa-solid fa-certificate"
              style={{ color: '#6b4eb1', fontSize: '15px' }}
              aria-hidden="true"
            ></i>
            <span>100% Organic Certified</span>
          </div>

          {/* รูปน้องหมาและแถบการ์ด Whole Superfoods ด้านล่าง */}
          <div
            style={{
              position: 'relative',
              borderRadius: '12px',
              overflow: 'hidden'
            }}
          >
            <img
              src={dogImage}
              alt="Pet Nutrition"
              style={{
                width: '100%',
                height: '270px',
                objectFit: 'cover',
                display: 'block'
              }}
              onError={() => setDogImage('/Dog-img-1.png')}
            />

            {/* แถบการ์ดด้านล่างทับบนส่วนล่างของรูปน้องหมา */}
            <div
              style={{
                position: 'absolute',
                left: '14px',
                right: '14px',
                bottom: '14px',
                backgroundColor: 'rgba(255, 255, 255, 0.96)',
                borderRadius: '14px',
                padding: '12px 14px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '12px',
                boxShadow: '0 8px 22px rgba(24, 24, 27, 0.12)'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', minWidth: 0 }}>
                <div
                  style={{
                    width: '38px',
                    height: '38px',
                    borderRadius: '10px',
                    backgroundColor: '#f3ecff',
                    color: '#6b4eb1',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0
                  }}
                >
                  <i className="fa-solid fa-leaf" aria-hidden="true"></i>
                </div>

                <div style={{ minWidth: 0 }}>
                  <div
                    style={{
                      fontSize: '14px',
                      fontWeight: 700,
                      color: '#18181b',
                      lineHeight: 1.25
                    }}
                  >
                    Whole Superfoods
                  </div>
                  <div
                    style={{
                      fontSize: '12px',
                      color: '#646473',
                      lineHeight: 1.3,
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis'
                    }}
                  >
                    Nordic Salmon &amp; Kelp Infused
                  </div>
                </div>
              </div>

              <span
                style={{
                  backgroundColor: '#f3ecff',
                  color: '#6b4eb1',
                  fontSize: '11.5px',
                  fontWeight: 600,
                  padding: '6px 12px',
                  borderRadius: '999px',
                  whiteSpace: 'nowrap',
                  flexShrink: 0
                }}
              >
                Active Formula
              </span>
            </div>
          </div>

          {/* ปุ่ม Random Dog ตรงมุมขวาล่างของการ์ดรูปน้องหมา (ตำแหน่งวงกลมสีแดง) */}
          <button
            type="button"
            onClick={handleLoadRandomDog}
            disabled={loadingDog}
            title="สุ่มรูปน้องหมาใหม่"
            style={{
              position: 'absolute',
              right: '14px',
              bottom: '-16px',
              zIndex: 3,
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              backgroundColor: '#18181b',
              color: '#ffffff',
              border: '2px solid #ffffff',
              borderRadius: '999px',
              padding: '7px 14px',
              fontSize: '12px',
              fontWeight: 600,
              boxShadow: '0 8px 18px rgba(24, 24, 27, 0.16)',
              cursor: loadingDog ? 'not-allowed' : 'pointer',
              opacity: loadingDog ? 0.75 : 1,
              whiteSpace: 'nowrap'
            }}
          >
            <i
              className={`fa-solid ${loadingDog ? 'fa-spinner fa-spin' : 'fa-shuffle'}`}
              aria-hidden="true"
            ></i>
            <span>{loadingDog ? 'Random...' : 'Random Dog'}</span>
          </button>
        </div>
      </section>

      {/* ส่วนเลือกตามชนิดสัตว์เลี้ยง (กดแล้วตั้งค่าหมวดหมู่และเปิดหน้า SearchProduct) */}
      <section style={{ marginBottom: '36px' }}>
        <h2 style={{ fontSize: '20px', fontWeight: 700, marginBottom: '16px' }}>
          Shop by Animal Type
        </h2>
        <div className="inventory-kpi-grid">
          {categories.map((cat) => (
            <div
              key={cat.name}
              className="kpi-stat-card"
              style={{ cursor: 'pointer' }}
              onClick={() => {
                if (onSelectCategory) onSelectCategory(cat.name);
                onNavigate('search');
              }}
            >
              <img
                src={cat.icon}
                alt={cat.name}
                style={{ width: '48px', height: '48px', objectFit: 'contain' }}
              />
              <div>
                <div className="food-title" style={{ fontSize: '15px' }}>{cat.name}</div>
                <div className="kpi-sub-text">{cat.desc}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ส่วนแสดงสินค้าแนะนำที่ดึงมาจากฐานข้อมูล */}
      <section>
        <h2 style={{ fontSize: '20px', fontWeight: 700, marginBottom: '16px' }}>
          Featured Recipes
        </h2>
        <div className="inventory-kpi-grid">
          {featuredProducts.map((item) => (
            <div
              key={item.Product_ID}
              className="kpi-stat-card"
              style={{
                flexDirection: 'column',
                alignItems: 'flex-start',
                cursor: onSelectProduct ? 'pointer' : 'default'
              }}
              onClick={() => onSelectProduct && onSelectProduct(item, 'home')}
            >
              <img
                src={item.Picture}
                alt={item.Product_Name}
                style={{ width: '100%', height: '140px', objectFit: 'contain', borderRadius: '8px' }}
              />
              <span className="badge-tag-species">{item.Category_Name}</span>
              <div className="food-title">{item.Product_Name}</div>
              <div className="base-price">฿{Number(item.Price).toFixed(2)}</div>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}