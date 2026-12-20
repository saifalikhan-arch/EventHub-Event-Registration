
const sql = require('mssql/msnodesqlv8');
require('dotenv').config();

const config = {
    connectionString:
        `Driver={ODBC Driver 17 for SQL Server};` +
        `Server=${process.env.DB_SERVER};` +
        `Database=${process.env.DB_DATABASE};` +
        `Trusted_Connection=Yes;` +
        `TrustServerCertificate=Yes;`
};

async function connectDB() {
    try {
        const pool = await sql.connect(config);
        console.log('Microsoft SQL Server Connected Successfully!');
        return pool;
    } catch (error) {
        console.log('Database Connection Error:', error.message);
        throw error;
    }
}

module.exports = { sql, connectDB };
