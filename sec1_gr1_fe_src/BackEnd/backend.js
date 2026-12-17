/* -- Import Libraries ---- */
const express = require('express');
const path = require('path');
const mysql = require('mysql2');
const dotenv = require('dotenv');
const session = require('express-session');
const cp = require('cookie-parser');
const { error } = require('console');


/* -- Setting .env ---- */
dotenv.config();

/* -- Setting Router ---- */
const app = express();
const router = express.Router();

/* -- CORS Setup ---- */
app.use((req,res,next) => {
    const allowedOrigins = ['http://localhost:3000', 'http://127.0.0.1:3000'];
    const origin = req.headers.origin;
    if (allowedOrigins.includes(origin)) {
        res.setHeader('Access-Control-Allow-Origin', origin);
    }
    res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    res.header('Access-Control-Allow-Credentials', 'true');

    if (req.method === 'OPTIONS') {
        return res.sendStatus(200);
    }
    next();
});

/* -- Setting POST request ---- */
app.use(express.json());
app.use(express.urlencoded({ extended : true }));

/* -- Setting Cookie ---- */
app.use(cp());

/* -- Setting Session ---- */
app.use(session({
    secret : process.env.SESSION_SECRET,
    resave : false,
    saveUninitialized : true,
    cookie: {
        httpOnly: true,
        secure: false,
        maxAge: 1000 * 60 * 60 * 24
    }
}));

/* -- Connection to MySQL ---- */
var connection = mysql.createConnection ({
    host : process.env.MYSQL_HOST,
    user : process.env.MYSQL_USERNAME,
    password : process.env.MYSQL_PASSWORD,
    database : process.env.MYSQL_DATABASE ,
    port : process.env.MYSQL_PORT || 3307  /*-- For frontend's dev's testing (JUST IN CASE)*/
});

/* -- Connection to DB ---- */
connection.connect(function(error) {
    if (error) { throw error; }
    console.log(`Connect DB: ${process.env.MYSQL_DATABASE}`);
});
/* -- helper SQL query ---- */
const query = (sql, values) =>
  new Promise((resolve, reject) => {
    connection.query(sql, values, (err, result) => (err ? reject(err) : resolve(result)));
  });
/* pick */
const pick = (body, fields) => {
  const out = {};
  fields.forEach((f) => {
    if (body[f] !== undefined) out[f] = body[f];
  });
  return out;
};
/* -- Routing ---- */
router.get('/current-user', (req, res) => {
  if (req.session.user) {
    return res.json({ loggedIn: true, user: req.session.user });
  }
  res.status(401).json({ loggedIn: false, user: null });
});

// --- Checking for connection ----
router.get('/health', (req,res) => {
    res.json({status : 'ok', message: 'Backend is running!'});
});

// --- Checking for current Session (Check login session for react) ----
router.get('/me', (req,res) => {
    if (req.session.user) {
        return res.json({loggedIn: true, user: req.session.user});
    }
    res.status(401).json({loggedIn: false, user: null});
});

/*
Testing Login
CASE 1
method: post
URL: http://localhost:49167/api/login
body: raw JSON
{
    "email": "anan@student.mahidol.edu",
    "password":"Ananta999"
}
expect:
{
    "message": "Login and Add Session Complete!",
    "user": {
        "id": "ACC-003",
        "Account_ID": "ACC-003",
        "username": "Stock002",
        "Username": "Stock002",
        "email": "anan@student.mahidol.edu",
        "Email": "anan@student.mahidol.edu",
        "status": "Active",
        "Status": "Active",
        "Profile_Picture": "/Screenshot 2026-11-05 222818.png",
        "profilePic": "/Screenshot 2026-11-05 222818.png"
    },
    "session": [
        {
            "Run_No": 3,
            "Session_ID": "SESS-0003",
            "Session_Date": "2026-11-25T17:00:00.000Z",
            "Session_Time": "15:57:20",
            "Account_ID": "ACC-003"
        }
    ]
}
CASE 2
method: post
URL: http://localhost:49167/api/login
body: raw JSON
{
    "email": "anutin@gmail.com",
    "password":"Anutin007"
}
expect:
{
    "message": "Incorrect Email or Password"
}
*/


// --- API Login ----
router.post('/login', (req, res) => {
  console.log('Now at /login');
  const { email, password } = req.body;
  const sql = 'SELECT * FROM account WHERE Email = ? AND Password = ?';

  connection.query(sql, [email, password], (err, results) => {
    if (err) {
      return res.status(500).json({ message: 'Database error', error: err.message });
    }

    if (results.length === 0) {
      console.log('Incorrect Email or Password');
      return res.status(401).json({ message: 'Incorrect Email or Password' });
    }

    console.log(`Correct Email = ${results[0].Email} and Password = ${results[0].Password}`);

    // แปลงลิงก์ Google Drive จาก /view หรือ /preview ให้เป็นลิงก์รูปที่ <img> โหลดได้
    const avatarUrl = formatImageUrl(results[0].Profile_Picture);

    const user = {                        // ลดโอกาสเกิดปัญหา case-sensitive ของ key-value ใน object
      id: results[0].Account_ID,
      Account_ID: results[0].Account_ID,
      username: results[0].Username,
      Username: results[0].Username,
      email: results[0].Email,
      Email: results[0].Email,
      status: results[0].Status,
      Status: results[0].Status,
      Profile_Picture: avatarUrl,
      profilePic: avatarUrl
    };

    req.session.user = user;

    // --- เพิ่มข้อมูล Login ลงในฐานข้อมูล Session ---
    connection.query("INSERT INTO Session (Session_Date, Session_Time, Account_ID) VALUES (CURDATE(), CURTIME(), ?)", [user.id] ,(err,result) => {
      if(err){
        return res.status(500).json({ message: 'Cannot insert Database : Session', error: err.message})
      }

      connection.query("SELECT * FROM Session WHERE Account_ID = ? ORDER BY Run_No DESC LIMIT 1", [user.id], (err, sessionResult) => {
        if (err) {
          return res.status(500).json({ message: 'Cannot select Database : Session', error: err.message });
        }

        // ส่งข้อมูลแถวแรก (sessionResult[0]) กลับไปแสดงผล
        res.json({ 
          message: 'Login and Add Session Complete!', 
          user, 
          session: sessionResult 
        })
      });
    });
  });
});
// --- API getting all product ----
/*
Testing Select all product
method: get
URL: http://localhost:49167/api/products
*/

// --- API getting all product ----
router.get('/products', (req, res) => {
  const sql = `
    SELECT p.*, c.Category_Name
    FROM product p
    LEFT JOIN category c ON p.Category_ID = c.Category_ID
    `;

  connection.query(sql, (err, results) => {
    if (err) {
      return res.status(500).json({ message: 'Cannot getting database for products', error: err.message });
    }
    res.json(results);
  });
});

// --- API getting one product ----
/*
Testing Select one product
method: get
CASE 1
URL: http://localhost:49167/api/products/P-CAT-002
expect:
[
    {
        "Product_ID": "P-CAT-002",
        "Product_Name": "Pramy - Tuna And Salmon Flavor Wetfood For Senior Cat",
        "Category_ID": "CAT-01",
        "Product_Status": "Active",
        "Picture": "https://www.central.co.th/_next/image?url=https%3A%2F%2Fassets.central.co.th%2Ffile-assets%2FCDSPIM%2Fweb%2FImage%2FMKP1405%2FPRAMY-TunaAndSalmonFlavorWetfoodForSeniorCat70G-MKP1405955-1.webp&w=1080&q=75",
        "Price": "25.00",
        "Net_Contents": "70 g",
        "Rating": "4.80",
        "Ingredients": "White meat tuna, Salmon",
        "Origin": "Shaw Ping Co., Ltd. (Thailand)"
    }
]
CASE 2
URL: http://localhost:49167/api/products/P-CAT-011
expect: 
{
    "message": "Product not Found"
}
*/
// --- API getting one product ----
router.get('/products/:id', (req, res) => {
  connection.query("SELECT * FROM product WHERE Product_ID = ?",[req.params.id], (err, results) => {
    if (err) {
      return res.status(500).json({ message: 'Cannot getting database for products', error: err.message });
    }
    if(results.length === 0){
      return res.status(500).json({ message: 'Product not Found'});
    }
    res.json(results);
  });
});

// --- API Insert product ----
/*
Testing Insert a new Product
method: post
URL: http://localhost:49167/api/products
CASE 1
body: raw JSON
{
  "Product_ID": "P-CAT-009",
  "Product_Name": "Can Can Cat Food",
  "Category_ID": "CAT-01",
  "Product_Status": "Active",
  "Picture": "https://static.wikitide.net/battlecatswiki/7/76/Cat_Food.png",
  "Price": "150.00",
  "Net_Contents": "100 g",
  "Rating": "4.50",
  "Ingredients": "Tuna, fish broth ",
  "Origin": "Japan"
}
expect:
{
    "success": true,
    "message": "Insert Product ID:P-CAT-009"
}
CASE 2
{
  "Product_ID": "P-CAT-009",
  "Product_Name": "Cat food very good trust me",
  "Category_ID": "CAT-01",
  "Product_Status": "Active",
  "Picture": "https://static.wikitide.net/battlecatswiki/7/76/Cat_Food.png",
  "Price": "150.00",
  "Net_Contents": "100 g",
  "Rating": "4.50",
  "Ingredients": "Tuna, fish broth ",
  "Origin": "Thailand"
}
expect:
{
    "message": "Cannot insert product",
    "error": "Duplicate entry 'P-CAT-009' for key 'product.PRIMARY'"
}
*/
// --- API Insert product ----
router.post("/products", (req, res) => {
  const data = {};
  const field = ["Product_ID", "Product_Name", "Category_ID", "Product_Status",
                "Picture", "Price", "Net_Contents", "Rating", "Ingredients", "Origin"];
  field.forEach((x) =>{
    if (req.body[x] !== undefined) { //we don't want no name product aren't we
      data[x] = req.body[x];
    }
  });

  connection.query("INSERT INTO product SET ?", data,(err,result) => {
    if(err){
      return res.status(500).json({ message: 'Cannot insert product', error: err.message})
    }
    res.json({ success: true, message: `Insert Product ID:${data.Product_ID}`});
  })
});

// --- API Update product ----
/*
Testing Update a Product
method: put
CASE 1
URL: http://localhost:49167/api/products/P-CAT-009
body: raw JSON
{
  "Product_Name": "CAN CAT CAN CAN CAN FOOD",
  "Category_ID": "CAT-01",
  "Product_Status": "Out of Stock",
  "Picture": "https://static.wikitide.net/battlecatswiki/7/76/Cat_Food.png",
  "Price": "150.00",
  "Net_Contents": "100 g",
  "Rating": "4.50",
  "Ingredients": "Tuna, fish broth ",
  "Origin": "Japan"
}
expect:
{
    "success": true,
    "data": {
        "Product_Name": "CAN CAT CAN CAN CAN FOOD",
        "Category_ID": "CAT-01",
        "Product_Status": "Out of Stock",
        "Picture": "https://static.wikitide.net/battlecatswiki/7/76/Cat_Food.png",
        "Price": "150.00",
        "Net_Contents": "100 g",
        "Rating": "4.50",
        "Ingredients": "Tuna, fish broth ",
        "Origin": "Japan"
    }
}

CASE 2
URL: http://localhost:49167/api/products/P-BRD-010
body: raw JSON
{
  "Product_Name": "BIRB FOOD FOR AMAZING BIRD",
  "Category_ID": "BRD-01",
  "Product_Status": "Active",
  "Picture": "https://m.media-amazon.com/images/I/71ACXezgIWL.jpg",
  "Price": "280.00",
  "Net_Contents": "180 g",
  "Rating": "4.7",
  "Ingredients": "Cereals, Seeds, Honey, Bakery products",
  "Origin": "Vitakraft Pet Care GmbH & Co. KG (Germany)"
}
expect:
{
    "message": "Product not found"
}

*/
// --- API Update product ----
router.put("/products/:id", (req, res) => {
  const data = {}
  const field = ["Product_Name", "Category_ID", "Product_Status","Picture", 
                  "Price", "Net_Contents", "Rating", "Ingredients", "Origin"];
  field.forEach((x) =>{
    if (req.body[x] !== undefined) { //we don't want no name product aren't we
      data[x] = req.body[x];}
  })
  connection.query("UPDATE product SET ? WHERE Product_ID = ?", [data,req.params.id],
    (err,result) => {
    if(err){
      return res.status(400).json({ message: 'Cannot Update product', error: err.message})
    }
    if(result.affectedRows === 0){
      return res.status(404).json({ message: "Product not found"});
    }
    res.json({ success: true, data});
  })
})
// --- API Delete product ----
/*
Testing Delete a Product
method: DELETE
CASE 1
URL: http://localhost:49167/api/products/P-CAT-009
expect:
{
    "message": "Product deleted successfully"
}
CASE 2
URL: http://localhost:49167/api/products/P-DOG-111
{
    "message": "Product Not found"
}
*/
// --- API Delete product ----
router.delete("/products/:id", (req, res) => {
  connection.query("DELETE FROM product WHERE Product_ID = ?", [req.params.id],(err, result) => {
    if(err) return res.status(500).json(err);
    if(result.affectedRows === 0){
      return res.status(404).json({ message: "Product Not found" })
    }
    res.json({message: "Product deleted successfully"})
  })
})


// --- API getting all user ----
/*
Testing Select all user
method: get
URL: http://localhost:49167/api/users
*/

// --- API getting all Staff & Admin users ----
router.get('/users', (req, res) => {
  const sql = `
    SELECT 
      a.Account_ID,
      a.Username,
      a.Email,
      a.Status,
      a.Profile_Picture,
      aa.Account_Role,
      aa.Tier_Tag,
      aa.Emp_ID,
      ad.A_First_Name,
      ad.A_Last_Name
    FROM Account a
    LEFT JOIN Admin_Account aa ON a.Account_ID = aa.Account_ID
    LEFT JOIN Admin ad ON aa.Emp_ID = ad.Emp_ID
  `;

  connection.query(sql, (err, results) => {
    if (err) {
      return res.status(500).json({ message: 'Cannot get users from database', error: err.message });
    }

    const formatted = results.map((u) => ({
      ...u,
      Profile_Picture: formatImageUrl(u.Profile_Picture)
    }));

    res.json(formatted);
  });
});
//get Staff & Admin users
/*

method: get
CASE 1
URL: http://localhost:49167/api/users/ACC-001
expect:
{
    "Account_ID": "ACC-001",
    "Username": "Manager001",
    "Email": "thunyanun.tri@student.mahidol.edu",
    "Status": "Active",
    "Profile_Picture": "/Screenshot 2026-05-22 222609 1.png",
    "Account_Role": "Manager",
    "Tier_Tag": "Tier1",
    "Emp_ID": "EMP-001",
    "A_First_Name": "Thunyanun",
    "A_Last_Name": "Triamlumlert"
}
CASE 2
URL: http://localhost:49167/api/products/ACC-010
expect:
{
    "message": "User not found"
}
*/

//get Staff & Admin users
router.get('/users/:id', (req, res) => {
  const sql = `
    SELECT 
      a.Account_ID,
      a.Username,
      a.Email,
      a.Status,
      a.Profile_Picture,
      aa.Account_Role,
      aa.Tier_Tag,
      aa.Emp_ID,
      ad.A_First_Name,
      ad.A_Last_Name
    FROM Account a
    LEFT JOIN Admin_Account aa ON a.Account_ID = aa.Account_ID
    LEFT JOIN Admin ad ON aa.Emp_ID = ad.Emp_ID
    WHERE a.Account_ID = ?
  `;

  connection.query(sql,req.params.id, (err, results) => {
    if (err) {
      return res.status(500).json({ message: 'Cannot get users from database', error: err.message });
    }
    if (results.length === 0) {
      return res.status(404).json({ message: 'User not found' });
    }
    user = results[0];
    res.json({
      ...user,
      Profile_Picture: formatImageUrl(user.Profile_Picture)

    });
  });
});

/* //Insert Account
CASE 1
URL: http://localhost:49167/api/users/
method: post
body: raw JSON
{
  "Account_ID": "ACC-101",
  "Username": "Someone",
  "Password": "someonepassword",
  "Email": "someone@gmail.com",
  "Status": "Active",
  "Profile_Picture": "https://upload.wikimedia.org/wikipedia/en/e/e6/Puss_in_Boots_Widening_His_Eyes.png?utm_source=en.wikipedia.org&utm_campaign=index&utm_content=original",
  "Account_Role": "IT Staff",
  "Tier_Tag": "Tier2",
  "Emp_ID": "EMP-220",
  "A_First_Name": "Someone",
  "A_Last_Name": "Somewhere",
  "Admin_Role": "Staff",
  "Address": "Pacific Ocean",
  "Age": 210
}
expect:
{
    "success": true,
    "message": "Account ID:ACC-101"
}
CASE 2
URL: http://localhost:49167/api/users/
method: post
body: raw JSON
{
  "Account_ID": "ACC-001",
  "Username": "Someone",
  "Password": "someonepassword",
  "Email": "someone@gmail.com",
  "Status": "Active",
  "Profile_Picture": "https://upload.wikimedia.org/wikipedia/en/e/e6/Puss_in_Boots_Widening_His_Eyes.png?utm_source=en.wikipedia.org&utm_campaign=index&utm_content=original",
  "Account_Role": "IT Staff",
  "Tier_Tag": "Tier2",
  "Emp_ID": "EMP-001",
  "A_First_Name": "Someone",
  "A_Last_Name": "Somewhere",
  "Admin_Role": "Staff",
  "Address": "Pacific Ocean",
  "Age": 210
}
expect:
{
    "message": "Cannot insert admin",
    "error": "Duplicate entry 'EMP-001' for key 'admin.PRIMARY'"
}

*/
//Insert Account
router.post("/users", (req, res) => {
  const Account_Field = ["Account_ID", "Username", "Email", "Password", "Status", "Profile_Picture"];
  const Admin_Acc_Field = ["Account_Role", "Tier_Tag"];
  const Admin_Field = ["Emp_ID", "A_First_Name", "A_Last_Name","Admin_Role","Address","Age"];

  const account_data = {};
  Account_Field.forEach((x) => {
    if (req.body[x] !== undefined) {
      account_data[x] = req.body[x];
    }
  });

  const admin_acc_data = {};
  Admin_Acc_Field.forEach((x) => {
    if (req.body[x] !== undefined) {
      admin_acc_data[x] = req.body[x];
    }
  });

  const admin_data = {};
  Admin_Field.forEach((x) => {
    if (req.body[x] !== undefined) {
      admin_data[x] = req.body[x];
    }
  });

  connection.query("INSERT INTO admin SET ?", admin_data, (err) => {
    if (err)
      return res
        .status(500)
        .json({ message: "Cannot insert admin", error: err.message });

    connection.query("INSERT INTO account SET ?", account_data, (err, result) => {
      if (err)
        return res
          .status(500)
          .json({ message: "Cannot insert account", error: err.message });

      const accountId = account_data.Account_ID;
      const linkData = {
        ...admin_acc_data,
        Account_ID: accountId,
        Emp_ID: admin_data.Emp_ID,
      };

      connection.query("INSERT INTO Admin_Account SET ?", linkData, (err) => {
        if (err)
          return res
            .status(500)
            .json({ message: "Cannot link account", error: err.message });

        res.json({ success: true, message: `Account ID:${accountId}` });
      });
    });
  });
});
/*Update Account
CASE 1
URL: http://localhost:49167/api/users/ACC-001
method: put
body: raw JSON
{ 
  "Status": "InActive", 
  "Account_Role": "IT-Support" 
}
expect:
{
    "success": true,
    "message": "Account ID:ACC-001 updated"
}
CASE 2
URL: http://localhost:49167/api/users/ACC-010
method: put
body: raw JSON
{ 
  "Username": "ThisisTESTNAME",
  "Account_Role": "IT-Support" 
}
expect:
{
    "message": "User not found"
}
*/
//Update Account
router.put("/users/:id", async (req, res) => {
  const id = req.params.id;

  const account = pick(req.body, [
    "Username",
    "Email",
    "Password",
    "Status",
    "Profile_Picture",
  ]);
  const link = pick(req.body, ["Account_Role", "Tier_Tag"]);
  const admin = pick(req.body, [
    "A_First_Name",
    "A_Last_Name",
    "Admin_Role",
    "Address",
    "Age",
  ]);

  const has = (obj) => Object.keys(obj).length > 0;

  if (!has(account) && !has(link) && !has(admin)) {
    return res.status(400).json({ message: "No valid fields" });
  }

  try {
    const rows = await query(
      "SELECT Emp_ID FROM Admin_Account WHERE Account_ID = ?",
      [id],
    );
    if (rows.length === 0) {
      return res.status(404).json({ message: "User not found" });
    }
    const empId = rows[0].Emp_ID;

    if (has(account))
      await query("UPDATE account SET ? WHERE Account_ID = ?", [account, id]);
    if (has(link))
      await query("UPDATE Admin_Account SET ? WHERE Account_ID = ?", [
        link,
        id,
      ]);
    if (has(admin))
      await query("UPDATE admin SET ? WHERE Emp_ID = ?", [admin, empId]);

    res.json({ success: true, message: `Account ID:${id} updated` });
  } catch (err) {
    res.status(500).json({ message: "Cannot update user", error: err.message });
  }
});
/*Delete Account
CASE 1
URL: http://localhost:49167/api/users/ACC-001
method: delete
expect:
{
    "success": true,
    "message": "Account ID:ACC-001 deleted"
}
CASE 2
URL: http://localhost:49167/api/users/ACC-099
method: put
expect:
{
    "message": "User not found"
}
*/
//Delete account
router.delete("/users/:id", async (req, res) => {
  const id = req.params.id;

  try {
    const rows = await query(
      "SELECT Emp_ID FROM Admin_Account WHERE Account_ID = ?",
      [id],
    );

    if (rows.length === 0) {
      return res.status(404).json({ message: "User not found" });
    }

    const empId = rows[0].Emp_ID;

    await query("DELETE FROM session WHERE Account_ID = ?", [id]);
    await query("DELETE FROM admin_contact WHERE Emp_ID = ?", [empId]);
    await query("DELETE FROM management WHERE Emp_Id = ?", [empId]);
    await query("DELETE FROM admin_account WHERE Account_ID = ?", [id]);
    await query("DELETE FROM account WHERE Account_ID = ?", [id]);
    await query("DELETE FROM admin WHERE Emp_ID = ?", [empId]);

    res.json({
      success: true,
      message: `Account ID:${id} deleted`,
    });
  } catch (err) {
    if (
      err.code === "ER_ROW_IS_REFERENCED_2" ||
      err.code === "ER_ROW_IS_REFERENCED"
    ) {
      return res.status(409).json({
        message: "Cannot delete: this user is referenced by other records",
        error: err.message,
      });
    }

    res.status(500).json({
      message: "Cannot delete user",
      error: err.message,
    });
  }
});

/* -- Helper: Convert Google Drive link to direct image URL ---- */
function formatImageUrl(rawUrl) {
  if (!rawUrl) return null;
  const trimmed = String(rawUrl).trim();
  const match = trimmed.match(/\/file\/d\/([^/]+)/);
  if (match && match[1]) {
    return `https://lh3.googleusercontent.com/d/${match[1]}`;
  }
  return trimmed;
}

router.get('/users', (req, res) => {
  const sql = `
    SELECT 
      a.Account_ID,
      a.Username,
      a.Email,
      a.Status,
      a.Profile_Picture,
      aa.Account_Role,
      aa.Tier_Tag,
      aa.Emp_ID,
      ad.A_First_Name,
      ad.A_Last_Name,
      ad.Address,
      ad.Age
    FROM Account a
    LEFT JOIN Admin_Account aa ON a.Account_ID = aa.Account_ID
    LEFT JOIN Admin ad ON aa.Emp_ID = ad.Emp_ID
  `;

  connection.query(sql, (err, results) => {
    if (err) {
      return res.status(500).json({ message: 'Cannot get users from database', error: err.message });
    }

    const formatted = results.map((u) => ({
      ...u,
      Profile_Picture: formatImageUrl(u.Profile_Picture)
    }));

    res.json(formatted);
  });
});

// -- Connecting API Router with /api ----
app.use('/api', router);

// -- Serve React Frontend ----
const buildPath = path.join(__dirname, '...', 'Frontend', 'build');
app.use(express.static(buildPath));

// -- Catch-all route ----
app.get('/{*splat}', (req, res) => {
    // res.send('Backend is working!');
    res.sendFile(path.join(buildPath, 'index.html'));
});

/* -- Run Server ---- */
app.listen(process.env.PORT, () => {
    console.log(`Server listening on port: ${process.env.PORT}`);
})