require('dotenv').config();
const express = require('express');
const cors = require('cors');
const sql = require('mssql');
const multer = require('multer');
const csv = require('csv-parser');
const fs = require('fs');
const path = require('path');

const port = process.env.PORT || 5000;
const app = express();

// Ensure uploads directory exists
const uploadDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir);
}

const upload = multer({ dest: 'uploads/' });

app.use(cors());
app.use(express.json({ limit: '10mb' }));

const dbConfig = {
    server: process.env.DB_SERVER || 'DESKTOP-N87R63J/SQLEXPRESS',
    database: process.env.DB_DATABASE || 'PingsAnime',
    user: process.env.DB_USER || 'Appuser',
    password: process.env.DB_PASSWORD || 'Art3c0-Syst3m',
    options: {
        encrypt: false,
        trustServerCertificate: true
    }
};

let pool;

async function connectToDatabase() {
    try {
        pool = await sql.connect(dbConfig);
        console.log('Connected to SQL Server PingsAnime Database');
    } catch (err) {
        console.error('Database connection failed!', err);
    }
}

connectToDatabase();

// Get all Figures
app.get('/api/figures', async (req, res) => {
    try {
        const result = await pool.request().query('SELECT * FROM Figures WHERE IsActive = 1');
        res.json(result.recordset);
    } catch (err) {
        console.error('Failed to fetch figures:', err);
        res.status(500).json({ error: err.message });
    }
});

// Get all Apparel
app.get('/api/apparel', async (req, res) => {
    try {
        const result = await pool.request().query('SELECT * FROM Apparel WHERE IsActive = 1');
        res.json(result.recordset);
    } catch (err) {
        console.error('Failed to fetch apparel:', err);
        res.status(500).json({ error: err.message });
    }
});

app.post('/api/login', async (req, res) => {
    const { alias, passcode } = req.body;
    try {
        const result = await pool.request()
            .input('alias', sql.NVarChar, alias)
            .query('SELECT * FROM Customers WHERE Alias = @alias');

        const user = result.recordset[0];

        if (!user) {
            return res.status(401).json({ success: false, message: 'Alias not found.' });
        }

        if (user.PasscodeHash === passcode) {
            res.json({ success: true, user });
        } else {
            res.status(401).json({ success: false, message: 'Invalid passcode.' });
        }
    } catch (err) {
        res.status(500).json({ success: false, message: 'Internal Server Error', error: err.message });
    }
});

app.post('/api/register', async (req, res) => {
    const {
        alias, passcode, email,
        firstName, lastName,
        address1, address2, address3,
        city, county, country, postcode, mobileNumber,
        avatarBase64
    } = req.body;

    // Validate required fields
    if (!alias || !passcode || !email || !firstName || !lastName || !address1 || !city || !country || !postcode || !mobileNumber) {
        return res.status(400).json({ success: false, message: 'Missing required fields.' });
    }

    try {
        // Check if alias or email already exists
        const checkResult = await pool.request()
            .input('alias', sql.NVarChar, alias)
            .input('email', sql.NVarChar, email)
            .query('SELECT Alias, Email FROM Customers WHERE Alias = @alias OR Email = @email');

        if (checkResult.recordset.length > 0) {
            const existing = checkResult.recordset[0];
            if (existing.Alias === alias) return res.status(409).json({ success: false, message: 'Alias is already taken.' });
            if (existing.Email === email) return res.status(409).json({ success: false, message: 'Email is already taken.' });
        }

        // Insert new user
        const result = await pool.request()
            .input('alias', sql.NVarChar, alias)
            .input('email', sql.NVarChar, email)
            .input('passcodeHash', sql.NVarChar, passcode) // In a real app, hash this!
            .input('firstName', sql.NVarChar, firstName)
            .input('lastName', sql.NVarChar, lastName)
            .input('address1', sql.NVarChar, address1)
            .input('address2', sql.NVarChar, address2 || '')
            .input('address3', sql.NVarChar, address3 || '')
            .input('city', sql.NVarChar, city)
            .input('county', sql.NVarChar, county || '')
            .input('country', sql.NVarChar, country)
            .input('postcode', sql.NVarChar, postcode)
            .input('mobileNumber', sql.NVarChar, mobileNumber)
            .input('avatarData', sql.NVarChar(sql.MAX), avatarBase64 || '')
            .query(`
                INSERT INTO Customers (
                    Alias, Email, PasscodeHash, 
                    FirstName, LastName, 
                    Address1, Address2, Address3, 
                    City, County, Country, Postcode, MobileNumber, AvatarData
                ) 
                OUTPUT INSERTED.*
                VALUES (
                    @alias, @email, @passcodeHash,
                    @firstName, @lastName,
                    @address1, @address2, @address3,
                    @city, @county, @country, @postcode, @mobileNumber, @avatarData
                )
            `);

        const newUser = result.recordset[0];
        res.status(201).json({ success: true, user: newUser, message: 'Account created successfully!' });

    } catch (err) {
        console.error('Registration error:', err);
        res.status(500).json({ success: false, message: 'Internal Server Error', error: err.message });
    }
});

app.post('/api/checkout', async (req, res) => {
    const { customerId, items, totalAmount } = req.body;

    if (!customerId || !items || items.length === 0 || totalAmount === undefined) {
        return res.status(400).json({ success: false, message: 'Invalid checkout data.' });
    }

    const transaction = new sql.Transaction(pool);
    try {
        await transaction.begin();

        // 1. Create Order
        const orderRequest = new sql.Request(transaction);
        orderRequest.input('customerId', sql.Int, customerId);
        orderRequest.input('totalAmount', sql.Decimal(10, 2), totalAmount);

        const orderResult = await orderRequest.query(`
            INSERT INTO Orders (CustomerID, TotalAmount, Status)
            OUTPUT INSERTED.OrderID
            VALUES (@customerId, @totalAmount, 'Completed')
        `);

        const orderId = orderResult.recordset[0].OrderID;

        // 2. Insert Order Items mapping out the Generic product ID ("fig_1" or "app_2")
        for (const item of items) {
            const itemRequest = new sql.Request(transaction);
            itemRequest.input('orderId', sql.Int, orderId);
            itemRequest.input('quantity', sql.Int, item.quantity);
            itemRequest.input('purchasePrice', sql.Decimal(10, 2), item.price);

            const isFig = item.id.startsWith('fig_');
            const actualId = parseInt(item.id.replace('fig_', '').replace('app_', ''), 10);

            if (isFig) {
                itemRequest.input('figureId', sql.Int, actualId);
                await itemRequest.query(`
                    INSERT INTO OrderItems (OrderID, FigureID, Quantity, PurchasePrice)
                    VALUES (@orderId, @figureId, @quantity, @purchasePrice)
                `);
            } else {
                itemRequest.input('apparelId', sql.Int, actualId);
                await itemRequest.query(`
                    INSERT INTO OrderItems (OrderID, ApparelID, Quantity, PurchasePrice)
                    VALUES (@orderId, @apparelId, @quantity, @purchasePrice)
                `);
            }
        }

        // 3. Power-Up Gamification: Update Customer XP & RankName
        const xpGained = Math.floor(Math.max(0, totalAmount) * 10); // 10 XP per £1.00 spent

        // Fetch current XP directly through the isolated transaction
        const xpReq = new sql.Request(transaction);
        xpReq.input('customerId', sql.Int, customerId);
        const xpQuery = await xpReq.query('SELECT XP FROM Customers WHERE CustomerID = @customerId');

        let targetXp = xpGained;
        if (xpQuery.recordset && xpQuery.recordset.length > 0) {
            targetXp += xpQuery.recordset[0].XP;
        }

        // Calculate Rank Tier Boundaries
        let newRank = 'Rookie';
        if (targetXp >= 3000) {
            newRank = 'Champion';
        } else if (targetXp >= 1500) {
            newRank = 'Elite';
        } else if (targetXp >= 500) {
            newRank = 'Fighter';
        }

        // Apply to Database securely inside the atomic transaction block
        const updateReq = new sql.Request(transaction);
        updateReq.input('customerId', sql.Int, customerId);
        updateReq.input('newXp', sql.Int, targetXp);
        updateReq.input('newRank', sql.NVarChar, newRank);

        await updateReq.query(`
            UPDATE Customers 
            SET XP = @newXp, RankName = @newRank
            WHERE CustomerID = @customerId
        `);

        // Safely extract the updated row directly instead of relying on OUTPUT constraints
        const fetchReq = new sql.Request(transaction);
        fetchReq.input('customerId', sql.Int, customerId);
        const finalUserReq = await fetchReq.query('SELECT * FROM Customers WHERE CustomerID = @customerId');

        const safeUserMap = finalUserReq.recordset.length > 0 ? finalUserReq.recordset[0] : null;

        await transaction.commit();
        res.status(200).json({
            success: true,
            message: 'Checkout & Power-Up Upgrade successful',
            orderId,
            user: safeUserMap
        });
    } catch (err) {
        await transaction.rollback();
        console.error('Checkout error:', err);
        res.status(500).json({ success: false, message: 'Transaction failed', error: err.message });
    }
});

app.get('/api/orders/:customerId', async (req, res) => {
    const customerId = req.params.customerId;
    try {
        const result = await pool.request()
            .input('customerId', sql.Int, customerId)
            .query(`
                SELECT 
                    o.OrderID, o.OrderDate, o.TotalAmount, o.Status,
                    oi.Quantity, oi.PurchasePrice,
                    f.FigureID, f.Name AS FigureName, f.Series, f.ImageUrl AS FigureImage, f.SFX,
                    a.ApparelID, a.Name AS ApparelName, a.Category, a.ImageUrl AS ApparelImage
                FROM Orders o
                INNER JOIN OrderItems oi ON o.OrderID = oi.OrderID
                LEFT JOIN Figures f ON oi.FigureID = f.FigureID
                LEFT JOIN Apparel a ON oi.ApparelID = a.ApparelID
                WHERE o.CustomerID = @customerId
                ORDER BY o.OrderDate DESC
            `);

        // Group items by order
        const orders = [];
        const orderMap = new Map();

        result.recordset.forEach(row => {
            if (!orderMap.has(row.OrderID)) {
                const newOrder = {
                    OrderID: row.OrderID,
                    OrderDate: row.OrderDate,
                    TotalAmount: row.TotalAmount,
                    Status: row.Status,
                    Items: []
                };
                orderMap.set(row.OrderID, newOrder);
                orders.push(newOrder);
            }

            if (row.FigureID) {
                orderMap.get(row.OrderID).Items.push({
                    ProductID: 'fig_' + row.FigureID,
                    Name: row.FigureName,
                    Series: row.Series,
                    Quantity: row.Quantity,
                    PurchasePrice: row.PurchasePrice,
                    ImageUrl: row.FigureImage,
                    SFX: row.SFX
                });
            } else if (row.ApparelID) {
                orderMap.get(row.OrderID).Items.push({
                    ProductID: 'app_' + row.ApparelID,
                    Name: row.ApparelName,
                    Category: row.Category,
                    Quantity: row.Quantity,
                    PurchasePrice: row.PurchasePrice,
                    ImageUrl: row.ApparelImage
                });
            }
        });

        res.json({ success: true, orders });
    } catch (err) {
        console.error('Failed to fetch orders:', err);
        res.status(500).json({ success: false, message: 'Internal Server Error' });
    }
});

// Admin Add Product Endpoint
app.post('/api/admin/products', async (req, res) => {
    try {
        const {
            type, name, price, imageUrl, stockLevel,
            series, sfx, category, description,
            weightKg, widthCm, lengthCm, heightCm // New Logistics Data
        } = req.body;

        if (!type || !name || !price || !imageUrl) {
            return res.status(400).json({ success: false, message: 'Missing required base fields.' });
        }

        const safeWeight = parseFloat(weightKg) || (type === 'figure' ? 1.2 : 0.5);
        const safeWidth = parseFloat(widthCm) || (type === 'figure' ? 15.0 : 30.0);
        const safeLength = parseFloat(lengthCm) || (type === 'figure' ? 15.0 : 30.0);
        const safeHeight = parseFloat(heightCm) || (type === 'figure' ? 25.0 : 5.0);

        let result;
        if (type === 'figure') {
            result = await pool.request()
                .input('name', sql.NVarChar, name)
                .input('series', sql.NVarChar, series || 'Unknown')
                .input('price', sql.Decimal(10, 2), price)
                .input('imageUrl', sql.NVarChar, imageUrl)
                .input('sfx', sql.NVarChar, sfx || '')
                .input('stockLevel', sql.Int, stockLevel || 10)
                .input('weightKg', sql.Decimal(5, 2), safeWeight)
                .input('widthCm', sql.Decimal(5, 2), safeWidth)
                .input('lengthCm', sql.Decimal(5, 2), safeLength)
                .input('heightCm', sql.Decimal(5, 2), safeHeight)
                .query(`
                    INSERT INTO Figures (Name, Series, Price, ImageUrl, SFX, StockLevel, WeightKg, WidthCm, LengthCm, HeightCm)
                    OUTPUT inserted.*
                    VALUES (@name, @series, @price, @imageUrl, @sfx, @stockLevel, @weightKg, @widthCm, @lengthCm, @heightCm)
                `);
        } else if (type === 'apparel') {
            result = await pool.request()
                .input('name', sql.NVarChar, name)
                .input('category', sql.NVarChar, category || 'Miscellaneous')
                .input('price', sql.Decimal(10, 2), price)
                .input('imageUrl', sql.NVarChar, imageUrl)
                .input('description', sql.NVarChar, description || '')
                .input('stockLevel', sql.Int, stockLevel || 10)
                .input('weightKg', sql.Decimal(5, 2), safeWeight)
                .input('widthCm', sql.Decimal(5, 2), safeWidth)
                .input('lengthCm', sql.Decimal(5, 2), safeLength)
                .input('heightCm', sql.Decimal(5, 2), safeHeight)
                .query(`
                    INSERT INTO Apparel (Name, Category, Price, ImageUrl, Description, StockLevel, WeightKg, WidthCm, LengthCm, HeightCm)
                    OUTPUT inserted.*
                    VALUES (@name, @category, @price, @imageUrl, @description, @stockLevel, @weightKg, @widthCm, @lengthCm, @heightCm)
                `);
        } else {
            return res.status(400).json({ success: false, message: 'Invalid product type.' });
        }

        res.status(201).json({ success: true, message: 'Product deployed to Storefront!', product: result.recordset[0] });
    } catch (err) {
        console.error('Admin product insertion failed:', err);
        res.status(500).json({ success: false, message: 'Internal Server Error', error: err.message });
    }
});

// Admin Bulk CSV Import Endpoint
app.post('/api/admin/import', upload.single('csvFile'), async (req, res) => {
    if (!req.file) {
        return res.status(400).json({ success: false, message: 'No file uploaded.' });
    }

    const results = [];
    let processedCount = 0;
    let errorCount = 0;

    fs.createReadStream(req.file.path)
        .pipe(csv())
        .on('data', (data) => results.push(data))
        .on('end', async () => {
            // Processing row by row
            for (const row of results) {
                const type = row.Type ? row.Type.toLowerCase().trim() : null;
                const name = row.Name;
                const price = parseFloat(row.Price);
                const imageUrl = row.ImageUrl;
                const stockLevel = parseInt(row.StockLevel) || 10;

                if (!type || !name || isNaN(price) || !imageUrl) {
                    errorCount++;
                    continue; // Skip invalid rows
                }

                // Parse Logistic Dimensions via CSV Headers or Default Safely
                const safeWeight = parseFloat(row.WeightKg) || (type === 'figure' ? 1.2 : 0.5);
                const safeWidth = parseFloat(row.WidthCm) || (type === 'figure' ? 15.0 : 30.0);
                const safeLength = parseFloat(row.LengthCm) || (type === 'figure' ? 15.0 : 30.0);
                const safeHeight = parseFloat(row.HeightCm) || (type === 'figure' ? 25.0 : 5.0);

                try {
                    if (type === 'figure') {
                        await pool.request()
                            .input('name', sql.NVarChar, name)
                            .input('series', sql.NVarChar, row.Series || 'Unknown')
                            .input('price', sql.Decimal(10, 2), price)
                            .input('imageUrl', sql.NVarChar, imageUrl)
                            .input('sfx', sql.NVarChar, row.SFX || '')
                            .input('stockLevel', sql.Int, stockLevel)
                            .input('weightKg', sql.Decimal(5, 2), safeWeight)
                            .input('widthCm', sql.Decimal(5, 2), safeWidth)
                            .input('lengthCm', sql.Decimal(5, 2), safeLength)
                            .input('heightCm', sql.Decimal(5, 2), safeHeight)
                            .query(`
                                INSERT INTO Figures (Name, Series, Price, ImageUrl, SFX, StockLevel, WeightKg, WidthCm, LengthCm, HeightCm)
                                VALUES (@name, @series, @price, @imageUrl, @sfx, @stockLevel, @weightKg, @widthCm, @lengthCm, @heightCm)
                            `);
                        processedCount++;
                    } else if (type === 'apparel') {
                        await pool.request()
                            .input('name', sql.NVarChar, name)
                            .input('category', sql.NVarChar, row.Category || 'Miscellaneous')
                            .input('price', sql.Decimal(10, 2), price)
                            .input('imageUrl', sql.NVarChar, imageUrl)
                            .input('description', sql.NVarChar, row.Description || '')
                            .input('stockLevel', sql.Int, stockLevel)
                            .input('weightKg', sql.Decimal(5, 2), safeWeight)
                            .input('widthCm', sql.Decimal(5, 2), safeWidth)
                            .input('lengthCm', sql.Decimal(5, 2), safeLength)
                            .input('heightCm', sql.Decimal(5, 2), safeHeight)
                            .query(`
                                INSERT INTO Apparel (Name, Category, Price, ImageUrl, Description, StockLevel, WeightKg, WidthCm, LengthCm, HeightCm)
                                VALUES (@name, @category, @price, @imageUrl, @description, @stockLevel, @weightKg, @widthCm, @lengthCm, @heightCm)
                            `);
                        processedCount++;
                    } else {
                        errorCount++;
                    }
                } catch (dbErr) {
                    console.error("Row import error:", dbErr.message);
                    errorCount++;
                }
            }

            // Cleanup temp file
            fs.unlink(req.file.path, (err) => {
                if (err) console.error("Failed to delete temp CSV", err);
            });

            res.json({
                success: true,
                message: `Bulk import completed! Success: ${processedCount}. Failed/Skipped: ${errorCount}`
            });
        })
        .on('error', (err) => {
            console.error("CSV Parsing Error:", err);
            res.status(500).json({ success: false, message: 'Failed to read CSV stream' });
        });
});

// Dynamic Shipping Calculation Endpoint (Mock Royal Mail / DPD)
app.post('/api/shipping/calculate', (req, res) => {
    try {
        const { cart, user } = req.body;

        if (!cart || cart.length === 0) {
            return res.json({ success: true, shippingCost: 0, provider: 'None Required', estimatedDays: 'N/A' });
        }

        // 1. Calculate Total Parcel Weight Accurately utilizing Database Dimensional Properties
        let totalWeightKg = 0;
        cart.forEach(item => {
            // Retrieve actual weight from the App state payload via product model if available
            const realWeight = parseFloat(item.product.WeightKg);

            // Fallback just in case property fails to bridge
            if (!isNaN(realWeight)) {
                totalWeightKg += (realWeight * item.quantity);
            } else {
                const isFigure = item.product.id.startsWith('fig_');
                const isApparel = item.product.id.startsWith('app_');
                const fallbackWeight = isFigure ? 1.2 : (isApparel ? 0.5 : 1.0);
                totalWeightKg += (fallbackWeight * item.quantity);
            }
        });

        // 2. Identify Geo-Location
        const country = user?.Country ? user.Country.toUpperCase().trim() : 'UNKNOWN';

        let shippingCost = 0;
        let provider = 'Standard Courier';
        let estimatedDays = '3-5 Business Days';

        // 3. Apply Pricing Matrix
        if (country === 'UK' || country === 'UNITED KINGDOM' || country === 'GB' || country === 'GREAT BRITAIN') {
            if (totalWeightKg <= 2.0) {
                provider = 'Royal Mail 48 Tracked';
                shippingCost = 3.99;
                estimatedDays = '2 Business Days';
            } else if (totalWeightKg <= 5.0) {
                provider = 'Royal Mail 24 Tracked';
                shippingCost = 5.99;
                estimatedDays = '1 Business Day';
            } else {
                provider = 'DPD Next Day (Heavy)';
                shippingCost = 8.99;
                estimatedDays = '1 Business Day';
            }
        } else if (country !== 'UNKNOWN') {
            // International Pricing
            provider = 'DPD International';
            shippingCost = 15.00 + (Math.ceil(totalWeightKg) * 2); // £15 base + £2 per kg
            estimatedDays = '7-14 Business Days';
        } else {
            // Fallback for missing data
            provider = 'AURA TAX (GUEST RATE)';
            shippingCost = 15.00;
        }

        res.json({
            success: true,
            shippingCost,
            provider,
            estimatedDays,
            totalWeightKg: totalWeightKg.toFixed(2)
        });

    } catch (err) {
        console.error('Shipping calculation failed:', err);
        res.status(500).json({ success: false, message: 'Internal Server Error calculating shipping.' });
    }
});

app.listen(port, () => {
    console.log(`PingsAnime API Server is running on port ${port}`);
});
