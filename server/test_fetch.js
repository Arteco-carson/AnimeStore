const sql = require('mssql');
require('dotenv').config();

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

async function testFetch() {
    try {
        await sql.connect(dbConfig);
        console.log("Connected to", dbConfig.server);

        const result = await sql.query(`
            SELECT 
                o.OrderID, o.OrderDate, o.TotalAmount, o.Status,
                oi.Quantity, oi.PurchasePrice,
                f.FigureID, f.Name AS FigureName, f.Series, f.ImageUrl AS FigureImage, f.SFX,
                a.ApparelID, a.Name AS ApparelName, a.Category, a.ImageUrl AS ApparelImage
            FROM Orders o
            INNER JOIN OrderItems oi ON o.OrderID = oi.OrderID
            LEFT JOIN Figures f ON oi.FigureID = f.FigureID
            LEFT JOIN Apparel a ON oi.ApparelID = a.ApparelID
            WHERE o.CustomerID = 1
        `);
        console.log("Query Successful! Rows:", result.recordset.length);
    } catch (err) {
        console.error("Query failed:", err);
    } finally {
        process.exit();
    }
}

testFetch();
