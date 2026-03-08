const sql = require('mssql');
require('dotenv').config();

const dbConfig = {
    server: process.env.DB_SERVER || 'DESKTOP-N87R63J\\SQLEXPRESS',
    database: process.env.DB_DATABASE || 'PingsAnime',
    user: process.env.DB_USER || 'Appuser',
    password: process.env.DB_PASSWORD || 'Art3c0-Syst3m',
    options: {
        encrypt: false,
        trustServerCertificate: true
    }
};

async function checkOrders() {
    try {
        await sql.connect(dbConfig);
        const orderRes = await sql.query('SELECT TOP 5 * FROM Orders ORDER BY OrderID DESC');
        console.dir(orderRes.recordset);

        const itemsRes = await sql.query('SELECT TOP 5 * FROM OrderItems ORDER BY OrderItemID DESC');
        console.dir(itemsRes.recordset);
    } catch (e) {
        console.error(e);
    } finally {
        process.exit(0);
    }
}
checkOrders();
