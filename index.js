const {
  default: makeWASocket,
  useMultiFileAuthState,
  DisconnectReason
} = require("@whiskeysockets/baileys");

async function iniciarBot() {
  const { state, saveCreds } =
    await useMultiFileAuthState("./auth");

  const sock = makeWASocket({
    auth: state,
    printQRInTerminal: false
  });

  sock.ev.on("creds.update", saveCreds);

  sock.ev.on("connection.update", (update) => {
    const { connection, lastDisconnect } = update;

    if (connection === "open") {
      console.log("AudioSticker Bot conectado!");
    }

    if (connection === "close") {
      console.log("Conexão encerrada.");

      if (
        lastDisconnect?.error?.output?.statusCode !==
        DisconnectReason.loggedOut
      ) {
        iniciarBot();
      }
    }
  });

  sock.ev.on("messages.upsert", async ({ messages }) => {
    for (const msg of messages) {
      if (!msg.message || msg.key.fromMe) continue;

      const texto =
        msg.message.conversation ||
        msg.message.extendedTextMessage?.text ||
        "";

      if (texto.toLowerCase() === "!menu") {
        await sock.sendMessage(msg.key.remoteJid, {
          text: "🎵 *AudioSticker Bot*\n\n!figaudio - Criar figurinha sonora\n!menu - Mostrar menu"
        });
      }
    }
  });
}

iniciarBot();
