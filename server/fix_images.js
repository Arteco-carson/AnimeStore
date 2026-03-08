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

        // Fix Figures
        await sql.query(`
            UPDATE Figures 
            SET ImageUrl = 'https://images.unsplash.com/photo-1606660265514-358ebbadc80d?w=500&q=80'
            WHERE Name LIKE '%Goku%' OR ImageUrl LIKE '%example.com%';
            
            UPDATE Figures
            SET ImageUrl = 'https://images.unsplash.com/photo-1596727147705-611529ea2884?w=500&q=80'
            WHERE Name LIKE '%Naruto%';
            
            UPDATE Figures
            SET ImageUrl = 'https://images.unsplash.com/photo-1535295972055-1c762f4483e5?w=500&q=80'
            WHERE Name LIKE '%Luffy%' OR Name LIKE '%Zoro%';
            
            UPDATE Figures
            SET ImageUrl = 'https://images.unsplash.com/photo-1621478374422-35206faeddfb?w=500&q=80'
            WHERE ImageUrl LIKE '%placeholder.com%' OR ImageUrl LIKE '%placekitten%';
        `);

        // Fix Apparel
        await sql.query(`
            UPDATE Apparel 
            SET ImageUrl = 'https://images.unsplash.com/photo-1576566588028-4147f3842f27?w=500&q=80'
            WHERE Category = 'T-Shirt' OR Name LIKE '%T-Shirt%';
            
            UPDATE Apparel 
            SET ImageUrl = 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=500&q=80'
            WHERE Category = 'Hoodie' OR Name LIKE '%Hoodie%';
            
            UPDATE Apparel 
            SET ImageUrl = 'https://images.unsplash.com/photo-1551028719-00167b16eac5?w=500&q=80'
            WHERE Category = 'Jacket' OR Name LIKE '%Cloak%';
            
            UPDATE Apparel
            SET ImageUrl = 'https://images.unsplash.com/photo-1618354691373-d851c5c3a990?w=500&q=80'
            WHERE ImageUrl LIKE '%placeholder.com%' OR ImageUrl LIKE '%dummyimage.com%';
        `);

        console.log("Successfully patched broken ImageUrls in Figures and Apparel tables!");

    } catch (err) {
        console.error("Query failed:", err);
    } finally {
        process.exit();
    }
}

executeQuery();
