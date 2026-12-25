# Department Threads Bot

`/create-department-threads` creates a thread in the current channel for each department:
Ground Crew, Operations, Flight Deck, Security, Cabin Crew and Staff General.
Departments that already have an active thread are skipped.

## Setup

Needs Node.js 22.12 or newer.

1. In the [Discord Developer Portal](https://discord.com/developers/applications), create an application.
2. Under **Installation**, tick both **User Install** and **Guild Install**.
3. Under **Bot**, click **Reset Token** and copy the token.
4. Copy `.env.example` to `.env` and paste the token after `DISCORD_TOKEN=`. Never share or commit it.
5. Run `npm install`, then `npm start`.
6. The console prints two links: open one to add the bot to your server, the other to add it to your profile.

The bot must be in the server to create threads. Adding it only to your profile is not enough.
You need the **Manage Threads** permission to use the command.

The bot is online only while `npm start` is running.

To change the departments, edit the list at the top of `src/createDepartmentThreads.js`.
