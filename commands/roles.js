async function handleRoleCommand(interaction, pgClient) {
    const { commandName, options, guild, member } = interaction;

    try {
        // Give/Remove role commands
        if (["giverole", "removerole"].includes(commandName)) {
            await interaction.deferReply();
            
            if (!member.permissions.has('Administrator') && 
                !member.permissions.has('ManageRoles')) {
                return await interaction.editReply('❌ You need proper permissions.');
            }

            const targetUser = options.getUser('user');
            const role = options.getRole('role');
            const targetMember = guild.members.cache.get(targetUser.id);

            if (!targetMember) {
                return await interaction.editReply('❌ Member not found.');
            }

            if (role.position >= guild.members.me.roles.highest.position) {
                return await interaction.editReply('❌ Role is above bot\'s highest role.');
            }

            const hasRole = targetMember.roles.cache.has(role.id);

            if (commandName === 'giverole') {
                if (hasRole) {
                    return await interaction.editReply(
                        `${targetUser.username} already has ${role.name}.`
                    );
                }
                await targetMember.roles.add(role);
                return await interaction.editReply(
                    `✅ Given ${role.name} to ${targetUser.username}.`
                );
            } else {
                if (!hasRole) {
                    return await interaction.editReply(
                        `${targetUser.username} doesn't have ${role.name}.`
                    );
                }
                await targetMember.roles.remove(role);
                return await interaction.editReply(
                    `✅ Removed ${role.name} from ${targetUser.username}.`
                );
            }
        }

        // Set auto role command
        if (commandName === 'setautorole') {
            await interaction.deferReply();
            
            if (!member.permissions.has('Administrator')) {
                return await interaction.editReply('❌ Only admins can use this command.');
            }

            const role = options.getRole('role');
            
            await pgClient.query(
                'INSERT INTO autorole (guild_id, role_id, enabled) VALUES ($1, $2, true) ' +
                'ON CONFLICT (guild_id) DO UPDATE SET role_id = EXCLUDED.role_id',
                [guild.id, role.id]
            );
            
            await interaction.editReply(
                `✅ Auto role set to ${role.name} for this server.`
            );
        }

        // Toggle auto role command
        if (commandName === 'toggleautorole') {
            await interaction.deferReply();
            
            if (!member.permissions.has('Administrator')) {
                return await interaction.editReply('❌ Only admins can use this command.');
            }

            const enabled = options.getBoolean('enabled');
            
            try {
                await pgClient.query(
                    'INSERT INTO autorole (guild_id, enabled) VALUES ($1, $2) ' +
                    'ON CONFLICT (guild_id) DO UPDATE SET enabled = EXCLUDED.enabled',
                    [guild.id, enabled]
                );
                
                await interaction.editReply(
                    `✅ Auto role is now ${enabled ? 'enabled' : 'disabled'} for this server.`
                );
            } catch (error) {
                console.error('❌ Database error in toggleautorole:', error);
                await interaction.editReply(
                    '❌ Database error occurred. Please check the connection.'
                );
            }
        }
    } catch (error) {
        console.error('❌ Role command error:', error);
        throw error;
    }
}

module.exports = { handleRoleCommand };