import { Client, Events, GatewayIntentBits, MessageFlags } from 'discord.js';
import * as createDepartmentThreads from './createDepartmentThreads.js';

const token = process.env.DISCORD_TOKEN;
if (!token) {
  console.error('DISCORD_TOKEN is empty. Paste your bot token into the .env file.');
  process.exit(1);
}

const client = new Client({ intents: [GatewayIntentBits.Guilds] });

client.once(Events.ClientReady, async (ready) => {
  await ready.application.commands.set([createDepartmentThreads.data]);

  const base = `https://discord.com/oauth2/authorize?client_id=${ready.application.id}`;
  // View Channels + Send Messages + Create Public Threads
  const permissions = (1n << 10n) | (1n << 11n) | (1n << 35n);
  console.log(`Logged in as ${ready.user.tag}`);
  console.log(`Add to a server:     ${base}&integration_type=0&scope=bot+applications.commands&permissions=${permissions}`);
  console.log(`Add to your profile: ${base}&integration_type=1&scope=applications.commands`);
});

client.on(Events.InteractionCreate, async (interaction) => {
  if (!interaction.isChatInputCommand()) return;
  if (interaction.commandName !== createDepartmentThreads.data.name) return;

  try {
    await createDepartmentThreads.execute(interaction);
  } catch (error) {
    console.error(error);
    const content = 'Something went wrong. Check the bot console for details.';
    const reply = interaction.deferred
      ? interaction.editReply(content)
      : interaction.reply({ content, flags: MessageFlags.Ephemeral });
    await reply.catch(console.error);
  }
});

await client.login(token);
