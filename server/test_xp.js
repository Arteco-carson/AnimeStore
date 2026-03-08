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

async function checkCrash() {
    try {
        await sql.connect(dbConfig);
        console.log("Connected to DB.");

        console.log(`Checking rows for Customer testuser3`);
        const updateReq = new sql.Request();

        const testUser = await updateReq.query(`
            SELECT CustomerID, Alias, XP, RankName FROM Customers WHERE Alias = 'testuser3'
        `);

        console.log("TARGET ROW: ", testUser.recordset);

    } catch (err) {
        console.error("Test Crash Log:", err);
    } finally {
        process.exit();
    }
}

checkCrash();
