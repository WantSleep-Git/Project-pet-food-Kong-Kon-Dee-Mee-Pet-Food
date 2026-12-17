DROP DATABASE IF EXISTS petfood;
create database petfood ;
use petfood ;

-- Create Tables
create table User(
	U_First_Name varchar(50) not null,
    U_Last_Name varchar(50) not null,
    Address text,
    primary key (U_First_Name, U_Last_Name)
);

CREATE TABLE Admin_R (
    Admin_Role VARCHAR(30) NOT NULL PRIMARY KEY,
    Work_Status VARCHAR(20) NOT NULL
);

CREATE TABLE Admin (
    Emp_ID VARCHAR(10) NOT NULL PRIMARY KEY,
    A_First_Name VARCHAR(50) NOT NULL,
    A_Last_Name VARCHAR(50) NOT NULL,
    Admin_Role VARCHAR(30) NOT NULL,
    Address VARCHAR(1000) NOT NULL,
    Age INT NOT NULL,
    CONSTRAINT FK_Admin_Role FOREIGN KEY (Admin_Role) REFERENCES Admin_R(Admin_Role)
);
    
create table Category(
    Category_ID varchar(20) not null primary key,
    Category_Name varchar(100) not null,
    Category_Rule text,
    Description text
);

create table Product(
    Product_ID varchar(20) not null primary key,
    Product_Name varchar(150) not null,
    Category_ID varchar(20) NOT NULL,
    Product_Status varchar(20) not null,
    Picture varchar(2048) not null,
    Price decimal(10,2) not null,
    Net_Contents varchar(20) not null,
    Rating decimal(3,2),
    Ingredients varchar(1000) not null,
    Origin varchar(1000) not null,
    constraint FK_Product_CetegoryID foreign key (Category_ID) references Category(Category_ID),
    constraint CHK_Price check (Price >= 0),
    constraint CHK_Rating check (Rating >= 0.00 and Rating <= 5.00)
);

create table Account(
    Account_ID varchar(20) not null primary key,
    Username varchar(50) not null,
    Password varchar(20) not null,
    Status varchar(20) not null,
    Profile_Picture VARCHAR(2048),
    Email varchar(100)
);

create table User_Account(
    Account_ID varchar(20) not null primary key,
    Permission varchar(30) not null,
    Preference text,
    U_First_Name varchar(50) not null,
    U_Last_Name varchar(50) not null,
    constraint FK_UserAccountID foreign key (Account_ID) references Account(Account_ID),
	constraint FK_UserAccountName foreign key (U_First_Name,U_Last_Name) references User(U_First_Name,U_Last_Name)
);

create table Admin_Account(
    Account_ID varchar(20) not null primary key,
    Account_Role varchar(30) not null,
    Tier_Tag varchar(20),
    Emp_ID varchar(20) not null,
    constraint FK_AdminAccountID foreign key (Account_ID) references Account(Account_ID),
	constraint FK_EmpID foreign key (Emp_ID) references Admin(Emp_ID)
);

create table P_Has_C(
    Product_ID varchar(20) not null,
    Category_ID varchar(20) not null,
    primary key (Product_ID, Category_ID),
    constraint FK_ProductID foreign key (Product_ID) references Product(Product_ID),
	constraint FK_CategoryID foreign key (Category_ID) references Category(Category_ID)
);


create table U_Search_P(
    Product_Id varchar(20) not null,
    U_First_Name varchar(50) not null,
    U_Last_Name varchar(50) not null,
    primary key (Product_Id, U_First_Name, U_Last_Name),
    constraint FK_Search_ProductID foreign key (Product_Id) references Product(Product_Id),
	constraint FK_Search_UserName foreign key (U_First_Name,U_Last_Name) references User(U_First_Name,U_Last_Name)
);


create table Management(
    Product_Id varchar(20) not null,
    Emp_Id varchar(20) not null,
    Date_Time datetime not null,
    Operation text not null,
    primary key (Product_Id, Emp_ID, Date_Time),
    constraint FK_Manage_ProductID foreign key (Product_Id) references Product(Product_Id),
	constraint FK_Manage_EmpID foreign key (Emp_Id) references Admin(Emp_Id)
);

create table A_modify_A(
    Account_Id varchar(20) not null,
    Emp_Id varchar(20) not null,
    primary key (Account_Id, Emp_ID),
    constraint FK_modify_AccountID foreign key (Account_Id) references Account(Account_Id),
	constraint FK_modify_EmpID foreign key (Emp_Id) references Admin(Emp_Id)
);

create table User_Contact(
    U_First_Name varchar(50) not null,
    U_Last_Name varchar(50) not null,
    Contact varchar(200)  not null,
    primary key (U_First_Name, U_Last_Name, Contact),
	constraint FK_Contact_UserName foreign key (U_First_Name,U_Last_Name) references User(U_First_Name,U_Last_Name)
);

create table Admin_Contact(
    Emp_ID varchar(10) not null,
    Contact varchar(200)  not null,
    PRIMARY KEY (Emp_ID, Contact),
	constraint FK_Contact_EmpID foreign key (Emp_ID) references Admin(Emp_ID)
);


-- 1. สร้างตาราง Session แบบปกติ
CREATE TABLE Session (
    Run_No INT AUTO_INCREMENT PRIMARY KEY,
    Session_ID VARCHAR(50) NOT NULL UNIQUE,
    Session_Date DATE NOT NULL,
    Session_Time TIME NOT NULL,
    Account_ID VARCHAR(20) NOT NULL,
    CONSTRAINT FK_session_AccountID FOREIGN KEY (Account_ID) REFERENCES account(Account_ID)
);

-- 2. สร้าง Trigger ให้รันรหัส SESS-0001 อัตโนมัติทุกครั้งที่มีการ INSERT
DELIMITER $$

CREATE TRIGGER trg_before_insert_session
BEFORE INSERT ON Session
FOR EACH ROW
BEGIN
    DECLARE next_id INT;
    
    -- หาค่า Run_No ถัดไปจากระบบของ MySQL
    SELECT AUTO_INCREMENT INTO next_id
    FROM information_schema.TABLES
    WHERE TABLE_SCHEMA = DATABASE()
      AND TABLE_NAME = 'Session';
      
    -- สร้างรหัส SESS-0001, SESS-0002, ... ใส่ให้คอลัมน์ Session_ID อัตโนมัติ
    SET NEW.Session_ID = CONCAT('SESS-', LPAD(next_id, 4, '0'));
END$$

DELIMITER ;


-- Insert Information
insert into category values('CAT-01', 'Cats', 'สินค้าและโภชนาการสำหรับแมวทุกช่วงวัย', 'หมวดหมู่รวมอาหารเปียก อาหารเม็ด ขนมอบแห้ง และอาหารเสริมสำหรับแมว');
insert into category values('DOG-01', 'Dogs', 'สินค้าและโภชนาการสำหรับสุนัขทุกช่วงวัย', 'หมวดหมู่รวมอาหารเม็ด อาหารเปียก ขนมขัดฟัน และของใช้สำหรับสุนัข');
insert into category values('BRD-01', 'Birds', 'สินค้าและอาหารสำหรับนกเลี้ยงและนกสวยงาม', 'หมวดหมู่รวมอาหารเม็ดสมบูรณ์แบบ ธัญพืชรวม และอุปกรณ์สำหรับนก');
insert into category values('EXO-01', 'Exotics', 'สินค้าและอาหารสำหรับสัตว์เลี้ยงพิเศษหรือสัตว์เลี้ยงขนาดเล็ก', 'หมวดหมู่รวมอาหารและของใช้สำหรับแฮมสเตอร์ กระต่าย และเฟอร์เรท');

insert into product values('P-CAT-001','Pramy - Sterilized Tuna Meat topping Salmon in Jelly', 'CAT-01','Active','https://www.feedmeplease.com/images/pdimg/4360/1.webp',25.00,'70 g',4.90,'White meat tuna, Salmon','Shaw Ping Co., Ltd. (Thailand)');
insert into product values('P-CAT-002','Pramy - Tuna And Salmon Flavor Wetfood For Senior Cat','CAT-01','Active','https://www.central.co.th/_next/image?url=https%3A%2F%2Fassets.central.co.th%2Ffile-assets%2FCDSPIM%2Fweb%2FImage%2FMKP1405%2FPRAMY-TunaAndSalmonFlavorWetfoodForSeniorCat70G-MKP1405955-1.webp&w=1080&q=75',25.00,'70 g',4.80,'White meat tuna, Salmon','Shaw Ping Co., Ltd. (Thailand)');
insert into product values('P-CAT-003','Pramy - Salmon Grain Free Dry Food Recipe','CAT-01','Active','https://www.pramycat.com/wp-content/uploads/2024/04/SP-Pramy-Grain-free-SKU-Website-AW-2.jpg',159.00,'1 kg',4.70,'Salmon meal, Tapioca flour, Pea protein, Chicken meal, Salmon slurry','Shaw Ping Co., Ltd. (Thailand)');
insert into product values('P-CAT-004','Pramy - Nutri Treat Salmon Flavor for Cats','CAT-01','Active','https://www.pramycat.com/wp-content/uploads/2024/04/SP-Pramy-Nutri-treat-SKU-Website-AW-5-1000x1000.jpg',79.00,'50 g',4.90,'Poultry/Chicken meal, Corn, Wheat flour, Sweet potato powder, Salmon oil','Shaw Ping Co., Ltd. (Thailand)');
insert into product values('P-CAT-005','Pramy - Carnivore Chicken with Salmon in Gravy','CAT-01','Active','https://www.pramycat.com/wp-content/uploads/2024/05/SP-Pramy-Carnivore-SKU-Website-AW5.jpg',169.00,'70 g',4.90,'Boneless skinless chicken breast, Salmon','Shaw Ping Co., Ltd. (Thailand)');
insert into product values('P-CAT-006','Pramy - Salmon & Chicken Air Dried Recipe','CAT-01','Active','https://www.pramycat.com/wp-content/uploads/2024/04/SP-Pramy-Air-dried-SKU-Website-4.jpg',99.00,'40 g',4.60,'Fresh salmon, Fresh chicken','Shaw Ping Co., Ltd. (Thailand)');
insert into product values('P-CAT-007','Pramy - Kitten Growth Salmon Mousse','CAT-01','Active','https://www.feedmeplease.com/images/pdimg/4451/1.webp',199.00,'70 g',4.70,'Salmon','Shaw Ping Co., Ltd. (Thailand)');
insert into product values('P-CAT-008','DESERVE - Salmon Oil','CAT-01','Active','https://image.makewebcdn.com/makeweb/m_1920x0/EymvaO4rg/Set_D/Deserve_fish_oil_salmon_cover.jpg',145.00,'50 ml',5.00,'100% Pure Salmon Oil','Deserve Petcare (Brand: Thailand / Salmon Origin: Patagonia, Chile)');

insert into product values('P-DOG-001','ROYAL CANIN - Golden Retriever Adult','DOG-01','Active','https://marspetcareaprimocdn.petcare.global/745caa0f-1302-46f8-a9c2-b3c900b6f38c/745caa0f-1302-46f8-a9c2-b3c900b6f38c_DownloadAsJpg.jpg',2490.00,'12 kg',4.90, 'Dehydrated poultry protein, Maize, Rice, Wheat', 'Royal Canin / Mars, Inc. (Brand: France / Manufacturing Origin: France or South Korea)');
insert into product values('P-DOG-002','Royal Canin Medium Puppy Dry Dog Food','DOG-01','Active','https://marspetcareaprimocdn.petcare.global/3ec9cf48-7196-4639-9e92-b2490009a82f/3ec9cf48-7196-4639-9e92-b2490009a82f_DownloadAsJpg.jpg?w=640&width=640&auto=webp&format=jpg&optimize=medium',450.00,'1 kg',4.80, 'Dehydrated poultry protein, Animal fats, Maize, Wheat, Wheat flour', 'Royal Canin / Mars, Inc. (Brand: France / Manufacturing Origin: France or South Korea)');
insert into product values('P-DOG-003','Pedigree Dentastix Daily Oral Care Medium Dog','DOG-01','Active','https://o2o-static.lotuss.com/products/73922/70022364.jpg',129.00,'98 g',4.90,'Wheat starch, Maize starch, Glycerine, Rice flour, Meat & animal derivatives', 'Mars Petcare (Brand: USA / Manufacturing Origin: Thailand or Australia)');
insert into product values('P-DOG-004','Cesar Wet Dog Food Beef & Liver Flavor','DOG-01','Active','https://cdn-prd-02.pnp.co.za/sys-master/images/h01/ha8/11037963943966/silo-product-image-v2-03Dec2022-180102-6006078004678-Straight_on-78731-1600_400Wx400H',49.00,'100 g',4.70,'Beef, Liver, Chicken, Sunflower oil', 'Mars Petcare (Brand: USA / Manufacturing Origin: Australia or Thailand)');
insert into product values('P-DOG-005','SMARTHEART Gold Fit & Firm Glossy Coat Adult Medium-Large','DOG-01','Active','https://st.bigc-cs.com/cdn-cgi/image/format=webp,quality=90/public/media/catalog/product/04/88/8850477810204/6001787_8850477810204_front_view_display-20260730104040-.jpg',459.00,'3 kg',5.00,'Poultry/Chicken meal, Rice, Corn', 'Perfect Companion Group Co., Ltd. (PCG) (Thailand)');
insert into product values('P-DOG-006','Bearing Dog Shampoo for Smelly Hair','DOG-01','Active','https://allbreedpet.com.np/wp-content/uploads/2025/04/bering-dog-shampoo.webp',199.00,'600 ml',4.60,'Surfactants (Sodium Laureth Sulfate / Cocamidopropyl Betaine), Natural deodorizing herbal extracts (Tea Tree Oil)', 'Bearing Petcare (Thailand) Co., Ltd. (Thailand)');
insert into product values('P-DOG-007','JerHigh Milky Stick Dog Snack','DOG-01','Active','https://tailybuddy.com/products/311/milky60.jpg',50.00,'60 g',4.75,'Chicken meat, Wheat flour, Skimmed milk powder, Glycerine', 'International Pet Food Co., Ltd. (CPF Group) (Thailand)');
insert into product values('P-DOG-008','SmartHeart Dog Food Adult Power Pack','DOG-01','Active','https://o2o-static.lotuss.com/products/73922/50027866.jpg',390.00,'3 kg',4.85,'Poultry meal, Rice, Chicken fat, Soybean meal, Corn', 'Perfect Companion Group Co., Ltd. (PCG) (Thailand)');

insert into product values('P-BRD-001','NutriBird A21 Hand-rearing Food for Birds','BRD-01','Active','https://m.media-amazon.com/images/I/71-QszfSibL._AC_UF1000,1000_QL80_.jpg',699.00,'800 g',4.90, 'Bakery products, Vegetable protein extracts, Oils and fats, Cereals', 'Versele-Laga N.V. (Belgium)');
insert into product values('P-BRD-002','Prestige Premium Parakeets Seed Mix','BRD-01','Active','https://tailybuddy.com/products/1107/Screen_Shot_2020-03-30_at_10.34.19_PM.png',300.00,'800 g',4.80,'Yellow millet, Red millet, White millet, Canary seed, Peeled oats', 'Versele-Laga N.V. (Belgium)');
insert into product values('P-BRD-003','SmartHeart Cockatiel and Lovebird Food','BRD-01','Active','https://du2j4cfd2qo0k.cloudfront.net/Final_3_D_SH_Cockatiels_and_Lovebirds_2026_6a7997397a.png',199.00,'1 kg',4.70,'Yellow millet, Sunflower seeds, Canary seeds, Safflower seeds, Red millet', 'Perfect Companion Group Co., Ltd. (PCG) (Thailand)');
insert into product values('P-BRD-004','Zupreem Avian Breeding FruitBlend Flavor with Natural Fruit Flavors for Parrots & Conures','BRD-01','Active','https://tailybuddy.com/products/7900/2025_-_2026-07-02T171839.282.png',3650.00,'18 kg',4.60,'Ground corn, Soybean meal, Ground wheat, Vegetable oil, Ground fruit (Oranges, Apples, Grapes, Bananas)', 'ZuPreem / Premium Nutritional Products, Inc. (Brand: USA / Manufacturing Origin: EU)');
insert into product values('P-BRD-005','Vitakraft Honey Kracker Treat Sticks for Birds','BRD-01','Active','https://m.media-amazon.com/images/I/71ACXezgIWL.jpg',280.00,'180 g',4.85,'Cereals, Seeds, Honey, Bakery products', 'Vitakraft Pet Care GmbH & Co. KG (Germany)');
insert into product values('P-BRD-006','Kaytee Exact Hand Feeding for Baby Birds','BRD-01','Active','https://www.kaytee.com/-/media/Project/OneWeb/Kaytee/US/all-products/pet-bird/exact-hand-feeding/47510_Exact_HF_BB_7_5oz-png.jpg',300.00,'213 g',4.32,'Ground corn, Corn gluten meal, Ground oat groats, Soy protein isolate, Soy oil', 'Kaytee Products, Inc. (USA)');
insert into product values('P-BRD-007','Versele Laga Mineral Salt for Birds Mineral Bloc','BRD-01','Active','https://www.versele.com/-/media/VerseleLaga-Tenant/Product-assets/Orlux/ProductShots/5411204207037pack.ashx',350.00,'400 g',4.92,'Calcium carbonate, Sea coral, Stomach grit, Minerals', 'Versele-Laga N.V. (Belgium)');
insert into product values('P-BRD-008','Harrisons Adult Lifetime Fine Organic Bird Food','BRD-01','Active','https://www.harrisonsbirdfoods.com/wp-content/uploads/2025/08/ALF1.png',1200.00,'454 g',4.45,'Organic whole corn, Hull-less barley, Hulled millet, Toasted soybeans, Peas', 'Harrison''s Bird Foods (USA)');

insert into product values('P-EXO-001','BUCATSTATE - Hamster Food H2 Dwarf','EXO-01','Out of Stock','https://static.wixstatic.com/media/00cbc7_301264094ad04d4abf79e49fd99209e4~mv2.png/v1/fit/w_500,h_500,q_90/file.png',178.00,'454 g',4.90,'Hulled millet, Barley grain, Oatmeal, Red rice, Canary seeds, Freeze-dried protein (Chicken/Mealworms)', 'PetZenith Inc. / Shandong One Pet Supply Chain Management (China)');
insert into product values('P-EXO-002','Versele-Laga Crispy Muesli Hamster Food','EXO-01','Active','https://tailybuddy.com/products/182/2025_-_2026-07-31T142751.977.png',195.00,'1 kg',4.80,'Cereals (Wheat 14%), Derivatives of vegetable origin, Vegetables (Peas 11.5%), Unpeeled peanuts (9%), Seeds', 'Versele-Laga N.V. (Belgium)');
insert into product values('P-EXO-003','BUCATSTATE Desert Bathing Sand for Hamster','EXO-01','Active','https://m.media-amazon.com/images/I/614g9urUWjL._AC_UF1000,1000_QL80_.jpg',675.00,'3 kg',4.67,'100% Natural desert sand (Silica-free)', 'PetZenith Inc. (China)');
insert into product values('P-EXO-004','Jolly Natural Wood Bedding Shavings for Hamster','EXO-01','Active','https://m.media-amazon.com/images/I/714lHYodbnL._AC_UF1000,1000_QL80_.jpg',50.00,'500 g',4.78,'100% Natural wood shavings (Dust-free & chemical-free)', 'Jolly Pet Products (China)');
insert into product values('P-EXO-005','Oxbow Cavy Cuisine Adult Guinea Pig Food','EXO-01','Active','https://tailybuddy.com/products/2582/5lbadultgpigprs-large.png',420.00,'2.25 kg',4.95,'Timothy grass meal, Soybean hulls, Soybean meal, Cane molasses, Wheat middlings', 'Oxbow Animal Health (USA)');
insert into product values('P-EXO-006','Cuni Adult Complete Rabbit Food','EXO-01','Active','https://cache-igetweb-v2.mt108.info/uploads/images-cache/1288/product/668054d365cc81f740da33b97bcd7958_full.png',385.00,'1.75 kg',4.90, 'Derivatives of vegetable origin (Timothy and grasses 10%), Vegetable protein extracts, Vegetables (Carrot 4%), Seeds (Linseed 2%)', 'Versele-Laga N.V. (Belgium)');
insert into product values('P-EXO-007','Oxbow Essentials Chinchilla Food','EXO-01','Active','https://cdn11.bigcommerce.com/s-vmvni2zq0j/images/stencil/1280x1280/products/53272/70983/api6fkcaa__36289.1581525176.jpg?c=2',390.00,'1.36 kg',4.85, 'Alfalfa meal, Soybean hulls, Soybean meal, Wheat middlings, Cane molasses', 'Oxbow Animal Health (USA)');
insert into product values('P-EXO-008','Mazuri Ferret Diet High Protein Food','EXO-01','Active','https://mazuri.com/cdn/shop/files/727613022037_Front_2000x2000_75394396-58f4-4565-abe5-5631bdb301c8.jpg?v=1765908984',1350.00,'2.26 kg',4.80,'Chicken meal, Rice flour, Poultry fat, Spray dried animal blood cells, Chicken, Dried egg product', 'Mazuri / Purina Animal Nutrition (Land O''Lakes, Inc.) (USA)');

insert into Admin_R values('Manager', 'Active');
insert into Admin_R values('Stock', 'Active');
insert into Admin_R values('IT Support', 'Active');
insert into Admin_R values('Owner', 'Active');

insert into Admin values('EMP-001','Thunyanun','Triamlumlert','Manager','999 Phutthamonthon Sai 4 Road, Salaya, Nakhon Pathom 73170, Thailand', '20');
insert into Admin values('EMP-002','Achira','Srivorarakkana','Stock','999 Phutthamonthon Sai 4 Road, Salaya, Nakhon Pathom 73170, Thailand', '20');
insert into Admin values('EMP-003','Anan','-','Stock','999 Phutthamonthon Sai 4 Road, Salaya, Nakhon Pathom 73170, Thailand', '20');
insert into Admin values('EMP-004','Akarawin','Chatsriudomsuk','IT Support','999 Phutthamonthon Sai 4 Road, Salaya, Nakhon Pathom 73170, Thailand', '20');
insert into Admin values('EMP-005','Navapol','Thantiworaphan','Owner','999 Phutthamonthon Sai 4 Road, Salaya, Nakhon Pathom 73170, Thailand', '20');

insert into Account values('ACC-001','Manager001','Sudsangan067','Active','https://drive.google.com/file/d/1OzNQhOVFtRrrvXKnC543OU1Z2SWXKr9v/view','thunyanun.tri@student.mahidol.edu');
insert into Account values('ACC-002','Stock001','Thanapol000','Active','https://drive.google.com/file/d/1Dl6G3tW8MnGHaJhHWPet2sxE8GYX0d5Q/view','achrira.sri@student.mahidol.edu');
insert into Account values('ACC-003','Stock002','Ananta999','Active','https://drive.google.com/file/d/1wu7XNeHnxtGuI3Dlax02396oo7KTcXwK/view','anan@student.mahidol.edu');
insert into Account values('ACC-004','ItSupport001','Jidapa067','Active','https://drive.google.com/file/d/1Xw7Iuu7HcBRQQsAddj40aQ4yHhgWh6IJ/view','akarawin.cha@student.mahidol.edu');
insert into Account values('ACC-005','Owner','Sakuna123','Active','https://drive.google.com/file/d/1TfndYRZOMCNE9tn5KPLutYIRDLc6q_7K/view','navapol.tha@student.mahidol.edu');

insert into Admin_Account values('ACC-001','Manager','Tier1','EMP-001');
insert into Admin_Account values('ACC-002','Stock','Tier2','EMP-002');
insert into Admin_Account values('ACC-003','Stock','Tier2','EMP-003');
insert into Admin_Account values('ACC-004','It Support','Tier2','EMP-004');
insert into Admin_Account values('ACC-005','Owner','Tier1','EMP-005');

insert into Admin_Contact values('EMP-001', 'https://www.facebook.com/asterion.the.goat');
insert into Admin_Contact values('EMP-002', 'https://www.facebook.com/achira.sriworalukkana');
insert into Admin_Contact values('EMP-003', 'https://www.facebook.com/khi.ceiyw.xrxy.cang.2024');
insert into Admin_Contact values('EMP-004', 'https://www.facebook.com/akrawin.aun');
insert into Admin_Contact values('EMP-005', 'https://www.facebook.com/navapol.tn.1');


UPDATE Account
SET Profile_Picture = '/Screenshot 2026-05-22 222609 1.png'
WHERE Account_ID = 'ACC-001';

UPDATE Account
SET Profile_Picture = '/Screenshot 2026-08-09 210753 1.png'
WHERE Account_ID = 'ACC-002';

UPDATE Account
SET Profile_Picture = '/Screenshot 2026-11-05 222818.png'
WHERE Account_ID = 'ACC-003';

UPDATE Account
SET Profile_Picture = '/Screenshot 2026-08-09 211633 1.png'
WHERE Account_ID = 'ACC-004';

UPDATE Account
SET Profile_Picture = '/image 7.png'
WHERE Account_ID = 'ACC-005';
