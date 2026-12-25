import {
  ApplicationIntegrationType,
  InteractionContextType,
  SlashCommandBuilder,
} from 'discord.js';

// Edit this list to change which departments get posted. Keep it to 6 or fewer:
// Discord allows a profile-installed app one reply plus 5 follow-ups per command.
export const DEPARTMENTS = [
  'Ground Crew',
  'Operations',
  'Flight Deck',
  'Security',
  'Cabin Crew',
  'Staff General',
];

export const data = new SlashCommandBuilder()
  .setName('create-department-threads')
  .setDescription('Post each department as a message you can start a thread from')
  .setIntegrationTypes(ApplicationIntegrationType.UserInstall)
  .setContexts(InteractionContextType.Guild);

// The bot is not a server member, so it cannot create the threads itself. One
// message per department lets the user start a thread from each.
export async function execute(interaction) {
  const [first, ...rest] = DEPARTMENTS;
  await interaction.reply(first);
  for (const name of rest) {
    await interaction.followUp(name);
  }
}
