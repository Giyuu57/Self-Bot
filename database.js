const mysql = require('mysql2/promise');

let dbConnection = null;

// MySQL client wrapper to mimic PostgreSQL interface
const mysqlClient = {
    query: async (sql, params = []) => {
        if (!dbConnection) {
            throw new Error('Database not connected');
        }
        const [rows] = await dbConnection.execute(sql, params);
        return { rows };
    }
};

async function initDatabase() {
    try {
        // Create connection
        dbConnection = await mysql.createConnection({
            host: process.env.DB_HOST,
            port: process.env.DB_PORT || 3306,
            user: process.env.DB_USER,
            password: process.env.DB_PASSWORD,
            database: process.env.DB_NAME
        });

        console.log("✅ Connected to MySQL DB");
        
        // Create all required tables
        await createTables();
        
    } catch (err) {
        console.error("❌ DB Connection Error:", err);
        throw err;
    }
}

async function createTables() {
    // Auto role table
    await dbConnection.execute(`
        CREATE TABLE IF NOT EXISTS autorole (
            guild_id VARCHAR(32) PRIMARY KEY,
            role_id VARCHAR(32),
            enabled BOOLEAN DEFAULT true
        )
    `);

    // Welcome DM table
    await dbConnection.execute(`
        CREATE TABLE IF NOT EXISTS welcome_dm (
            guild_id VARCHAR(32) PRIMARY KEY,
            enabled BOOLEAN DEFAULT true
        )
    `);

    // User invites table
    await dbConnection.execute(`
        CREATE TABLE IF NOT EXISTS user_invites (
            user_id VARCHAR(32) PRIMARY KEY,
            invited_by VARCHAR(32)
        )
    `);

    // User messages table
    await dbConnection.execute(`
        CREATE TABLE IF NOT EXISTS user_messages (
            user_id VARCHAR(32) PRIMARY KEY,
            count INT DEFAULT 0
        )
    `);

    // AFK users table
    await dbConnection.execute(`
        CREATE TABLE IF NOT EXISTS afk_users (
            user_id VARCHAR(32) PRIMARY KEY,
            reason TEXT DEFAULT 'AFK',
            timestamp BIGINT,
            is_permanent BOOLEAN DEFAULT false
        )
    `);

    // AFK ignore roles table
    await dbConnection.execute(`
        CREATE TABLE IF NOT EXISTS afk_ignore_roles (
            guild_id VARCHAR(32),
            role_id VARCHAR(32),
            PRIMARY KEY (guild_id, role_id)
        )
    `);

    // AFK ignore users table
    await dbConnection.execute(`
        CREATE TABLE IF NOT EXISTS afk_ignore_users (
            guild_id VARCHAR(32),
            user_id VARCHAR(32),
            PRIMARY KEY (guild_id, user_id)
        )
    `);

    console.log("✅ Database tables created/verified");
}

module.exports = { pgClient: mysqlClient, initDatabase };