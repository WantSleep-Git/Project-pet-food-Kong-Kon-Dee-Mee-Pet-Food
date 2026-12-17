/**
 * apiService.js
 * หน้าที่: รวมฟังก์ชันเรียก API จาก BackEnd ไว้ที่จุดเดียว เพื่อให้หน้าต่างๆ ใน FrontEnd เรียกใช้ง่าย
 */

import axios from 'axios';

// ที่อยู่หลักของเซิร์ฟเวอร์ BackEnd: อ่านจากตัวแปร env ก่อน ถ้าไม่มีให้ใช้ http://localhost:49167
const API_BASE_URL =
  (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_API_URL) ||
  'http://localhost:49167';

// ส่งอีเมลและรหัสผ่านไปให้ BackEnd ตรวจสอบกับฐานข้อมูล MySQL เพื่อเข้าสู่ระบบ
export async function loginAdminAccount(email, password) {
  const response = await fetch(`${API_BASE_URL}/api/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include', // ส่ง Cookie / Session ข้ามต้นทางไปด้วยเพื่อให้เซิร์ฟเวอร์จำสถานะล็อกอินได้
    body: JSON.stringify({ email, password })
  });

  return response.json(); // แปลงผลลัพธ์จาก BackEnd เป็น JSON แล้วคืนกลับไป
}

// อัปเดตข้อมูลสินค้าตาม productId (ส่ง payload และแนบ credentials เพื่อส่ง Session)
export const updateProduct = async (productId, payload) => {
  const res = await axios.put(
    `${API_BASE_URL}/api/products/${encodeURIComponent(productId)}`,
    payload,
    { withCredentials: true }
  );
  return res.data;
};

// ลบข้อมูลสินค้าตาม productId ออกจากระบบ
export const deleteProduct = async (productId) => {
  const res = await axios.delete(
    `${API_BASE_URL}/api/products/${encodeURIComponent(productId)}`,
    { withCredentials: true }
  );
  return res.data;
};

// ดึงข้อมูลโปรไฟล์ของผู้ใช้ที่กำลังล็อกอินอยู่ใน Session ปัจจุบัน
export async function fetchCurrentUserProfile() {
  const response = await fetch(`${API_BASE_URL}/api/current-user`, {
    credentials: 'include'
  });
  if (!response.ok) return null; // ถ้ายังไม่ได้ล็อกอินหรือเรียกไม่สำเร็จ ให้คืนค่า null
  return response.json();
}

// ดึงรายการสินค้าทั้งหมดจาก BackEnd (คิวรีจากตาราง Product ใน MySQL)
export async function fetchAllProducts() {
  try {
    const response = await axios.get(`${API_BASE_URL}/api/products`, {
      withCredentials: true,
    });
    return response.data;
  } catch (err) {
    console.error(err);
    throw new Error("ไม่สามารถดึงข้อมูลสินค้าจากเซิร์ฟเวอร์ได้");
  }
}

// ดึงข้อมูลสินค้ารายตัวตาม id ที่ระบุจาก BackEnd
export async function getProduct(id) {
  try {
    const response = await axios.get(`${API_BASE_URL}/api/products/${id}`, {
      withCredentials: true,
    });
    return response.data;
  } catch (error) {
    console.log("ไม่สามารถดึงข้อมูลสินค้าจากเซิร์ฟเวอร์ได้");
  }
}

// ส่งข้อมูลสินค้าใหม่ไปบันทึกเพิ่มลงฐานข้อมูลผ่าน BackEnd
export async function createNewProduct(productPayload) {
  const response = await fetch(`${API_BASE_URL}/api/products`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(productPayload)
  });
  return response.json();
}

// ฟังก์ชันอัปเดตสินค้าแบบรับเฉพาะ id (เวอร์ชันเดิมที่เรียก PUT /api/products/:id)
export async function UpdateProduct(id) {
  try {
    const response = await axios.put(`${API_BASE_URL}/api/products/${id}`, {
      withCredentials: true,
    });
    return response.data;
  } catch (error) {
    console.log("ไม่สามารถอัพเดทข้อมูลสินค้าจากเซิร์ฟเวอร์ได้");
  }
}

// ฟังก์ชันลบสินค้าแบบรับเฉพาะ id (เวอร์ชันเดิมที่เรียก DELETE /api/products/:id)
export async function RemoveProduct(id) {
  try {
    const response = await axios.delete(`${API_BASE_URL}/api/products/${id}`, {
      withCredentials: true,
    });
    return response.data;
  } catch (error) {
    console.log("ไม่สามารถลบข้อมูลสินค้าจากเซิร์ฟเวอร์ได้");
  }
}

// ดึงรายชื่อบัญชีและบทบาทผู้ดูแลระบบ (Staff & Admin) ทั้งหมดจาก BackEnd
export async function fetchAllUsers() {
  const response = await fetch(`${API_BASE_URL}/api/users`, {
    credentials: 'include'
  });
  if (!response.ok) {
    throw new Error('ไม่สามารถดึงข้อมูลผู้ใช้งานได้');
  }
  return response.json();
}

// ดึงข้อมูลบัญชีผู้ใช้งานเฉพาะ id ที่เลือก
export async function getUsers(id) {
  try {
    const response = await axios.get(`${API_BASE_URL}/api/users/${id}`, {
      withCredentials: true,
    });
    return response.data;
  } catch (error) {
    console.log("ไม่สามารถดึงข้อมูล user จากเซิร์ฟเวอร์ได้");
  }
}

// เพิ่มบัญชีผู้ดูแลระบบ/ผู้ใช้งานใหม่ลงฐานข้อมูลผ่าน BackEnd
export async function AddUsers(user_info) {
  try {
    const response = await axios.post(`${API_BASE_URL}/api/users`, user_info, {
      withCredentials: true,
    });
    return response.data;
  } catch (error) {
    console.log("ไม่สามารถเพิ่มข้อมูล user เข้าเซิร์ฟเวอร์ได้");
  }
}

// แก้ไขข้อมูลบัญชีผู้ใช้งานตาม id ที่เลือก
export async function UpdateUsers(id, user_info) {
  try {
    const response = await axios.put(`${API_BASE_URL}/api/users/${id}`, user_info, {
      withCredentials: true,
    });
    return response.data;
  } catch (error) {
    console.log("ไม่สามารถแก้ไขข้อมูล user ได้");
  }
}

// ลบบัญชีผู้ใช้งานตาม id ที่เลือกออกจากระบบ
export async function DelUsers(id) {
  try {
    const response = await axios.delete(`${API_BASE_URL}/api/users/${id}`, {
      withCredentials: true,
    });
    return response.data;
  } catch (error) {
    console.log("ไม่สามารถลบข้อมูลของ user จากเซิร์ฟเวอร์ได้");
  }
}

export async function fetchRandomDog() {
  try {
    const response = await axios.get('https://dog.ceo/api/breeds/image/random');
    return response.data.message;   // the image URL
  } catch (err) {
    console.error(err);
    throw new Error('ไม่สามารถเชื่อมต่อเว็บเซอร์วิสสาธารณะได้');
  }
}