const { Client, GatewayIntentBits } = require('discord.js');
require('dotenv').config();
const { initDatabase, pgClient } = require('./database');
const { registerCommands } = require('./commands');
const { setupEventHandlers } = require('./events');

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildVoiceStates,
        GatewayIntentBits.GuildMembers,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent,
        GatewayIntentBits.GuildPresences
    ]
});

const token = process.env.TOKEN;
const clientId = process.env.CLIENT_ID;

// Initialize the bot
async function startBot() {
    try {
        // Connect to database
        await initDatabase();
        
        // Setup event handlers
        setupEventHandlers(client, pgClient);
        
        // Login
        await client.login(token);
        
        console.log('✅ Bot started successfully!');
    } catch (error) {
        console.error('❌ Failed to start bot:', error);
        process.exit(1);
    }
}

// Error handling
process.on('unhandledRejection', reason => {
    console.error('💥 Unhandled Rejection:', reason);
});

process.on('uncaughtException', err => {
    console.error('💥 Uncaught Exception:', err);
});

// Start the bot
startBot();

module.exports = { client, clientId };