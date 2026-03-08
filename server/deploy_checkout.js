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
        console.log("Connected to DB.");

        await sql.query(`
            -- 1. Drop the foreign key constraint on FigureID
            ALTER TABLE OrderItems DROP CONSTRAINT FK_OrderItems_Figures;
            
            -- 2. Alter the FigureID column to be NULLABLE
            ALTER TABLE OrderItems ALTER COLUMN FigureID INT NULL;
            
            -- 3. Add ApparelID column as NULLABLE
            ALTER TABLE OrderItems ADD ApparelID INT NULL;
            
            -- 4. Add the foreign key constraint back for FigureID
            ALTER TABLE OrderItems ADD CONSTRAINT FK_OrderItems_Figures FOREIGN KEY (FigureID) REFERENCES Figures(FigureID);
            
            -- 5. Add foreign key constraint for ApparelID
            ALTER TABLE OrderItems ADD CONSTRAINT FK_OrderItems_Apparel FOREIGN KEY (ApparelID) REFERENCES Apparel(ApparelID);
            
            -- 6. Add a check constraint to ensure one or the other is populated
            ALTER TABLE OrderItems ADD CONSTRAINT CHK_OrderItems_Product CHECK (
                (FigureID IS NOT NULL AND ApparelID IS NULL) OR 
                (FigureID IS NULL AND ApparelID IS NOT NULL)
            );
        `);

        console.log("Successfully altered OrderItems to support Apparel.");
    } catch (err) {
        console.error("Migration failed:", err);
    } finally {
        process.exit();
    }
}

executeDeployment();
