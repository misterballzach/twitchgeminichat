const express = require('express');
const fs = require('fs');
require('dotenv').config();

const app = express();
const port = process.env.PORT || 3000;

const isConfigured = fs.existsSync('.env');

app.get('/', (req, res, next) => {
    if (!isConfigured && req.path === '/') {
        return res.redirect('/setup.html');
    }
    next();
});

app.use(express.static('public'));
app.use(express.json());

app.get('/api/status', (req, res) => {
    res.json({ configured: isConfigured });
});

app.post('/api/setup', (req, res) => {
    const envContent = Object.entries(req.body)
        .map(([key, value]) => `${key}="${value}"`)
        .join('\n');

    fs.writeFile('.env', envContent, (err) => {
        if (err) {
            console.error('Error writing .env file:', err);
            return res.status(500).json({ message: 'Failed to save configuration.' });
        }
        // Don't connect here, require a server restart.
        res.status(200).json({ message: 'Configuration saved. Please restart the server.' });
    });
});

if (isConfigured) {
    const {
        connectTwitchBot,
        updateChatFrequency,
        updatePersonality,
        sendRawMessage,
        rewriteAndSendMessage
    } = require('./twitchBot');

    app.post('/api/bot/frequency', (req, res) => {
        const { frequency } = req.body;
        if (frequency !== undefined) {
            updateChatFrequency(frequency);
            res.status(200).send({ message: 'Frequency updated successfully.' });
        } else {
            res.status(400).send({ message: 'Frequency not provided.' });
        }
    });

    app.post('/api/bot/personality', (req, res) => {
        const { personality } = req.body;
        if (personality) {
            updatePersonality(personality);
            res.status(200).send({ message: 'Personality updated successfully.' });
        } else {
            res.status(400).send({ message: 'Personality not provided.' });
        }
    });

    app.post('/api/bot/message', async (req, res) => {
        const { message, rewrite } = req.body;
        if (!message) {
            return res.status(400).send({ message: 'Message not provided.' });
        }

        let result;
        if (rewrite) {
            result = await rewriteAndSendMessage(message);
        } else {
            result = await sendRawMessage(message);
        }

        if (result.success) {
            res.status(200).send({ message: result.message });
        } else {
            res.status(500).send({ message: result.message });
        }
    });

    app.listen(port, () => {
        console.log(`Server is running on http://localhost:${port}`);
        console.log('Bot is configured. Connecting to Twitch...');
        connectTwitchBot();
    });
} else {
    // If not configured, start a simple server just for the setup page
    app.listen(port, () => {
        console.log(`Server is running on http://localhost:${port}`);
        console.log('Bot is not configured. Please open a browser to /setup.html to configure.');
    });
}
