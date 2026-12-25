import { Client, Events, MessageFlags } from 'discord.js';
import * as createDepartmentThreads from './createDepartmentThreads.js';

const token = process.env.DISCORD_TOKEN;
if (!token) {
  console.error('DISCORD_TOKEN is empty. Paste your bot token into the .env file.');
  process.exit(1);
}

// Slash commands arrive without any gateway intents.
const client = new Client({ intents: [] });

client.once(Events.ClientReady, async (ready) => {
  await ready.application.commands.set([createDepartmentThreads.data]);

  console.log(`Logged in as ${ready.user.tag}`);
  console.log(`Add to your profile: https://discord.com/oauth2/authorize?client_id=${ready.application.id}&integration_type=1&scope=applications.commands`);
});

client.on(Events.InteractionCreate, async (interaction) => {
  if (!interaction.isChatInputCommand()) return;
  if (interaction.commandName !== createDepartmentThreads.data.name) return;

  try {
    await createDepartmentThreads.execute(interaction);
  } catch (error) {
    console.error(error);
    const message = {
      content: 'Something went wrong. Check the bot console for details.',
      flags: MessageFlags.Ephemeral,
    };
    const reply = interaction.replied
      ? interaction.followUp(message)
      : interaction.reply(message);
    await reply.catch(console.error);
  }
});

await client.login(token);
