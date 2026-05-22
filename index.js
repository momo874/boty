const mineflayer = require('mineflayer');
const http = require('http');

// ─── CONFIGURATION ──────────────────────────────────────────────
const SERVER_IP = 'play.divinitymc.fun'; 
const SERVER_PORT = 25565; 
const BOT_NAME = 'Notchalt';
const BOT_PASSWORD = 'Mnew1234'; 
const MY_USERNAME = 'NotchJrJr';   

let bot;
let afkInterval;

function createBotInstance() {
  bot = mineflayer.createBot({
    host: SERVER_IP,
    port: SERVER_PORT,
    username: BOT_NAME,
    auth: 'offline' // Configured for servers using custom registration/login plugins
  });

  // ─── STEP A: AUTO LOGIN ─────────────────────────────────────
  bot.once('spawn', () => {
    console.log("Bot joined! Sending login command...");
    setTimeout(() => {
      if (bot) bot.chat(`/login ${BOT_PASSWORD}`);
    }, 1500);

    // ─── STEP C: SAFE ANTI-AFK ──────────────────────────────────
    clearInterval(afkInterval);
    afkInterval = setInterval(() => {
      if (bot && bot.entity) {
        bot.setControlState('jump', true);
        setTimeout(() => {
          if (bot) bot.setControlState('jump', false);
        }, 500);
      }
    }, 60000); // Jumps once every 60 seconds
  });

  // ─── STEP B: AUTO TPA ────────────────────────────────────────
  bot.on('chat', (username, message) => {
    // Only pay attention to NotchJrJr
    if (username.toLowerCase() !== MY_USERNAME.toLowerCase()) return;
    
    if (message.toLowerCase().includes('tpa') || message.toLowerCase().includes('tpahere')) {
      setTimeout(() => {
        if (bot) {
          bot.chat('/tpaccept');
          console.log(`Successfully accepted TPA from ${username}`);
        }
      }, 2000);
    }
  });

  // ─── STEP D: AUTO-RECONNECT ──────────────────────────────────
  bot.on('end', () => {
    console.log("Disconnected from server. Cleaning up loop...");
    clearInterval(afkInterval); 
    
    console.log("Reconnecting in 10 seconds...");
    setTimeout(createBotInstance, 10000);
  });

  bot.on('error', (err) => {
    console.log("Network Error details:", err.message);
  });
  
  bot.on('kicked', (reason) => {
    console.log("Bot was kicked for:", JSON.stringify(reason));
  });
}

createBotInstance();

// ─── STEP E: KEEP ALIVE WEB SERVER ────────────────────────────
http.createServer((req, res) => {
  res.write("Bot status: ACTIVE");
  res.end();
}).listen(process.env.PORT || 3000, () => {
  console.log("Web server is running to satisfy cloud hosting requirements.");
});
