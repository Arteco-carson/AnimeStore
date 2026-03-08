const fs = require('fs');
const sql = require('mssql');

const dbConfig = {
    server: 'DESKTOP-N87R63J\\SQLEXPRESS',
    database: 'PingsAnime',
    user: 'Appuser',
    password: 'Art3c0-Syst3m',
    options: {
        encrypt: false,
        trustServerCertificate: true
    }
};

async function executeSqlFile(filePath) {
    try {
        console.log(`Connecting to database to execute ${filePath}...`);
        await sql.connect(dbConfig);
        console.log('Connected!');

        const query = fs.readFileSync(filePath, 'utf8');

        // Basic split by GO for batch execution if needed, although simple queries work fine
        await sql.query(query);
        console.log(`Successfully executed ${filePath}`);
    } catch (err) {
        console.error('Failed to execute script:', err);
    } finally {
        await sql.close();
    }
}

executeSqlFile('../add_apparel_table.sql');
