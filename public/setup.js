document.getElementById('setupForm').addEventListener('submit', async (event) => {
    event.preventDefault();

    const twitchUsername = document.getElementById('twitchUsername').value;
    const twitchOAuth = document.getElementById('twitchOAuth').value;
    const twitchChannel = document.getElementById('twitchChannel').value;
    const geminiApiKey = document.getElementById('geminiApiKey').value;

    const response = await fetch('/api/setup', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            TWITCH_USERNAME: twitchUsername,
            TWITCH_OAUTH_PASSWORD: twitchOAuth,
            TWITCH_CHANNEL: twitchChannel,
            GEMINI_API_KEY: geminiApiKey,
        }),
    });

    const result = await response.json();

    alert(result.message);

    if (response.ok) {
        alert('Configuration saved! The server will now need to be restarted. Please restart the server and then refresh this page.');
        window.location.href = '/';
    }
});
