const sql = require('mssql');
const dbConfig = {
    server: 'DESKTOP-N87R63J\\SQLEXPRESS',
    database: 'PingsAnime',
    user: 'Appuser',
    password: 'Art3c0-Syst3m',
    options: { encrypt: false, trustServerCertificate: true }
};
async function test() {
    try {
        await sql.connect(dbConfig);
        const res = await sql.query('SELECT * FROM Apparel');
        console.log(res.recordset);
        process.exit(0);
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
}
test();
