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

async function fixSchema() {
    try {
        await sql.connect(dbConfig);
        console.log("Connected to DB, applying fixes...");

        try { await sql.query("ALTER TABLE OrderItems DROP CONSTRAINT FK_OrderItems_Figures;"); console.log("Dropped FK"); } catch (e) { console.log(e.message) }
        try { await sql.query("ALTER TABLE OrderItems ALTER COLUMN FigureID INT NULL;"); console.log("Altered FigureID to NULL"); } catch (e) { console.log(e.message) }
        try { await sql.query("ALTER TABLE OrderItems ADD ApparelID INT NULL;"); console.log("Added ApparelID"); } catch (e) { console.log(e.message) }
        try { await sql.query("ALTER TABLE OrderItems ADD CONSTRAINT FK_OrderItems_Figures FOREIGN KEY (FigureID) REFERENCES Figures(FigureID);"); console.log("Restored FK Figures"); } catch (e) { console.log(e.message) }
        try { await sql.query("ALTER TABLE OrderItems ADD CONSTRAINT FK_OrderItems_Apparel FOREIGN KEY (ApparelID) REFERENCES Apparel(ApparelID);"); console.log("Added FK Apparel"); } catch (e) { console.log(e.message) }
        try { await sql.query("ALTER TABLE OrderItems ADD CONSTRAINT CHK_OrderItems_Product CHECK ((FigureID IS NOT NULL AND ApparelID IS NULL) OR (FigureID IS NULL AND ApparelID IS NOT NULL));"); console.log("Added CHK constraints"); } catch (e) { console.log(e.message) }

        console.log("Finished schema updates!");
    } catch (e) {
        console.error(e);
    } finally {
        process.exit();
    }
}
fixSchema();
