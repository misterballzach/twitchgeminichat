const tmi = require('tmi.js');
const { generateResponse } = require('./gemini');

let personality = 'A friendly and helpful assistant.';
let chatFrequency = 50; // Default frequency (50%)
let lastMessageTime = Date.now();
let tmiClient = null;
let twitchChannel = '';

function connectTwitchBot() {
    twitchChannel = process.env.TWITCH_CHANNEL;
    const client = new tmi.Client({
        options: { debug: true },
        identity: {
            username: process.env.TWITCH_USERNAME,
            password: process.env.TWITCH_OAUTH_PASSWORD,
        },
        channels: [twitchChannel],
    });
    tmiClient = client;

    client.connect().catch(console.error);

    client.on('message', async (channel, tags, message, self) => {
        if (self) return;
        lastMessageTime = Date.now();
        console.log(`${tags['display-name']}: ${message}`);

        if (message.startsWith('!ai')) {
            const prompt = message.substring(4).trim();
            if (prompt) {
                const fullPrompt = `${personality}\n\nUser prompt: "${prompt}"\n\nResponse:`;
                const response = await generateResponse(fullPrompt);
                client.say(channel, `@${tags['display-name']}, ${response}`);
            } else {
                client.say(channel, `@${tags['display-name']}, please provide a prompt after the !ai command.`);
            }
        }
    });
}

// Autonomous chat loop
setInterval(async () => {
    if (tmiClient && tmiClient.readyState() === 'OPEN' && twitchChannel) {
        const timeSinceLastMessage = Date.now() - lastMessageTime;
        // Only chat if there was activity in the last 5 minutes
        if (timeSinceLastMessage < 5 * 60 * 1000) {
            if (Math.random() * 100 < chatFrequency) {
                console.log('Generating autonomous message...');
                const prompt = `${personality}\n\nTask: Generate a short, engaging, and relevant message to say to the Twitch chat. Keep it casual and related to gaming or live streaming.`;
                const response = await generateResponse(prompt);
                tmiClient.say(twitchChannel, response);
                lastMessageTime = Date.now(); // Reset timer after bot speaks
            }
        }
    }
}, 60 * 1000); // Check every minute

function updatePersonality(newPersonality) {
    personality = newPersonality;
}

function updateChatFrequency(newFrequency) {
    chatFrequency = parseInt(newFrequency, 10);
}

async function sendRawMessage(message) {
    if (tmiClient && tmiClient.readyState() === 'OPEN' && twitchChannel) {
        tmiClient.say(twitchChannel, message);
        return { success: true, message: 'Message sent.' };
    }
    return { success: false, message: 'Bot not connected to Twitch.' };
}

async function rewriteAndSendMessage(message) {
    if (tmiClient && tmiClient.readyState() === 'OPEN' && twitchChannel) {
        console.log(`Rewriting message: ${message}`);
        const prompt = `${personality}\n\nTask: Rewrite the following message in your voice: "${message}"\n\nRewritten message:`;
        const rewrittenMessage = await generateResponse(prompt);
        tmiClient.say(twitchChannel, rewrittenMessage);
        return { success: true, message: 'Rewritten message sent.' };
    }
    return { success: false, message: 'Bot not connected to Twitch.' };
}

module.exports = { connectTwitchBot, updatePersonality, updateChatFrequency, sendRawMessage, rewriteAndSendMessage };
