import {
  ApplicationIntegrationType,
  ChannelType,
  InteractionContextType,
  MessageFlags,
  PermissionFlagsBits,
  SlashCommandBuilder,
  ThreadAutoArchiveDuration,
} from 'discord.js';

// Edit this list to change which threads get created.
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
  .setDescription('Create a thread for each department in this channel')
  .setDefaultMemberPermissions(PermissionFlagsBits.ManageThreads)
  .setIntegrationTypes(
    ApplicationIntegrationType.GuildInstall,
    ApplicationIntegrationType.UserInstall,
  )
  .setContexts(InteractionContextType.Guild);

const THREAD_TYPES = {
  [ChannelType.GuildText]: ChannelType.PublicThread,
  [ChannelType.GuildAnnouncement]: ChannelType.AnnouncementThread,
};

function findProblem(interaction) {
  // A profile (user) install lets the command run in servers the bot has not
  // joined, but Discord only lets server members create threads.
  if (!interaction.inCachedGuild()) {
    return 'I need to be added to this server before I can create threads here.';
  }
  if (!interaction.memberPermissions.has(PermissionFlagsBits.ManageThreads)) {
    return 'You need the **Manage Threads** permission to use this command.';
  }
  if (!THREAD_TYPES[interaction.channel?.type]) {
    return 'Run this in a normal text or announcement channel that I can see.';
  }
  const missing = interaction.appPermissions.missing([
    PermissionFlagsBits.ViewChannel,
    PermissionFlagsBits.CreatePublicThreads,
  ]);
  if (missing.length > 0) {
    return `I'm missing these permissions in this channel: ${missing.join(', ')}.`;
  }
  return null;
}

export async function execute(interaction) {
  const problem = findProblem(interaction);
  if (problem) {
    await interaction.reply({ content: problem, flags: MessageFlags.Ephemeral });
    return;
  }

  // Creating several threads can exceed Discord's 3 second reply limit.
  await interaction.deferReply({ flags: MessageFlags.Ephemeral });

  const { channel } = interaction;
  const { threads: active } = await channel.threads.fetchActive();
  const existing = new Set(active.map((thread) => thread.name));

  const lines = [];
  for (const name of DEPARTMENTS) {
    if (existing.has(name)) {
      lines.push(`⏭️ ${name} (already exists)`);
      continue;
    }
    try {
      const thread = await channel.threads.create({
        name,
        type: THREAD_TYPES[channel.type],
        autoArchiveDuration: ThreadAutoArchiveDuration.OneWeek,
        reason: `/create-department-threads used by ${interaction.user.tag}`,
      });
      lines.push(`✅ ${thread}`);
    } catch (error) {
      console.error(`Could not create thread "${name}":`, error);
      lines.push(`❌ ${name} (${error.message})`);
    }
  }
  await interaction.editReply(lines.join('\n'));
}
