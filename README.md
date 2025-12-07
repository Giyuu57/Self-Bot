# Discord Music & Utility Bot

A feature-rich Discord bot with music playback, moderation tools, AFK system, and various utility commands.

## Features

### Music Commands
- `/play` - Play music from YouTube
- `/pause` - Pause the current song
- `/resume` - Resume playback
- `/skip` - Skip to the next song
- `/stop` - Stop playback and clear queue
- `/queue` - View the current queue

### Moderation & Management
- `/giverole` - Give a role to a user
- `/removerole` - Remove a role from a user
- `/setautorole` - Set automatic role assignment for new members
- `/toggleautorole` - Enable/disable auto role
- `/nuke` - Delete and recreate a channel

### Utility Commands
- `/say` - Send a message as the bot
- `/sendvoice` - Send a voice file
- `/steal` - Copy an emoji or sticker to your server
- `/togglewelcomedm` - Enable/disable welcome DMs

### Info Commands
- `/userinfo` - Display detailed user information
- `/avatar` - Show user's avatar with size options

### AFK System
- `/afk` - Set your AFK status with optional reason
- `/unafk` - Remove your AFK status
- `/afkignore` - Manage AFK ignore list for roles and users

## Project Structure

```
discord-bot/
├── index.js                      # Main entry point
├── database.js                   # Database setup and connection
├── commands.js                   # Command registration
├── package.json
├── .env.example
├── .env                         # Your environment variables (create this)
├── events/
│   ├── index.js                 # Event handler setup
│   ├── interactionHandler.js   # Slash command routing
│   ├── memberEvents.js          # Guild member events
│   └── messageEvents.js         # Message events
└── commands/
    ├── music.js                 # Music commands
    ├── roles.js                 # Role management
    ├── utility.js               # Utility commands
    ├── afk.js                   # AFK system
    ├── info.js                  # Info commands
    └── moderation.js            # Moderation tools
```

## Installation

### Prerequisites
- Node.js v16.9.0 or higher
- PostgreSQL database
- Discord Bot Token

### Setup Steps

1. **Clone or download the project**

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Create a `.env` file**
   Copy `.env.example` to `.env` and fill in your values:
   ```env
   TOKEN=your_discord_bot_token
   CLIENT_ID=your_bot_client_id
   DB_HOST=localhost
   DB_PORT=5432
   DB_USER=your_db_user
   DB_PASSWORD=your_db_password
   DB_NAME=your_db_name
   ```

4. **Set up PostgreSQL database**
   - Create a new PostgreSQL database
   - The bot will automatically create the required tables on first run

5. **Configure Discord Bot**
   - Go to [Discord Developer Portal](https://discord.com/developers/applications)
   - Create a new application or select existing
   - Go to "Bot" section and copy the token
   - Enable these Privileged Gateway Intents:
     - Server Members Intent
     - Message Content Intent
     - Presence Intent

6. **Invite bot to your server**
   Use this URL (replace CLIENT_ID):
   ```
   https://discord.com/api/oauth2/authorize?client_id=CLIENT_ID&permissions=8&scope=bot%20applications.commands
   ```

7. **Run the bot**
   ```bash
   npm start
   ```

   For development with auto-restart:
   ```bash
   npm run dev
   ```

## Configuration

### Auto Role System
- New members can automatically receive a role
- Accounts younger than 12 hours are rejected
- Invite tracking to see who invited each member

### Welcome DM System
- Automatically sends welcome messages to new members
- Can be toggled on/off per server
- Includes server invite links

### AFK System
- Users can set AFK status with custom reason
- Automatic removal when user sends a message
- Permanent AFK option for admins
- Ignore list for specific roles/users

## Database Tables

The bot automatically creates these tables:
- `autorole` - Auto role settings per guild
- `welcome_dm` - Welcome DM settings per guild
- `user_invites` - Track who invited each user
- `user_messages` - Count messages per user
- `afk_users` - AFK status tracking
- `afk_ignore_roles` - Roles that ignore AFK notifications
- `afk_ignore_users` - Users that ignore AFK notifications

## Permissions Required

The bot needs these permissions to function properly:
- Manage Roles
- Manage Channels
- Send Messages
- Embed Links
- Attach Files
- Read Message History
- Add Reactions
- Use Voice Activity
- Connect (voice)
- Speak (voice)
- Manage Emojis and Stickers

## Troubleshooting

### Bot doesn't respond to commands
- Check if slash commands are registered (takes up to 1 hour globally)
- Verify bot has proper permissions
- Check console for error messages

### Database connection errors
- Verify PostgreSQL is running
- Check `.env` credentials are correct
- Ensure database exists

### Music not playing
- Verify bot is in a voice channel
- Check YouTube URL is valid
- Ensure `play-dl` package is properly installed

## Support

For issues or questions:
1. Check the console logs for error messages
2. Verify all environment variables are set correctly
3. Ensure the bot has proper Discord permissions

## License

ISC License