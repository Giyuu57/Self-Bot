const { PermissionsBitField } = require('discord.js');

async function handleModerationCommand(interaction) {
    const { commandName, options } = interaction;

    try {
        if (commandName === 'nuke') {
            await interaction.deferReply({ ephemeral: true });

            if (!interaction.member.permissions.has(PermissionsBitField.Flags.Administrator)) {
                return await interaction.editReply('❌ Only administrators can nuke channels.');
            }

            const targetChannel = options.getChannel('channel');
            
            if (!targetChannel || !targetChannel.isTextBased()) {
                return await interaction.editReply('❌ Please select a valid text channel.');
            }

            // Save channel properties
            const channelProps = {
                type: targetChannel.type,
                name: targetChannel.name,
                topic: targetChannel.topic,
                nsfw: targetChannel.nsfw,
                parent: targetChannel.parent,
                position: targetChannel.position,
                rateLimitPerUser: targetChannel.rateLimitPerUser,
                permissionOverwrites: targetChannel.permissionOverwrites.cache.map(po => ({
                    id: po.id,
                    allow: po.allow.bitfield,
                    deny: po.deny.bitfield,
                    type: po.type
                }))
            };

            try {
                // Create new channel with same properties
                const newChannel = await targetChannel.guild.channels.create({
                    name: channelProps.name,
                    type: channelProps.type,
                    topic: channelProps.topic,
                    nsfw: channelProps.nsfw,
                    parent: channelProps.parent,
                    rateLimitPerUser: channelProps.rateLimitPerUser,
                    permissionOverwrites: channelProps.permissionOverwrites
                });

                // Set position
                await newChannel.setPosition(channelProps.position);

                // Delete old channel
                await targetChannel.delete();

                // Send confirmation message
                await newChannel.send(
                    '💥 Channel nuked! All messages and pings have been deleted.'
                );
                await interaction.editReply('✅ Channel nuked successfully.');
            } catch (err) {
                console.error('❌ Nuke error:', err);
                await interaction.editReply('❌ Failed to nuke the channel.');
            }
            return;
        }
    } catch (error) {
        console.error('❌ Moderation command error:', error);
        throw error;
    }
}

module.exports = { handleModerationCommand };