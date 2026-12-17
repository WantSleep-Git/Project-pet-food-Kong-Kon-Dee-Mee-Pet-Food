# โครงงาน การพัฒนาเว็บแอปพลิเคชัน “ก้องคนดี มี PET FOOD”
ข้อมูลโปรเจกต์และสมาชิกกลุ่ม
- กลุ่ม: Section 1 Group 1
<table>
  <thead>
    <tr>
      <th align="center">รหัสนักศึกษา</th>
      <th align="left">ชื่อ-นามสกุล</th>
      <th align="left">ชื่อภาษาอังกฤษ</th>
      <th align="center">บัญชี GitHub</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td align="center">6887029</td>
      <td>นางสาว ธันยนันท์ เตรียมล้ำเลิศ</td>
      <td>Thunyanun Triamlumlert</td>
      <td align="center"><a href="https://github.com/thunyanuntriamlumlertworkspace-afk">@thunyanuntriamlumlertworkspace-afk</a></td>
    </tr>
    <tr>
      <td align="center">6887064</td>
      <td>นาย อชิระ ศรีวรลักขณา</td>
      <td>Achira Sivorarakkana</td>
      <td align="center"><a href="https://github.com/mosssara">@mosssara</a></td>
    </tr>
    <tr>
      <td align="center">6887065</td>
      <td>นาย อนันต์ -</td>
      <td>Anan -</td>
      <td align="center"><a href="https://github.com/AnanKaijeaw">@AnanKaijeaw</a></td>
    </tr>
    <tr>
      <td align="center">6887067</td>
      <td>นาย อัครวินท์ ฉัตรศรีอุดมสุข</td>
      <td>Akarawin Chatsriudomsuk</td>
      <td align="center"><a href="https://github.com/WantSleep-Git">@WantSleep-Git</a></td>
    </tr>
    <tr>
      <td align="center">6887080</td>
      <td>นาย นวพล ตันติวรพันธุ์</td>
      <td>Navapol Tantiworapan</td>
      <td align="center"><a href="https://github.com/Kong2549">@Kong2549</a></td>
    </tr>
  </tbody>
</table>

---

ก่อนเริ่มต้นขั้นตอนการติดตั้ง กรุณาตรวจสอบให้แน่ใจว่าภายในเครื่องคอมพิวเตอร์ของท่านได้ทำการดาวน์โหลดและติดตั้งโปรแกรมพื้นฐานที่จำเป็นเรียบร้อยแล้ว ได้แก่
1. Visual Studio Code (VS Code) หรือ IDE สำหรับพัฒนาเว็บแอปพลิเคชัน
2. Node.js เวอร์ชัน 18.x หรือ 20.x ขึ้นไป (ตรวจสอบด้วยคำสั่ง `node --version`)
3. npm เวอร์ชัน 9.x ขึ้นไป (ติดตั้งมาพร้อมกับ Node.js, ตรวจสอบด้วยคำสั่ง `npm --version`)
4. MySQL Server เวอร์ชัน 8.0 ขึ้นไป พร้อมรหัสผ่านของผู้ใช้ root
5. MySQL Workbench สำหรับเปิด นำเข้า และจัดการฐานข้อมูล MySQL
6. เว็บบราวเซอร์ เช่น Google Chrome, Microsoft Edge หรือ Safari

## ส่วนที่ 1 : การติดตั้งเว็บแอปพลิเคชันและฐานข้อมูล
### ขั้นตอนที่ 1 : การดึงไฟล์โค้ดต้นฉบับ (Clone Repository)
1.  เปิดเว็บเบราว์เซอร์และเข้าไปยังหน้า Repository ของโปรเจกต์ที่ URL : [https://github.com/itds242/691-itds242-691-itds242-project-phase-ii-group-14](https://github.com/itds242/691-itds242-691-itds242-project-phase-ii-group-14)
2.  คลิกที่ปุ่มสีเขียว <> Code บริเวณมุมขวาบนของรายการไฟล์ จากนั้นเลือกเมนู Download ZIP เพื่อดาวน์โหลดไฟล์โปรเจกต์ลงในเครื่อง (ไฟล์จะถูกบันทึกไว้ในโฟลเดอร์ Downloads ชื่อ 691-itds242-691-itds242-project-phase-ii-group-14-main.zip)
3.  วิธีการแตกไฟล์ (Extract) บน Windows ไม่ให้เกิดโฟลเดอร์ซ้อนกัน:
    <br>3.1 เปิด File Explorer ไปยังโฟลเดอร์ที่เก็บไฟล์ ZIP ที่ดาวน์โหลดมา
    <br>3.2 คลิกขวา ที่ไฟล์ .zip แล้วเลือก Extract All... (แยกไฟล์ทั้งหมด...)
    <br>3.3 ในหน้าต่างที่เด้งขึ้นมา ให้กดปุ่ม Browse... เพื่อเลือกโฟลเดอร์ปลายทางที่ต้องการเก็บโปรเจกต์ (เช่น ไดรฟ์ C:\ หรือ Desktop)<br>
        <br> ** ข้อควรระวัง: ระบบของ Windows มักจะเติมชื่อโฟลเดอร์ต่อท้ายให้อัตโนมัติ ทำให้เกิดโฟลเดอร์ซ้อนกัน 2 ชั้น ให้ตรวจสอบช่อง Path ด้านล่าง เช่น            หากต้องการให้แตกไฟล์ลงใน Desktop โดยตรง ให้ลบชื่อโฟลเดอร์ที่ต่อท้ายออกจนเหลือแค่ C:\Users\[ชื่อผู้ใช้]\Desktop แล้วกดปุ่ม Extract ** <br>
    <br>3.4 เมื่อแตกไฟล์เสร็จ ท่านจะได้โฟลเดอร์โปรเจกต์ชื่อ 691-itds242-691-itds242-project-phase-ii-group-14-main (สามารถเปลี่ยนชื่อโฟลเดอร์เป็น     691-itds242-691-itds242-project-phase-ii-group-14 เพื่อให้ตรงตามคู่มือได้ทันที)

### ขั้นตอนที่ 2 : การเปิดโปรเจกต์ใน Visual Studio Code
1. เปิดโปรแกรม VS Code
2. ไปที่แถบเมนูด้านบน เลือก File > Open Folder... แล้วเลือกเปิดโฟลเดอร์โปรเจกต์ 691-itds242-691-itds242-project-phase-ii-group-14 ที่แตกไฟล์ไว้
3. เปิดหน้าต่าง Terminal และแยกออกเป็น 2 หน้าต่าง (แนะนำให้เปลี่ยนโปรไฟล์ Terminal เป็น Command Prompt) ดังนี้:
    - Terminal ที่ 1 (สำหรับรันส่วน Front-End): พิมพ์คำสั่ง cd sec1_gr1_fe_src/Frontend แล้วกด Enter
    - Terminal ที่ 2 (สำหรับรันส่วน Back-End): กดไอคอนรูปถังขยะข้างๆ หรือกดปุ่ม + (Split Terminal) เพื่อเปิดอีกหน้าต่าง แล้วพิมพ์คำสั่ง cd sec1_gr1_fe_src/Backend แล้วกด Enter

### ขั้นตอนที่ 3 : การนำเข้าและตั้งค่าฐานข้อมูลใน MySQL Workbench
1.	เปิดโปรแกรม MySQL Workbench และเชื่อมต่อเข้าสู่ Local Instance ของท่านให้เรียบร้อย
2.	นำเข้าไฟล์โครงสร้างฐานข้อมูล:
    - ไปที่แถบเมนูด้านบน เลือก File > Open SQL Script...
    - ค้นหาและเลือกไฟล์ petfood.sql ที่อยู่ภายในโฟลเดอร์ 691-itds242-691-itds242-project-phase-ii-group-14 แล้วกด Open
    - เมื่อหน้าต่างโค้ด SQL ปรากฏขึ้น ให้ทำการเลือกข้อความทั้งหมด (Ctrl + A) จากนั้นคลิกที่ไอคอน รูปสายฟ้าสีเหลือง (Execute) บริเวณแถบเครื่องมือด้านบนเพื่อรันคำสั่งสร้างฐานข้อมูลและตารางทั้งหมด
3.	สร้างและกำหนดสิทธิ์ผู้ใช้งานฐานข้อมูล (User and Privileges):
    - ไปที่แถบเมนูด้านบน เลือก Server > Users and Privileges
    - คลิกปุ่ม Add Account ที่มุมซ้ายล่าง (หากต้องการสร้างผู้ใช้ใหม่) และกรอกข้อมูลการตั้งค่าให้ตรงกับไฟล์ตั้งค่าของ Back-End ดังนี้:
        - Login Name : Manager101
        - Limit to Host Matching : localhost
        - Password : ictMahidol555.
        - Confirm Password : ictMahidol555
        - Account Limits >> Max. Queries: 99999, Max. Updates: 99999, Max. Connections: 99999, 
                            Concurrent Connections : 99999
    - เมื่อตรวจสอบความถูกต้องเรียบร้อยแล้ว ให้กดปุ่ม Apply ที่มุมขวาล่างเพื่อบันทึกการตั้งค่า
    - จากนั้น เลือก Schema Privileges เพื่อจัดการฐานข้อมูล
        - Add Entry > petfood
        - เลือกสิทธิ์ Select, Insert, Update, Delete
    - ตรวจสอบความถูกต้องเรียบร้อยแล้ว ให้กดปุ่ม Apply ที่มุมขวาล่างเพื่อบันทึกการตั้งค่า

## ส่วนที่ 2 : การติดตั้ง Dependencies และการเริ่มต้นใช้งานระบบ
### ขั้นตอนที่ 1 : การตั้งค่าและ Run ระบบส่วนหลังบ้าน (Back-End)
ให้กลับมาที่หน้าต่างโปรแกรม VS Code หน้าต่าง BackEnd และดำเนินการตามขั้นตอนดังนี้:
1.	เปิดหน้าต่าง Terminal ใน Window เดิม:
    - Terminal > New Terminal

ตัวอย่างเมื่อทำถูก
<img width="1076" height="295" alt="image" src="https://github.com/user-attachments/assets/2f7ae17b-94cc-4fa3-9841-510208a4e2ab" />


2.	ติดตั้งแพ็กเกจและไลบรารีที่จำเป็น (Dependencies):
    - พิมพ์คำสั่ง npm install แล้วกด Enter เพื่อดาวน์โหลดโมดูลทั้งหมดที่ระบบต้องใช้ (รอจนกว่าการติดตั้งจะเสร็จสิ้น)
3.	ตั้งค่าการเชื่อมต่อฐานข้อมูล:
    - สร้างไฟล์ใหม่ ชื่อ .env ในโฟลเดอร์ BackEnd 
    - MYSQL_HOST=localhost
    - MYSQL_USERNAME=Manager101
    - MYSQL_PASSWORD=ictMahidol555
    - MYSQL_DATABASE=petfood
    - PORT=49167
    - SESSION_SECRET=Wudhichart123
4.	เริ่มต้นการทำงานของเซิร์ฟเวอร์ Back-End:
    - พิมพ์คำสั่ง npm start สำหรับรันเซิร์ฟเวอร์ลงใน Terminal แล้วกด Enter
    - (ห้ามปิดหน้าต่าง Terminal นี้ระหว่างใช้งาน)

### ขั้นตอนที่ 2 : การติดตั้งและ Run ระบบส่วนหน้าบ้าน (Front-End)
ให้สลับไปยังหน้าต่างโปรแกรม VS Code หน้าต่างที่ FrontEnd และดำเนินการตามขั้นตอนดังนี้:
1.	เปิดหน้าต่าง Terminal ใน Window เดิม:
    - เลือก Terminal > New Terminal

ตัวอย่างเมื่อทำถูก
<img width="1078" height="294" alt="image" src="https://github.com/user-attachments/assets/5186c246-cdd2-4e1c-87fb-0577270102dd" />


2.	ติดตั้งแพ็กเกจและไลบรารีที่จำเป็น (Dependencies):
    - พิมพ์คำสั่ง npm install แล้วกด Enter เพื่อดาวน์โหลดโมดูลทั้งหมดที่ระบบต้องใช้ (รอจนกว่าการติดตั้งจะเสร็จสิ้น)
3.	เริ่มต้นการทำงานของเว็บแอปพลิเคชัน Front-End:
    - พิมพ์คำสั่ง npm start สำหรับรันเซิร์ฟเวอร์ลงใน Terminal แล้วกด Enter
    - (ห้ามปิดหน้าต่าง Terminal นี้ระหว่างใช้งาน)
    - เมื่อระบบรันเสร็จสิ้น หน้าต่าง Terminal จะแสดงพาไปสู่เบาว์เซอร์


