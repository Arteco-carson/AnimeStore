require('dotenv').config();
const sql = require('mssql');

const dbConfig = {
    server: process.env.DB_SERVER || 'DESKTOP-N87R63J/SQLEXPRESS',
    database: process.env.DB_DATABASE || 'PingsAnime',
    user: process.env.DB_USER || 'Appuser',
    password: process.env.DB_PASSWORD || 'Art3c0-Syst3m',
    options: { encrypt: false, trustServerCertificate: true }
};

async function checkUsers() {
    try {
        let pool = await sql.connect(dbConfig);
        console.log('Connected.');
        const result = await pool.request().query("SELECT TOP 5 CustomerID, Alias, Email, PasscodeHash FROM Customers ORDER BY CustomerID DESC");
        console.log('Recent Users:');
        console.log(result.recordset);
        process.exit(0);
    } catch (err) {
        console.error('Error:', err);
        process.exit(1);
    }
}

checkUsers();
