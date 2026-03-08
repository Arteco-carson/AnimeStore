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

async function checkXP() {
    try {
        await sql.connect(dbConfig);
        const result = await sql.query("SELECT CustomerID, Alias, XP, RankName FROM Customers WHERE Alias = 'testuser3'");
        console.log("TESTUSER3 DB STATE:", result.recordset);
    } catch (err) {
        console.error("DB Error:", err);
    } finally {
        process.exit();
    }
}

checkXP();
