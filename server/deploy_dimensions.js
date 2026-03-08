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

async function executeDeployment() {
    try {
        await sql.connect(dbConfig);
        console.log("Connected to DB. Altering tables with dimension tracking...");

        // Add to Figures
        await sql.query(`
            IF NOT EXISTS(SELECT 1 FROM sys.columns WHERE Name = 'WeightKg' AND Object_ID = Object_ID('Figures'))
            BEGIN
                ALTER TABLE Figures ADD WeightKg DECIMAL(5, 2) NOT NULL DEFAULT 1.20;
                ALTER TABLE Figures ADD WidthCm DECIMAL(5, 2) NOT NULL DEFAULT 15.00;
                ALTER TABLE Figures ADD LengthCm DECIMAL(5, 2) NOT NULL DEFAULT 15.00;
                ALTER TABLE Figures ADD HeightCm DECIMAL(5, 2) NOT NULL DEFAULT 25.00;
                PRINT 'Added dimensions to Figures table.';
            END
            ELSE
            BEGIN
                PRINT 'Figures table already has dimension columns.';
            END
        `);

        // Add to Apparel
        await sql.query(`
            IF NOT EXISTS(SELECT 1 FROM sys.columns WHERE Name = 'WeightKg' AND Object_ID = Object_ID('Apparel'))
            BEGIN
                ALTER TABLE Apparel ADD WeightKg DECIMAL(5, 2) NOT NULL DEFAULT 0.50;
                ALTER TABLE Apparel ADD WidthCm DECIMAL(5, 2) NOT NULL DEFAULT 30.00;
                ALTER TABLE Apparel ADD LengthCm DECIMAL(5, 2) NOT NULL DEFAULT 30.00;
                ALTER TABLE Apparel ADD HeightCm DECIMAL(5, 2) NOT NULL DEFAULT 5.00;
                PRINT 'Added dimensions to Apparel table.';
            END
            ELSE
            BEGIN
                PRINT 'Apparel table already has dimension columns.';
            END
        `);

        console.log("Successfully prepared Database Schema for Phase 12 Analytics.");
    } catch (err) {
        console.error("Migration failed:", err);
    } finally {
        process.exit();
    }
}

executeDeployment();
