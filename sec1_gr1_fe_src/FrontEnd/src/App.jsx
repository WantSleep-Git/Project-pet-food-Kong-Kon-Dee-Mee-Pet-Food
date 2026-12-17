import React, { useEffect, useState } from 'react';
import Navbar from './components/Navbar';
import HomePage from './pages/HomePage';
import SearchProduct from './pages/SearchProduct';
import ProductDetail from './pages/ProductDetail';
import ProductManagement from './pages/ProductManagement';
import AddProduct from './pages/AddProduct';
import UserManagement from './pages/UserManagement';
import AboutTeam from './pages/AboutTeam';
import AdminLogin from './pages/AdminLogin';
import { fetchCurrentUserProfile } from './sec1_gr1_ws_src/apiService';
import './styles/theme-variables.css';
import './styles/product-manage.css';

// คอมโพเนนต์หลัก: คุมการเปลี่ยนหน้า สิทธิ์การเข้าถึง และสถานะผู้ใช้ที่ล็อกอินอยู่
export default function App() {
  const [activePage, setActivePage] = useState('home'); // หน้าปัจจุบันที่แสดงอยู่
  const [selectedCategory, setSelectedCategory] = useState('All'); // หมวดหมู่สินค้าที่เลือก
  const [currentUser, setCurrentUser] = useState(null); // ข้อมูลผู้ใช้ที่ล็อกอินอยู่ (null = ยังไม่ล็อกอิน)
  const [selectedProduct, setSelectedProduct] = useState(null); // สินค้าที่ถูกกดเพื่อดูรายละเอียด
  const [previousPage, setPreviousPage] = useState('home');

  // โหลดโปรไฟล์ผู้ใช้ปัจจุบันเมื่อเปิดแอป
  useEffect(() => {
    fetchCurrentUserProfile()
      .then((res) => {
        if (res && res.loggedIn && res.user) {
          setCurrentUser(res.user);
        }
      })
      .catch(() => {});
  }, []);

  // ตัวกลางเปลี่ยนหน้า: ถ้ายังไม่ล็อกอินและกดไปหน้าอื่นที่ไม่ใช่ 'home' หรือ 'login' ให้ไปหน้า 'login' ก่อน
  const handleNavigate = (targetPage) => {
    const isPublicOrLogin = targetPage === 'home' || targetPage === 'login';
    if (!currentUser && !isPublicOrLogin) {
      setActivePage('login');
      return;
    }
    setActivePage(targetPage);
  };

  // เมื่อกดที่สินค้า ให้เก็บข้อมูลสินค้านั้นแล้วสลับไปหน้า ProductDetail
  const handleSelectProduct = (product) => {
    if (!currentUser) {
      setActivePage('login');
      return;
    }
    setSelectedProduct(product);
    setActivePage('product-detail');
  };

  // หน้า AdminLogin
  if (activePage === 'login') {
    return (
      <AdminLogin
        onLoginSuccess={(user) => {
          setCurrentUser(user);
          setActivePage('home');
        }}
      />
    );
  }

  return (
    <>
      <Navbar
        activePage={activePage}
        onNavigate={handleNavigate}
        currentUser={currentUser}
      />

      {activePage === 'home' && (
        <HomePage
          onNavigate={handleNavigate}
          onSelectCategory={setSelectedCategory}
          onSelectProduct={handleSelectProduct}
        />
      )}

      {activePage === 'search' && (
        <SearchProduct
          initialCategory={selectedCategory}
          onSelectProduct={handleSelectProduct}
        />
      )}

      {activePage === 'product-detail' && (
        <ProductDetail
          product={selectedProduct}
          onBack={() => setActivePage('search')}
        />
      )}

      {activePage === 'product-manage' && (
        <ProductManagement onNavigate={handleNavigate} />
      )}

      {activePage === 'add-product' && (
        <AddProduct onNavigate={handleNavigate} />
      )}

      {activePage === 'user-manage' && <UserManagement />}
      {activePage === 'team' && <AboutTeam />}
    </>
  );
}