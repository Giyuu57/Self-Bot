const musicCommands = require('../commands/music');
const roleCommands = require('../commands/roles');
const utilityCommands = require('../commands/utility');
const afkCommands = require('../commands/afk');
const infoCommands = require('../commands/info');
const moderationCommands = require('../commands/moderation');

async function handleInteraction(interaction, client, pgClient) {
    if (!interaction.isChatInputCommand()) return;

    const { commandName } = interaction;

    try {
        // Music commands
        if (['play', 'skip', 'stop', 'pause', 'resume', 'queue'].includes(commandName)) {
            await musicCommands.handleMusicCommand(interaction);
            return;
        }

        // Role commands
        if (['giverole', 'removerole', 'setautorole', 'toggleautorole'].includes(commandName)) {
            await roleCommands.handleRoleCommand(interaction, pgClient);
            return;
        }

        // Utility commands
        if (['say', 'sendvoice', 'steal', 'togglewelcomedm'].includes(commandName)) {
            await utilityCommands.handleUtilityCommand(interaction, pgClient);
            return;
        }

        // AFK commands
        if (['afk', 'unafk', 'afkignore'].includes(commandName)) {
            await afkCommands.handleAfkCommand(interaction, client, pgClient);
            return;
        }

        // Info commands
        if (['userinfo', 'avatar'].includes(commandName)) {
            await infoCommands.handleInfoCommand(interaction, client, pgClient);
            return;
        }

        // Moderation commands
        if (commandName === 'nuke') {
            await moderationCommands.handleModerationCommand(interaction);
            return;
        }

    } catch (err) {
        console.error('❌ Interaction error:', err);
        
        const errorMessage = '❌ Something went wrong.';
        
        if (interaction.deferred || interaction.replied) {
            await interaction.editReply(errorMessage).catch(console.error);
        } else {
            await interaction.reply({ 
                content: errorMessage, 
                flags: 1 << 6 
            }).catch(console.error);
        }
    }
}

module.exports = { handleInteraction };