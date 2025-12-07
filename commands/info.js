const { EmbedBuilder } = require('discord.js');

async function handleInfoCommand(interaction, client, pgClient) {
    const { commandName, options, guild } = interaction;

    try {
        // User info command
        if (commandName === 'userinfo') {
            await interaction.deferReply({ flags: 1 << 6 });

            const targetUser = options.getUser('user') || interaction.user;
            await targetUser.fetch();
            const member = guild.members.cache.get(targetUser.id) || 
                          await guild.members.fetch(targetUser.id).catch(() => null);

            const accAge = `<t:${Math.floor(targetUser.createdTimestamp / 1000)}:F>`;
            const joinDate = member && member.joinedTimestamp 
                ? `<t:${Math.floor(member.joinedTimestamp / 1000)}:F>` 
                : 'Unknown';
            
            const status = member && member.presence ? member.presence.status : 'offline';
            let statusText = 'Offline';
            if (status === 'online') statusText = 'Online';
            else if (status === 'idle') statusText = 'Idle';
            else if (status === 'dnd') statusText = 'Do Not Disturb';

            let customStatus = 'None';
            let activityText = 'None';
            if (member && member.presence && member.presence.activities.length > 0) {
                const custom = member.presence.activities.find(a => a.type === 4 && a.state);
                if (custom && custom.state) customStatus = custom.state;

                const nonCustom = member.presence.activities.find(a => a.type !== 4 && a.name);
                if (nonCustom && nonCustom.name) {
                    activityText = nonCustom.name;
                } else if (custom) {
                    activityText = 'Custom Status';
                }
            }

            const name = `${targetUser.tag} (${targetUser.id})`;

            let invitedBy = 'Unknown';
            try {
                const inviteResult = await pgClient.query(
                    'SELECT invited_by FROM user_invites WHERE user_id = $1',
                    [targetUser.id]
                );
                if (inviteResult.rows.length > 0 && inviteResult.rows[0].invited_by) {
                    const inviter = await client.users.fetch(
                        inviteResult.rows[0].invited_by
                    ).catch(() => null);
                    invitedBy = inviter ? `${inviter.tag}` : inviteResult.rows[0].invited_by;
                }
            } catch {}

            let totalMessages = 'N/A';
            try {
                const msgResult = await pgClient.query(
                    'SELECT count FROM user_messages WHERE user_id = $1',
                    [targetUser.id]
                );
                if (msgResult.rows.length > 0) {
                    totalMessages = msgResult.rows[0].count.toString();
                }
            } catch {}

            let info = `**User Info for ${name}**\n`;
            info += `Account Created: ${accAge}\n`;
            info += `Server Joined: ${joinDate}\n`;
            info += `Status: ${statusText}\n`;
            info += `Custom Status: ${customStatus}\n`;
            info += `Activity: ${activityText}\n`;
            info += `Invited By: ${invitedBy}\n`;
            info += `Total Messages: ${totalMessages}`;

            await interaction.editReply({ content: info });
            return;
        }

        // Avatar command
        if (commandName === 'avatar') {
            await interaction.deferReply();

            const targetUser = options.getUser('user') || interaction.user;
            const size = options.getInteger('size') || 512;

            try {
                await targetUser.fetch();
                const member = guild.members.cache.get(targetUser.id) || 
                              await guild.members.fetch(targetUser.id).catch(() => null);

                const globalAvatar = targetUser.displayAvatarURL({
                    dynamic: true,
                    size: size,
                    format: targetUser.avatar && targetUser.avatar.startsWith('a_') 
                        ? 'gif' 
                        : 'png'
                });

                const serverAvatar = member && member.avatar
                    ? member.displayAvatarURL({
                        dynamic: true,
                        size: size,
                        format: member.avatar.startsWith('a_') ? 'gif' : 'png'
                    })
                    : null;

                const embed = new EmbedBuilder()
                    .setTitle(`${targetUser.tag}'s Avatar`)
                    .setImage(serverAvatar && serverAvatar !== globalAvatar 
                        ? serverAvatar 
                        : globalAvatar)
                    .setURL(globalAvatar)
                    .setColor(0x5865F2);

                if (serverAvatar && serverAvatar !== globalAvatar) {
                    embed.setDescription(
                        `[Global Avatar](${globalAvatar})\n[Server Avatar](${serverAvatar})`
                    );
                } else {
                    embed.setDescription(`[Avatar](${globalAvatar})`);
                }

                await interaction.editReply({ embeds: [embed] });
            } catch (error) {
                console.error('❌ Avatar command error:', error);
                await interaction.editReply('❌ Failed to fetch avatar. Please try again.');
            }
            return;
        }
    } catch (error) {
        console.error('❌ Info command error:', error);
        throw error;
    }
}

module.exports = { handleInfoCommand };