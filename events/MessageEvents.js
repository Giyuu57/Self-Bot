function formatDuration(ms) {
    let seconds = Math.floor(ms / 1000);
    let minutes = Math.floor(seconds / 60);
    let hours = Math.floor(minutes / 60);
    let days = Math.floor(hours / 24);
    let months = Math.floor(days / 30);
    let years = Math.floor(days / 365);

    seconds %= 60;
    minutes %= 60;
    hours %= 24;
    days %= 30;
    months %= 12;

    const parts = [];
    if (years > 0) parts.push(`${years} year${years !== 1 ? 's' : ''}`);
    if (months > 0) parts.push(`${months} month${months !== 1 ? 's' : ''}`);
    if (days > 0) parts.push(`${days} day${days !== 1 ? 's' : ''}`);
    if (hours > 0) parts.push(`${hours} hour${hours !== 1 ? 's' : ''}`);
    if (minutes > 0) parts.push(`${minutes} minute${minutes !== 1 ? 's' : ''}`);
    if (seconds > 0 || parts.length === 0) {
        parts.push(`${seconds} second${seconds !== 1 ? 's' : ''}`);
    }

    return parts.join(', ');
}

async function handleMessageCreate(message, client, pgClient) {
    if (message.author.bot) return;

    // Count user messages
    try {
        await pgClient.query(
            'INSERT INTO user_messages (user_id, count) VALUES ($1, 1) ' +
            'ON CONFLICT (user_id) DO UPDATE SET count = user_messages.count + 1',
            [message.author.id]
        );
    } catch (err) {
        console.error('❌ Message counting error:', err);
    }

    // Check if user is AFK and remove if not permanent
    try {
        const afkResult = await pgClient.query(
            'SELECT * FROM afk_users WHERE user_id = $1',
            [message.author.id]
        );

        if (afkResult.rows.length > 0) {
            const afkData = afkResult.rows[0];

            if (afkData.is_permanent) {
                console.log(`💤 ${message.author.tag} sent message but AFK is permanent`);
            } else {
                await pgClient.query(
                    'DELETE FROM afk_users WHERE user_id = $1',
                    [message.author.id]
                );

                const afkDuration = Date.now() - afkData.timestamp;
                const durationText = formatDuration(afkDuration);

                await message.reply(
                    `✅ **${message.author.username}** is no longer AFK. ` +
                    `You were away for ${durationText}.`
                );
                console.log(
                    `✅ ${message.author.tag} AFK removed automatically after ${durationText}`
                );
            }
        }
    } catch (err) {
        console.error('❌ AFK removal error:', err);
    }

    // Check for mentions and notify if mentioned user is AFK
    if (message.mentions.users.size > 0) {
        try {
            const member = message.guild.members.cache.get(message.author.id);
            let shouldIgnoreAFK = false;

            if (member) {
                // Check if user has ignore role
                const ignoreRolesResult = await pgClient.query(
                    'SELECT role_id FROM afk_ignore_roles WHERE guild_id = $1',
                    [message.guild.id]
                );
                const ignoreRoleIds = ignoreRolesResult.rows.map(row => row.role_id);

                shouldIgnoreAFK = member.roles.cache.some(role => 
                    ignoreRoleIds.includes(role.id)
                );

                // Check if user is in ignore list
                if (!shouldIgnoreAFK) {
                    const ignoreUsersResult = await pgClient.query(
                        'SELECT user_id FROM afk_ignore_users WHERE guild_id = $1 AND user_id = $2',
                        [message.guild.id, message.author.id]
                    );
                    shouldIgnoreAFK = ignoreUsersResult.rows.length > 0;
                }
            }

            if (!shouldIgnoreAFK) {
                for (const [userId, user] of message.mentions.users) {
                    if (user.bot || userId === client.user.id) continue;

                    const afkResult = await pgClient.query(
                        'SELECT * FROM afk_users WHERE user_id = $1',
                        [userId]
                    );

                    if (afkResult.rows.length > 0) {
                        const afkData = afkResult.rows[0];
                        const afkDuration = Date.now() - afkData.timestamp;
                        const durationText = formatDuration(afkDuration);

                        await message.reply(
                            `💤 **${user.username}** is currently AFK: ${afkData.reason}\n` +
                            `*They have been away for ${durationText}*`
                        );
                    }
                }
            }
        } catch (err) {
            console.error('❌ AFK mention check error:', err);
        }
    }

    // Bot mention response
    if (
        (message.mentions.users.has(client.user.id) || 
         message.mentions.users.has('1021122042302562375')) &&
        !message.reference
    ) {
        return await message.reply(
            '<:FakeNitroEmoji:1387805391429304512> Zon\'t zisturb me'
        );
    }
}

module.exports = { handleMessageCreate };