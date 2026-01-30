const { Client, GatewayIntentBits, EmbedBuilder } = require("discord.js");
const mcUtil = require("minecraft-server-util");
require("dotenv").config();

// ✅ IP Network chung
const NETWORK_IP = "rinamc.asia";

// ✅ Backend servers (Velocity)
const BACKENDS = [
  { name: "Lobby", host: "meteor.pikamc.vn", port: 25152 },
  { name: "BoxPvP", host: "redwood.pikamc.vn", port: 25999 },
];

// ✅ Hàm căn giữa text cho Discord codeblock
function centerText(line, width = 34) {
  if (line.length >= width) return line;
  const leftPadding = Math.floor((width - line.length) / 2);
  return " ".repeat(leftPadding) + line;
}

// ✅ MOTD Center đẹp chuẩn
function buildMotd() {
  const line1 = "RINAMC NETWORK  /  [1.21.+]";
  const line2 = "BoxPvP  •  SMP";

  return (
    centerText(line1) +
    "\n" +
    centerText(line2)
  );
}

// ✅ Bot init
const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
  ],
});

// ✅ Online log
client.once("ready", () => {
  console.log(`✅ Bot online: ${client.user.tag}`);
});

// ✅ Query backend server
async function checkServer(host, port) {
  try {
    const start = Date.now();
    const res = await mcUtil.status(host, port);
    const ping = Date.now() - start;

    return {
      online: true,
      players: res.players.online,
      ping: ping,
      version: res.version.name,
    };
  } catch {
    return {
      online: false,
      players: 0,
      ping: 0,
      version: "Unknown",
    };
  }
}

// ✅ Command &ip
client.on("messageCreate", async (message) => {
  if (message.author.bot) return;
  if (message.content !== "&ip") return;

  let totalPlayers = 0;
  let pingSum = 0;
  let onlineCount = 0;

  let versionText = "1.21.x+";

  // ✅ Query tất cả backend
  for (let i = 0; i < BACKENDS.length; i++) {
    const sv = BACKENDS[i];
    const data = await checkServer(sv.host, sv.port);

    if (data.online) {
      totalPlayers += data.players;
      pingSum += data.ping;
      onlineCount++;

      if (i === 0) versionText = data.version;
    }
  }

  // ✅ Ping trung bình
  const avgPing =
    onlineCount > 0 ? Math.round(pingSum / onlineCount) : "N/A";

  // ✅ MOTD auto canh giữa
  const motdPretty = buildMotd();

  // ✅ Embed đẹp final
  const embed = new EmbedBuilder()
    .setColor("#FF4500")
    .setTitle("🎮 THÔNG TIN SERVER RINAMC")
    .setDescription(
      `💬 **MOTD:**\n` +
      `\`\`\`\n${motdPretty}\n\`\`\`\n` +
      `🌍 **IP Chung:** \`${NETWORK_IP}\`\n\n` +
      `👥 **Người chơi Online:** **${totalPlayers}**\n` +
      `⚡ **Ping:** \`${avgPing}ms\`\n` +
      `⚙️ **Phiên bản:** **${versionText}**\n\n` +
      `🔥 Join ngay: **${NETWORK_IP}**`
    )
    .setThumbnail("https://sf-static.upanhlaylink.com/img/image_2026013006a3e536412426b7e9241f4b58990c0a.jpg")
    .setFooter({ text: "Hệ thống tự động cập nhật • RinaMC" })
    .setTimestamp();

  message.channel.send({ embeds: [embed] });
});

// ✅ Start bot
client.login(process.env.TOKEN);
