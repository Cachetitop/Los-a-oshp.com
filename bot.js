require('dotenv').config();
const { Client, GatewayIntentBits, Events, Partials, EmbedBuilder } = require('discord.js');

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildMessageReactions,
    GatewayIntentBits.GuildVoiceStates
  ],
  partials: [Partials.Message, Partials.Channel, Partials.Reaction]
});

const XP_PER_HOUR = 100;
const XP_PER_MESSAGE = 20;
const XP_PER_REACTION = 10;
const stats = new Map();

function getStats(userId, username) {
  if (!stats.has(userId)) {
    stats.set(userId, {
      username,
      hours: 0,
      messages: 0,
      reactions: 0,
      xp: 0
    });
  }
  return stats.get(userId);
}

function addHours(userId, username, amount = 1) {
  const userStats = getStats(userId, username);
  userStats.hours += amount;
  userStats.xp += amount * XP_PER_HOUR;
}

function addMessages(userId, username, amount = 1) {
  const userStats = getStats(userId, username);
  userStats.messages += amount;
  userStats.xp += amount * XP_PER_MESSAGE;
}

function addReactions(userId, username, amount = 1) {
  const userStats = getStats(userId, username);
  userStats.reactions += amount;
  userStats.xp += amount * XP_PER_REACTION;
}

function formatStats(userStats) {
  return `**${userStats.username}**\nHoras en voz: ${userStats.hours}\nMensajes: ${userStats.messages}\nReacciones: ${userStats.reactions}\nXP TOTAL: ${userStats.xp}`;
}

client.once(Events.ClientReady, () => {
  console.log(`Bot listo: ${client.user.tag}`);

  setInterval(() => {
    client.guilds.cache.forEach(guild => {
      guild.voiceStates.cache.forEach(voiceState => {
        if (voiceState.member && !voiceState.member.user.bot && voiceState.channelId) {
          addHours(voiceState.member.id, voiceState.member.user.tag, 1);
        }
      });
    });
  }, 5000);
});

client.on(Events.MessageCreate, message => {
  if (message.author.bot || !message.guild) return;

  addMessages(message.author.id, message.author.tag, 1);

  const content = message.content.trim().toLowerCase();

  if (content === '!stats') {
    const userStats = getStats(message.author.id, message.author.tag);
    message.reply({ content: formatStats(userStats) });
    return;
  }

  if (content === '!help') {
    message.reply({ content: 'Comandos disponibles:\n!stats - Ver tus estadísticas\n!resumen - Ver el resumen global del bot' });
    return;
  }

  if (content === '!resumen') {
    const embed = new EmbedBuilder()
      .setTitle('Resumen de estadísticas')
      .setDescription('Estadísticas del bot para el servidor')
      .setColor(0xff0000)
      .setTimestamp();

    const topUsers = Array.from(stats.values())
      .sort((a, b) => b.xp - a.xp)
      .slice(0, 5)
      .map(user => `${user.username} - XP: ${user.xp}`)
      .join('\n') || 'Sin datos aún';

    embed.addFields(
      { name: 'Top 5 por XP', value: topUsers }
    );

    message.reply({ embeds: [embed] });
    return;
  }
});

client.on(Events.MessageReactionAdd, async (reaction, user) => {
  if (user.bot) return;

  if (reaction.partial) {
    try {
      await reaction.fetch();
    } catch (error) {
      console.error('No se pudo obtener la reacción parcial:', error);
      return;
    }
  }

  const messageAuthor = reaction.message.author;
  if (!messageAuthor || messageAuthor.bot) return;

  addReactions(messageAuthor.id, messageAuthor.tag, 1);
});

const token = process.env.DISCORD_TOKEN;
if (!token) {
  console.error('Falta DISCORD_TOKEN en .env');
  process.exit(1);
}

client.login(token);
