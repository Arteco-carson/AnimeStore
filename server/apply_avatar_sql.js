require('dotenv').config();
const sql = require('mssql');

const dbConfig = {
    server: process.env.DB_SERVER || 'DESKTOP-N87R63J/SQLEXPRESS',
    database: process.env.DB_DATABASE || 'PingsAnime',
    user: process.env.DB_USER || 'Appuser',
    password: process.env.DB_PASSWORD || 'Art3c0-Syst3m',
    options: { encrypt: false, trustServerCertificate: true }
};

async function addAvatarColumn() {
    try {
        let pool = await sql.connect(dbConfig);
        console.log('Connected to SQL. Adding AvatarData Column...');
        await pool.request().query(`
            IF COL_LENGTH('Customers', 'AvatarData') IS NULL
            BEGIN
                ALTER TABLE Customers ADD AvatarData NVARCHAR(MAX);
            END
        `);
        console.log('Successfully completed.');
        process.exit(0);
    } catch (err) {
        console.error('Error applying schema:', err);
        process.exit(1);
    }
}

addAvatarColumn();
