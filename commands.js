const { REST, Routes, SlashCommandBuilder } = require('discord.js');

function getCommands() {
    return [
        // Music commands
        new SlashCommandBuilder()
            .setName('play')
            .setDescription('Plays a song from YouTube')
            .addStringOption(option => 
                option.setName('query')
                    .setDescription('The YouTube URL')
                    .setRequired(true)
            ),
        
        new SlashCommandBuilder()
            .setName('skip')
            .setDescription('Skips the current song'),
        
        new SlashCommandBuilder()
            .setName('stop')
            .setDescription('Stops the music and clears the queue'),
        
        new SlashCommandBuilder()
            .setName('pause')
            .setDescription('Pauses the current song'),
        
        new SlashCommandBuilder()
            .setName('resume')
            .setDescription('Resumes the paused song'),
        
        new SlashCommandBuilder()
            .setName('queue')
            .setDescription('Displays the current song queue'),

        // Role management commands
        new SlashCommandBuilder()
            .setName('giverole')
            .setDescription('Gives a role to a user')
            .addUserOption(option => 
                option.setName('user')
                    .setDescription('User to give role')
                    .setRequired(true)
            )
            .addRoleOption(option => 
                option.setName('role')
                    .setDescription('Role to give')
                    .setRequired(true)
            ),
        
        new SlashCommandBuilder()
            .setName('removerole')
            .setDescription('Removes a role from a user')
            .addUserOption(option => 
                option.setName('user')
                    .setDescription('User to remove role from')
                    .setRequired(true)
            )
            .addRoleOption(option => 
                option.setName('role')
                    .setDescription('Role to remove')
                    .setRequired(true)
            ),

        // Utility commands
        new SlashCommandBuilder()
            .setName('say')
            .setDescription('Send a message as the bot')
            .addStringOption(option => 
                option.setName('message')
                    .setDescription('The message to send')
                    .setRequired(true)
            )
            .addChannelOption(option => 
                option.setName('channel')
                    .setDescription('Channel to send the message in (optional)')
            )
            .addStringOption(option => 
                option.setName('mention')
                    .setDescription('Mention @everyone, @here, or a role ID (optional)')
            )
            .addStringOption(option => 
                option.setName('reply_to')
                    .setDescription('Message ID to reply to (optional)')
            ),

        // Auto role commands
        new SlashCommandBuilder()
            .setName('setautorole')
            .setDescription('Set auto role for new members')
            .addRoleOption(option => 
                option.setName('role')
                    .setDescription('Role to auto assign')
                    .setRequired(true)
            ),
        
        new SlashCommandBuilder()
            .setName('toggleautorole')
            .setDescription('Enable or disable auto role')
            .addBooleanOption(option => 
                option.setName('enabled')
                    .setDescription('True to enable, false to disable')
                    .setRequired(true)
            ),
        
        new SlashCommandBuilder()
            .setName('togglewelcomedm')
            .setDescription('Enable or disable welcome DM')
            .addBooleanOption(option => 
                option.setName('enabled')
                    .setDescription('True to enable, false to disable')
                    .setRequired(true)
            ),

        // Info commands
        new SlashCommandBuilder()
            .setName('userinfo')
            .setDescription('Show user and server details')
            .addUserOption(option => 
                option.setName('user')
                    .setDescription('User to show info for')
            ),
        
        new SlashCommandBuilder()
            .setName('avatar')
            .setDescription('Display user\'s avatar')
            .addUserOption(option => 
                option.setName('user')
                    .setDescription('User to show avatar for')
            )
            .addIntegerOption(option => 
                option.setName('size')
                    .setDescription('Avatar size')
                    .addChoices(
                        { name: '64x64', value: 64 },
                        { name: '128x128', value: 128 },
                        { name: '256x256', value: 256 },
                        { name: '512x512', value: 512 },
                        { name: '1024x1024', value: 1024 },
                        { name: '2048x2048', value: 2048 }
                    )
            ),

        // Media commands
        new SlashCommandBuilder()
            .setName('sendvoice')
            .setDescription('Send a voice file as the bot')
            .addAttachmentOption(option => 
                option.setName('file')
                    .setDescription('Audio file to send')
                    .setRequired(true)
            )
            .addChannelOption(option => 
                option.setName('channel')
                    .setDescription('Channel to send the voice file (optional)')
            ),
        
        new SlashCommandBuilder()
            .setName('steal')
            .setDescription('Steal an emoji or sticker')
            .addStringOption(option => 
                option.setName('item')
                    .setDescription('Emoji or sticker to steal')
                    .setRequired(true)
            )
            .addStringOption(option => 
                option.setName('name')
                    .setDescription('Name for the new emoji/sticker')
            ),

        // AFK commands
        new SlashCommandBuilder()
            .setName('afk')
            .setDescription('Set your AFK status')
            .addStringOption(option => 
                option.setName('reason')
                    .setDescription('Reason for being AFK')
            )
            .addBooleanOption(option => 
                option.setName('permanent')
                    .setDescription('Set permanent AFK (Admin only)')
            )
            .addRoleOption(option => 
                option.setName('ignore_role')
                    .setDescription('Role to ignore AFK messages (Admin only)')
            )
            .addUserOption(option => 
                option.setName('ignore_user')
                    .setDescription('User to ignore AFK messages (Admin only)')
            ),
        
        new SlashCommandBuilder()
            .setName('unafk')
            .setDescription('Remove your AFK status'),
        
        new SlashCommandBuilder()
            .setName('afkignore')
            .setDescription('Manage AFK ignore list for roles and users')
            .addSubcommand(subcommand =>
                subcommand
                    .setName('add-role')
                    .setDescription('Add a role to AFK ignore list')
                    .addRoleOption(option => 
                        option.setName('role')
                            .setDescription('Role to add')
                            .setRequired(true)
                    )
            )
            .addSubcommand(subcommand =>
                subcommand
                    .setName('remove-role')
                    .setDescription('Remove a role from AFK ignore list')
                    .addRoleOption(option => 
                        option.setName('role')
                            .setDescription('Role to remove')
                            .setRequired(true)
                    )
            )
            .addSubcommand(subcommand =>
                subcommand
                    .setName('add-user')
                    .setDescription('Add a user to AFK ignore list')
                    .addUserOption(option => 
                        option.setName('user')
                            .setDescription('User to add')
                            .setRequired(true)
                    )
            )
            .addSubcommand(subcommand =>
                subcommand
                    .setName('remove-user')
                    .setDescription('Remove a user from AFK ignore list')
                    .addUserOption(option => 
                        option.setName('user')
                            .setDescription('User to remove')
                            .setRequired(true)
                    )
            )
            .addSubcommand(subcommand =>
                subcommand
                    .setName('list')
                    .setDescription('List all AFK ignore roles and users')
            ),

        // Moderation commands
        new SlashCommandBuilder()
            .setName('nuke')
            .setDescription('Deletes and recreates a specific channel (nuke)')
            .addChannelOption(option => 
                option.setName('channel')
                    .setDescription('Channel to nuke')
                    .setRequired(true)
            ),
    ].map(command => command.toJSON());
}

async function registerCommands(clientId, token) {
    const commands = getCommands();
    const rest = new REST({ version: '10' }).setToken(token);
    
    try {
        console.log('📝 Registering slash commands...');
        await rest.put(
            Routes.applicationCommands(clientId),
            { body: commands }
        );
        console.log('✅ Slash commands registered successfully.');
    } catch (error) {
        console.error('❌ Error registering commands:', error);
        throw error;
    }
}

module.exports = { registerCommands, getCommands };