require('dotenv').config();
const sql = require('mssql');

const dbConfig = {
    server: process.env.DB_SERVER || 'DESKTOP-N87R63J/SQLEXPRESS',
    database: process.env.DB_DATABASE || 'PingsAnime',
    user: process.env.DB_USER || 'Appuser',
    password: process.env.DB_PASSWORD || 'Art3c0-Syst3m',
    options: { encrypt: false, trustServerCertificate: true }
};

async function testSchema() {
    try {
        let pool = await sql.connect(dbConfig);
        console.log('Connected.');
        const result = await pool.request().query("SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME = 'Customers'");
        console.log('Columns in Customers table:');
        console.log(result.recordset.map(r => r.COLUMN_NAME).join(', '));
        process.exit(0);
    } catch (err) {
        console.error('Error:', err);
        process.exit(1);
    }
}

testSchema();
