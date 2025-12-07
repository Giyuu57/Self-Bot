async function handleAfkCommand(interaction, client, pgClient) {
    const { commandName, options, guild, member } = interaction;

    try {
        // AFK command
        if (commandName === 'afk') {
            await interaction.deferReply();
            
            const reason = options.getString('reason') || 'AFK';
            const userId = interaction.user.id;
            const timestamp = Date.now();
            const requestedPermanent = options.getBoolean('permanent') || false;
            const ignoreRole = options.getRole('ignore_role');
            const ignoreUser = options.getUser('ignore_user');
            
            let isPermanent = false;
            if (requestedPermanent) {
                if (member.permissions.has('Administrator')) {
                    isPermanent = true;
                } else {
                    return await interaction.editReply(
                        '❌ Only administrators can set permanent AFK status.'
                    );
                }
            }
            
            if (ignoreRole) {
                if (!member.permissions.has('Administrator')) {
                    return await interaction.editReply(
                        '❌ Only administrators can set AFK ignore roles.'
                    );
                }
                
                try {
                    const existing = await pgClient.query(
                        'SELECT * FROM afk_ignore_roles WHERE guild_id = $1 AND role_id = $2',
                        [guild.id, ignoreRole.id]
                    );
                    
                    if (existing.rows.length === 0) {
                        await pgClient.query(
                            'INSERT INTO afk_ignore_roles (guild_id, role_id) VALUES ($1, $2)',
                            [guild.id, ignoreRole.id]
                        );
                    }
                } catch (error) {
                    console.error('❌ AFK ignore role error:', error);
                }
            }
            
            if (ignoreUser) {
                if (!member.permissions.has('Administrator')) {
                    return await interaction.editReply(
                        '❌ Only administrators can set AFK ignore users.'
                    );
                }
                
                try {
                    const existing = await pgClient.query(
                        'SELECT * FROM afk_ignore_users WHERE guild_id = $1 AND user_id = $2',
                        [guild.id, ignoreUser.id]
                    );
                    
                    if (existing.rows.length === 0) {
                        await pgClient.query(
                            'INSERT INTO afk_ignore_users (guild_id, user_id) VALUES ($1, $2)',
                            [guild.id, ignoreUser.id]
                        );
                    }
                } catch (error) {
                    console.error('❌ AFK ignore user error:', error);
                }
            }
            
            try {
                await pgClient.query(
                    'INSERT INTO afk_users (user_id, reason, timestamp, is_permanent) ' +
                    'VALUES ($1, $2, $3, $4) ' +
                    'ON CONFLICT (user_id) DO UPDATE SET ' +
                    'reason = EXCLUDED.reason, timestamp = EXCLUDED.timestamp, ' +
                    'is_permanent = EXCLUDED.is_permanent',
                    [userId, reason, timestamp, isPermanent]
                );
                
                let afkMessage = isPermanent 
                    ? `💤 **${interaction.user.username}** is now AFK: ${reason}\n` +
                      `*🔒 Permanent AFK - will only be removed when you use /unafk*`
                    : `💤 **${interaction.user.username}** is now AFK: ${reason}`;
                
                if (ignoreRole) {
                    afkMessage += `\n*Added **${ignoreRole.name}** to AFK ignore list*`;
                }
                
                if (ignoreUser) {
                    afkMessage += `\n*Added **${ignoreUser.username}** to AFK ignore list*`;
                }
                    
                await interaction.editReply(afkMessage);
                console.log(
                    `✅ ${interaction.user.tag} set AFK: ${reason} (Permanent: ${isPermanent})`
                );
            } catch (error) {
                console.error('❌ AFK command error:', error);
                await interaction.editReply('❌ Failed to set AFK status. Please try again.');
            }
            return;
        }

        // UnAFK command
        if (commandName === 'unafk') {
            await interaction.deferReply();
            
            const userId = interaction.user.id;
            
            try {
                const result = await pgClient.query(
                    'SELECT * FROM afk_users WHERE user_id = $1',
                    [userId]
                );
                
                if (result.rows.length === 0) {
                    return await interaction.editReply('❌ You are not currently AFK.');
                }
                
                await pgClient.query('DELETE FROM afk_users WHERE user_id = $1', [userId]);
                
                await interaction.editReply(
                    `✅ **${interaction.user.username}** is no longer AFK. Welcome back!`
                );
                console.log(`✅ ${interaction.user.tag} removed AFK status`);
            } catch (error) {
                console.error('❌ UnAFK command error:', error);
                await interaction.editReply('❌ Failed to remove AFK status. Please try again.');
            }
            return;
        }

        // AFK ignore management command
        if (commandName === 'afkignore') {
            await interaction.deferReply({ flags: 1 << 6 });
            
            if (!member.permissions.has('Administrator')) {
                return await interaction.editReply(
                    '❌ Only administrators can manage AFK ignore list.'
                );
            }
            
            const subcommand = options.getSubcommand();
            
            try {
                if (subcommand === 'add-role') {
                    const role = options.getRole('role');
                    
                    const existing = await pgClient.query(
                        'SELECT * FROM afk_ignore_roles WHERE guild_id = $1 AND role_id = $2',
                        [guild.id, role.id]
                    );
                    
                    if (existing.rows.length > 0) {
                        return await interaction.editReply(
                            `❌ Role **${role.name}** is already in the AFK ignore list.`
                        );
                    }
                    
                    await pgClient.query(
                        'INSERT INTO afk_ignore_roles (guild_id, role_id) VALUES ($1, $2)',
                        [guild.id, role.id]
                    );
                    
                    await interaction.editReply(
                        `✅ Added **${role.name}** to AFK ignore list. ` +
                        `Users with this role won't see AFK messages when they ping AFK users.`
                    );
                    
                } else if (subcommand === 'remove-role') {
                    const role = options.getRole('role');
                    
                    const result = await pgClient.query(
                        'DELETE FROM afk_ignore_roles WHERE guild_id = $1 AND role_id = $2',
                        [guild.id, role.id]
                    );
                    
                    if (result.rowCount === 0) {
                        return await interaction.editReply(
                            `❌ Role **${role.name}** is not in the AFK ignore list.`
                        );
                    }
                    
                    await interaction.editReply(
                        `✅ Removed **${role.name}** from AFK ignore list.`
                    );
                    
                } else if (subcommand === 'add-user') {
                    const user = options.getUser('user');
                    
                    const existing = await pgClient.query(
                        'SELECT * FROM afk_ignore_users WHERE guild_id = $1 AND user_id = $2',
                        [guild.id, user.id]
                    );
                    
                    if (existing.rows.length > 0) {
                        return await interaction.editReply(
                            `❌ User **${user.username}** is already in the AFK ignore list.`
                        );
                    }
                    
                    await pgClient.query(
                        'INSERT INTO afk_ignore_users (guild_id, user_id) VALUES ($1, $2)',
                        [guild.id, user.id]
                    );
                    
                    await interaction.editReply(
                        `✅ Added **${user.username}** to AFK ignore list. ` +
                        `This user won't see AFK messages when they ping AFK users.`
                    );
                    
                } else if (subcommand === 'remove-user') {
                    const user = options.getUser('user');
                    
                    const result = await pgClient.query(
                        'DELETE FROM afk_ignore_users WHERE guild_id = $1 AND user_id = $2',
                        [guild.id, user.id]
                    );
                    
                    if (result.rowCount === 0) {
                        return await interaction.editReply(
                            `❌ User **${user.username}** is not in the AFK ignore list.`
                        );
                    }
                    
                    await interaction.editReply(
                        `✅ Removed **${user.username}** from AFK ignore list.`
                    );
                    
                } else if (subcommand === 'list') {
                    const rolesResult = await pgClient.query(
                        'SELECT role_id FROM afk_ignore_roles WHERE guild_id = $1',
                        [guild.id]
                    );
                    const usersResult = await pgClient.query(
                        'SELECT user_id FROM afk_ignore_users WHERE guild_id = $1',
                        [guild.id]
                    );
                    
                    if (rolesResult.rows.length === 0 && usersResult.rows.length === 0) {
                        return await interaction.editReply(
                            '📋 No roles or users are currently in the AFK ignore list.'
                        );
                    }
                    
                    let list = '📋 **AFK Ignore List:**\n\n';
                    
                    if (rolesResult.rows.length > 0) {
                        list += '**Roles:**\n';
                        for (const row of rolesResult.rows) {
                            const role = guild.roles.cache.get(row.role_id);
                            if (role) {
                                list += `• ${role.name}\n`;
                            } else {
                                list += `• <Deleted Role: ${row.role_id}>\n`;
                            }
                        }
                        list += '\n';
                    }
                    
                    if (usersResult.rows.length > 0) {
                        list += '**Users:**\n';
                        for (const row of usersResult.rows) {
                            try {
                                const user = await client.users.fetch(row.user_id);
                                list += `• ${user.username}\n`;
                            } catch {
                                list += `• <Unknown User: ${row.user_id}>\n`;
                            }
                        }
                    }
                    
                    await interaction.editReply(list);
                }
            } catch (error) {
                console.error('❌ AFK ignore command error:', error);
                await interaction.editReply('❌ Failed to manage AFK ignore list. Please try again.');
            }
            return;
        }
    } catch (error) {
        console.error('❌ AFK command error:', error);
        throw error;
    }
}

module.exports = { handleAfkCommand };