const { ActivityType } = require('discord.js');
const { registerCommands } = require('../commands');
const { handleInteraction } = require('./interactionHandler');
const { handleGuildMemberAdd, handleGuildMemberRemove } = require('./memberEvents');
const { handleMessageCreate } = require('./messageEvents');

function setupEventHandlers(client, pgClient) {
    // Ready event
    client.once('ready', async () => {
        console.log(`✅ Logged in as ${client.user.tag}`);
        
        // Set bot presence
        client.user.setPresence({
            activities: [{
                name: 'Music😼',
                type: ActivityType.Streaming,
                url: 'https://twitch.tv/smoothlikemeow'
            }],
            status: 'online'
        });

        // Register commands
        const clientId = process.env.CLIENT_ID;
        const token = process.env.TOKEN;
        await registerCommands(clientId, token);

        // Initialize invite cache
        global.inviteCache = {};
        for (const guild of client.guilds.cache.values()) {
            try {
                const invites = await guild.invites.fetch();
                invites.forEach(inv => {
                    global.inviteCache[inv.code] = inv.uses;
                });
            } catch (err) {
                console.log(`Could not fetch invites for guild ${guild.id}`);
            }
        }

        console.log('✅ Bot is ready and all systems initialized!');
    });

    // Interaction (slash commands) event
    client.on('interactionCreate', async (interaction) => {
        await handleInteraction(interaction, client, pgClient);
    });

    // Guild member add event
    client.on('guildMemberAdd', async (member) => {
        await handleGuildMemberAdd(member, pgClient);
    });

    // Guild member remove event
    client.on('guildMemberRemove', async (member) => {
        await handleGuildMemberRemove(member);
    });

    // Message create event
    client.on('messageCreate', async (message) => {
        await handleMessageCreate(message, client, pgClient);
    });
}

module.exports = { setupEventHandlers };