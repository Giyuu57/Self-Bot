module.exports = (client) => {

    client.on('guildMemberAdd', async (member) => {
        console.log(`${member.user.tag} joined the server`);

        // Example auto role
        // const role = member.guild.roles.cache.find(r => r.name === "Member");
        // if (role) member.roles.add(role);

        // Example welcome message
        const channel = member.guild.channels.cache.find(
            ch => ch.name === 'welcome'
        );

        if (channel) {
            channel.send(`Welcome to the server, ${member}!`);
        }
    });


    client.on('guildMemberRemove', async (member) => {
        console.log(`${member.user.tag} left the server`);

        const channel = member.guild.channels.cache.find(
            ch => ch.name === 'welcome'
        );

        if (channel) {
            channel.send(`${member.user.tag} left the server.`);
        }
    });

};