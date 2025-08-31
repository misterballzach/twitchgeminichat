document.addEventListener('DOMContentLoaded', async () => {
    try {
        const statusResponse = await fetch('/api/status');
        const status = await statusResponse.json();
        if (!status.configured) {
            window.location.href = '/setup.html';
            return;
        }
    } catch (error) {
        console.error('Error checking bot status:', error);
        // Maybe show an error message to the user
    }

    const frequencySlider = document.getElementById('frequency');
    const frequencyValue = document.getElementById('frequencyValue');

    frequencySlider.addEventListener('input', () => {
        frequencyValue.textContent = frequencySlider.value;
    });

    document.getElementById('updatePersonality').addEventListener('click', () => {
        const personality = document.getElementById('personality').value;
        if (!personality) {
            alert('Please enter a personality.');
            return;
        }

        fetch('/api/bot/personality', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ personality }),
        })
        .then(response => response.json())
        .then(data => alert(data.message))
        .catch(error => console.error('Error:', error));
    });

    document.getElementById('updateFrequency').addEventListener('click', () => {
        const frequency = document.getElementById('frequency').value;
        fetch('/api/bot/frequency', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ frequency }),
        })
        .then(response => response.json())
        .then(data => alert(data.message))
        .catch(error => console.error('Error:', error));
    });

    function handleSendMessage(rewrite = false) {
        const message = document.getElementById('manualMessage').value;
        if (!message) {
            alert('Please enter a message.');
            return;
        }

        fetch('/api/bot/message', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ message, rewrite }),
        })
        .then(response => response.json())
        .then(data => {
            alert(data.message);
            if (data.success) {
                document.getElementById('manualMessage').value = '';
            }
        })
        .catch(error => console.error('Error:', error));
    }

    document.getElementById('sendMessage').addEventListener('click', () => handleSendMessage(false));
    document.getElementById('rewriteAndSendMessage').addEventListener('click', () => handleSendMessage(true));
});
