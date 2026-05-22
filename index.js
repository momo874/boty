const mineflayer = require('mineflayer');
const { plugin: authme } = require('mineflayer-authme');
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
    auth: 'offline', 
    skipValidation: true 
  });

  bot.loadPlugin(authme);

  // ─── STEP A: REPEATING REGISTER & LOGIN LOOP ──────────────────
  bot.once('login', () => {
    console.log("Bot connected to network! Starting registration/login loop...");
    
    let attempts = 0;
    const maxAttempts = 3;

    function attemptAuthLoop() {
      if (!bot) return; 
      
      attempts++;
      console.log(`Sending Auth Commands (Attempt ${attempts}/${maxAttempts})...`);
      
      // Sends registration in case the account is brand new
      bot.chat(`/register ${BOT_PASSWORD} ${BOT_PASSWORD}`);
      
      // Sends login in case the account is already registered
      bot.chat(`/login ${BOT_PASSWORD}`);

      if (attempts < maxAttempts) {
        setTimeout(attemptAuthLoop, 3000); // Wait 3 seconds and retry
      } else {
        console.log("Auth loop sequence complete.");
      }
    }

    setTimeout(attemptAuthLoop, 2000);

    // ─── STEP C: SAFE ANTI-AFK ──────────────────────────────────
    clearInterval(afkInterval);
    afkInterval = setInterval(() => {
      if (bot && bot.entity) {
        bot.setControlState('jump', true);
        setTimeout(() => {
          if (bot) bot.setControlState('jump', false);
        }, 500);
      }
    }, 60000); 
  });

  // ─── STEP B: AUTO TPA ────────────────────────────────────────
  bot.on('chat', (username, message) => {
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
}).listen(process.env.PORT || 3000);
