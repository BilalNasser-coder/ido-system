const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
const bodyParser = require('body-parser');
const multer = require('multer');
const { GoogleGenerativeAI } = require("@google/generative-ai");
require('dotenv').config();

const app = express();
app.use(cors());
app.use(bodyParser.json());

const upload = multer({ storage: multer.memoryStorage() });

// Replace with your actual valid API Key
const genAI = new GoogleGenerativeAI("AIzaSyCRZqB6CPGoEtVxJLRUYOnSiESCWPveI0Y");

// Database Connection (Dynamic for Cloud & Local)
const db = mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'ido_db',
    port: process.env.DB_PORT || 3306,
    ssl: process.env.DB_HOST ? { rejectUnauthorized: false } : false
});

db.connect(err => {
    if (err) console.error("DB Error:", err);
    else console.log('Connected to MySQL Database');
});

// --- ROUTES ---

app.post('/login', (req, res) => {
    const sql = "SELECT * FROM users WHERE (email = ? OR phone = ?) AND password = ?";
    db.query(sql, [req.body.login, req.body.login, req.body.password], (err, data) => {
        if (err) return res.status(500).json(err);
        if (data.length > 0) return res.json({ status: "success", user: data[0] });
        return res.status(401).json({ message: "Invalid credentials" });
    });
});

app.post('/register', (req, res) => {
    const sql = "INSERT INTO users (full_name, email, phone, store_name, password) VALUES (?)";
    const values = [req.body.fullName, req.body.email, req.body.phone, req.body.storeName, req.body.password];
    db.query(sql, [values], (err, data) => {
        if (err) return res.status(500).json(err);
        return res.json({ status: "success", user: { ...req.body, id: data.insertId } });
    });
});

app.get('/setup', (req, res) => {
    const sqlGlobal = "SELECT * FROM settings";
    const sqlCats = "SELECT * FROM categories";
    db.query(sqlGlobal, (err, settingsData) => {
        if (err) return res.status(500).json(err);
        db.query(sqlCats, (err, catsData) => {
            if (err) return res.status(500).json(err);
            const globalSettings = {};
            settingsData.forEach(s => globalSettings[s.setting_key] = s.setting_value);
            const mappedCategories = catsData.map(c => ({
                id: c.id, name: c.name, marginRetail: c.margin_retail, marginWholesale: c.margin_wholesale, marginBox: c.margin_box
            }));
            res.json({ globalSettings, categories: mappedCategories });
        });
    });
});

app.post('/setup', (req, res) => {
    const { globalSettings, categories } = req.body;
    if (globalSettings) {
        for (const [key, value] of Object.entries(globalSettings)) {
            const sql = "INSERT INTO settings (setting_key, setting_value) VALUES (?, ?) ON DUPLICATE KEY UPDATE setting_value = ?";
            db.query(sql, [key, value, value]);
        }
    }
    if (categories && categories.length > 0) {
        db.query("DELETE FROM categories", () => {
            const catValues = categories.map(c => [ c.name, c.marginRetail || 0, c.marginWholesale || 0, c.marginBox || 0 ]);
            const sql = "INSERT INTO categories (name, margin_retail, margin_wholesale, margin_box) VALUES ?";
            db.query(sql, [catValues]);
        });
    }
    res.json({ status: "success" });
});

// --- AI ANALYZE ---
app.post('/analyze', upload.single('file'), async (req, res) => {
    try {
        if (!req.file) return res.status(400).send("No file uploaded");

        const dbDataPromise = new Promise((resolve) => {
            db.query("SELECT * FROM categories", (err, cats) => {
                if (err) cats = [];
                db.query("SELECT * FROM settings", (err2, settings) => {
                    if (err2) settings = [];
                    const settingsObj = {};
                    settings.forEach(s => settingsObj[s.setting_key] = s.setting_value);
                    resolve({ categories: cats, settings: settingsObj });
                });
            });
        });

        const { categories, settings } = await dbDataPromise;
        const categoryList = categories.map(c => c.name).join(", ");
        const systemRate = parseFloat(settings.exchangeRate) || 89500;

        const model = genAI.getGenerativeModel({ model: "gemini-flash-latest" });
        
        const imagePart = {
            inlineData: {
                data: req.file.buffer.toString("base64"),
                mimeType: req.file.mimetype,
            },
        };

        const prompt = `
            Analyze this supermarket invoice. Extract data into strictly valid JSON.
            
            1. **GLOBAL FIELDS**:
               - "invoice_total": Grand total.
               - "exchange_rate": Look for explicit rate (e.g. 89500).
               - "vat_detected": true if VAT (11%) is added at the end.

            2. **ROW EXTRACTION**:
               - "item_name": Full description.
               - "barcode": Scan for 8-14 digit numbers.
               - "qty": The quantity shown in the Qty column (Invoice Quantity).
               - "line_total": Total price for the line.
               - "item_currency": "USD" or "LBP".
               
               - **"pack_size" (CRITICAL)**: 
                 Look closely at the Item Name.
                 - If name contains "*12", "x12", "12/s" -> pack_size is 12.
                 - If name contains "*24", "x24" -> pack_size is 24.
                 - If name contains "Krouz" -> pack_size is 10.
                 - If no multiplication sign or count is found, pack_size is 1.

               - **"suggested_category"**:
                 Categorize into ONE of: [${categoryList}].

            JSON OUTPUT:
            { "exchange_rate": null, "vat_detected": false, "rows": [] }
        `;

        const result = await model.generateContent([prompt, imagePart]);
        const response = await result.response;
        const text = response.text().replace(/```json/g, '').replace(/```/g, '').trim();
        
        let jsonResponse;
        try { jsonResponse = JSON.parse(text); } 
        catch (e) { jsonResponse = { rows: [] }; }

        let finalRate = systemRate;
        if (jsonResponse.exchange_rate && parseFloat(jsonResponse.exchange_rate) > 1000) {
            finalRate = parseFloat(jsonResponse.exchange_rate);
        }

        if(jsonResponse.rows) {
            jsonResponse.rows = jsonResponse.rows.map((r, i) => {
                let invoiceQty = parseFloat(r.qty) || 1;
                let lineTotal = parseFloat(r.line_total) || 0;
                
                // 1. Currency & Conversion to LBP
                let isUsd = false;
                if (r.item_currency === 'USD' || r.item_currency === '$') isUsd = true;
                else if (!r.item_currency && lineTotal > 0 && lineTotal < 1000) isUsd = true; 

                let lineTotalLBP = isUsd ? lineTotal * finalRate : lineTotal;

                // 2. Pack Size Logic
                let packSize = parseInt(r.pack_size);
                if (!packSize || isNaN(packSize)) packSize = 1;

                // 4. Cost Calc (Cost per single piece)
                let costPerBuyingUnit = invoiceQty > 0 ? lineTotalLBP / invoiceQty : 0;
                let costPerPiece = costPerBuyingUnit / packSize;

                // 5. Category Matching
                let catName = "";
                if (r.suggested_category && categories.length > 0) {
                    const matchedCat = categories.find(c => 
                        c.name.toLowerCase().includes(r.suggested_category.toLowerCase())
                    );
                    if (matchedCat) catName = matchedCat.name;
                }

                return { 
                    row_id: i + 1,
                    barcode: r.barcode || "",
                    item_name: r.item_name,
                    qty: invoiceQty,       
                    inner_qty: packSize,   
                    unit_cost: costPerPiece, 
                    suggested_category: catName, 
                    price_retail: 0, 
                    price_wholesale: 0, 
                    price_box: 0
                };
            });
        }

        jsonResponse.final_exchange_rate = finalRate;
        res.json(jsonResponse);

    } catch (error) {
        console.error("AI Error:", error);
        res.status(500).json({ message: "Failed to analyze invoice" });
    }
});

app.post('/save-invoice', (req, res) => { res.json({ status: "success" }); });

// --- IMPORTANT CHANGE FOR RENDER DEPLOYMENT ---
const PORT = process.env.PORT || 3001; 
app.listen(PORT, () => { console.log(`Backend Server running on port ${PORT}`); });