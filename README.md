# Department Threads Bot

A Discord app you add to your profile, not to a server.
`/create-department-threads` posts one message for each department in the current channel:
Ground Crew, Operations, Flight Deck, Security, Cabin Crew and Staff General.
You then start a thread from each message by hand, because Discord only lets
bots create threads in servers they have joined.

## Setup

Needs Node.js 22.12 or newer.

1. In the [Discord Developer Portal](https://discord.com/developers/applications), create an application.
2. Under **Installation**, tick **User Install**.
3. Under **Bot**, click **Reset Token** and copy the token.
4. Copy `.env.example` to `.env` and paste the token after `DISCORD_TOKEN=`. Never share or commit it.
5. Run `npm install`, then `npm start`.
6. Open the link the console prints to add the app to your profile.

## Use

1. Run `/create-department-threads` in a channel.
2. Hover over each message, choose **Create Thread**, and name it after the department.

If only you can see the messages, the server does not give you the
**Use External Apps** permission in that channel. You can't start threads from those messages.

The bot is online only while `npm start` is running.

To change the departments (6 at most), edit the list at the top of `src/createDepartmentThreads.js`.
