require('dotenv').config();
const mysql = require('mysql2/promise');

async function testConnection() {
    try {
        const connection = await mysql.createConnection({
            host: process.env.DB_HOST,
            port: process.env.DB_PORT || 3306,
            user: process.env.DB_USER,
            password: process.env.DB_PASSWORD,
            database: process.env.DB_NAME
        });

        console.log('✅ Connected to InfinityFree MySQL!');
        
        const [rows] = await connection.execute('SELECT 1');
        console.log('✅ Query test successful!');
        
        await connection.end();
        console.log('✅ Connection closed');
    } catch (error) {
        console.error('❌ Connection failed:', error.message);
    }
}

testConnection();