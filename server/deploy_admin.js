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

async function executeAdminDeployment() {
    try {
        await sql.connect(dbConfig);
        console.log("Connected to DB.");

        try {
            await sql.query(`ALTER TABLE Customers ADD IsAdmin BIT NOT NULL DEFAULT 0;`);
            console.log("Added IsAdmin column.");
        } catch (e) {
            console.log("IsAdmin column might already exist.");
        }

        try {
            await sql.query(`UPDATE Customers SET IsAdmin = 1 WHERE CustomerID = 1;`);
            console.log("CustomerID 1 is now an Admin.");
        } catch (e) {
            console.log("Failed to update user 1 to Admin");
        }

        console.log("Deployment complete.");
    } catch (err) {
        console.error("Migration failed:", err);
    } finally {
        process.exit();
    }
}

executeAdminDeployment();
