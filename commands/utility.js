async function handleUtilityCommand(interaction, pgClient) {
    const { commandName, options, guild, member } = interaction;

    try {
        // Say command
        if (commandName === 'say') {
            await interaction.deferReply({ flags: 1 << 6 });

            if (!member.permissions.has('Administrator')) {
                return await interaction.editReply('❌ Only admins can use this command.');
            }

            const message = options.getString('message');
            const channel = options.getChannel('channel') || interaction.channel;
            const mention = options.getString('mention');
            const replyTo = options.getString('reply_to');

            if (!channel.isTextBased()) {
                return await interaction.editReply(
                    '❌ The selected channel is not a text channel.'
                );
            }

            let content = message;
            if (mention === '@everyone' || mention === '@here') {
                content = `${mention}\n\n${message}`;
            } else if (mention && /^\d+$/.test(mention)) {
                content = `<@&${mention}>\n\n${message}`;
            }

            try {
                if (replyTo) {
                    const msg = await channel.messages.fetch(replyTo).catch(() => null);
                    if (msg) {
                        await msg.reply({ content });
                    } else {
                        await channel.send({ content });
                    }
                } else {
                    await channel.send({ content });
                }
                await interaction.editReply(`✅ Message sent in ${channel}`);
            } catch (error) {
                console.error('❌ Failed to send message:', error);
                await interaction.editReply('❌ Failed to send message.');
            }
            return;
        }

        // Toggle welcome DM command
        if (commandName === 'togglewelcomedm') {
            try {
                await interaction.deferReply({ flags: 1 << 6 });
                
                if (!member.permissions.has('Administrator')) {
                    return await interaction.editReply('❌ Only admins can use this command.');
                }
                
                const enabled = options.getBoolean('enabled');
                
                await pgClient.query(
                    'INSERT INTO welcome_dm (guild_id, enabled) VALUES ($1, $2) ' +
                    'ON CONFLICT (guild_id) DO UPDATE SET enabled = EXCLUDED.enabled',
                    [guild.id, enabled]
                );
                
                await interaction.editReply(
                    `✅ Welcome DM is now ${enabled ? 'enabled' : 'disabled'} for this server.`
                );
            } catch (err) {
                console.error('❌ Database error in togglewelcomedm:', err);
                
                if (interaction.deferred || interaction.replied) {
                    try {
                        await interaction.editReply(
                            '❌ Database connection error. Please check your PostgreSQL connection.'
                        );
                    } catch {}
                }
            }
            return;
        }

        // Send voice file command
        if (commandName === 'sendvoice') {
            await interaction.deferReply({ flags: 1 << 6 });

            if (!member.permissions.has('Administrator')) {
                return await interaction.editReply('❌ Only admins can use this command.');
            }

            const file = options.getAttachment('file');
            const channel = options.getChannel('channel') || interaction.channel;

            if (!channel.isTextBased()) {
                return await interaction.editReply(
                    '❌ The selected channel is not a text channel.'
                );
            }

            try {
                await channel.send({ files: [file.url] });
                await interaction.editReply(`✅ Voice file sent in ${channel}`);
            } catch (error) {
                console.error('❌ Failed to send voice file:', error);
                await interaction.editReply('❌ Failed to send voice file.');
            }
            return;
        }

        // Steal emoji/sticker command
        if (commandName === 'steal') {
            await interaction.deferReply({ flags: 1 << 6 });

            if (!member.permissions.has('ManageEmojisAndStickers')) {
                return await interaction.editReply(
                    '❌ You need Manage Emojis and Stickers permission.'
                );
            }

            const item = options.getString('item');
            const name = options.getString('name') || 'stolen';

            // Try to match emoji
            const emojiMatch = item.match(/<a?:\w+:(\d+)>/);
            if (emojiMatch) {
                const emojiId = emojiMatch[1];
                const ext = item.startsWith('<a:') ? 'gif' : 'png';
                const url = `https://cdn.discordapp.com/emojis/${emojiId}.${ext}`;
                
                try {
                    const added = await guild.emojis.create({ attachment: url, name });
                    return await interaction.editReply(`✅ Emoji added: ${added.toString()}`);
                } catch (err) {
                    return await interaction.editReply('❌ Failed to add emoji.');
                }
            }

            // Try to match sticker
            const stickerMatch = item.match(/sticker:(\d+)/i);
            if (stickerMatch) {
                const stickerId = stickerMatch[1];
                try {
                    const sticker = await interaction.client.fetchSticker(stickerId);
                    const added = await guild.stickers.create(
                        sticker.url,
                        name,
                        sticker.format_type === 1 ? 'png' : 'apng'
                    );
                    return await interaction.editReply(`✅ Sticker added: ${added.name}`);
                } catch (err) {
                    return await interaction.editReply('❌ Failed to add sticker.');
                }
            }

            return await interaction.editReply('❌ Please provide a valid emoji or sticker.');
        }
    } catch (error) {
        console.error('❌ Utility command error:', error);
        throw error;
    }
}

module.exports = { handleUtilityCommand };