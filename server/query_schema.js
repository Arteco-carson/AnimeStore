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

async function executeQuery() {
    try {
        await sql.connect(dbConfig);
        const figures = await sql.query(`SELECT FigureID, Name, ImageUrl FROM Figures`);
        console.log("--- FIGURES ---");
        figures.recordset.forEach(f => console.log(`[${f.FigureID}] ${f.Name}: ${f.ImageUrl}`));

        const apparel = await sql.query(`SELECT ApparelID, Name, ImageUrl FROM Apparel`);
        console.log("\n--- APPAREL ---");
        apparel.recordset.forEach(a => console.log(`[${a.ApparelID}] ${a.Name}: ${a.ImageUrl}`));

    } catch (err) {
        console.error("Query failed:", err);
    } finally {
        process.exit();
    }
}

executeQuery();
