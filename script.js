document.addEventListener('DOMContentLoaded', () => {
    // --- Chat Widget Logic ---
    const chatToggleBtn = document.getElementById('chat-toggle-btn');
    const chatCloseBtn = document.getElementById('chat-close-btn');
    const chatWindow = document.querySelector('.chat-window');
    const chatInput = document.getElementById('chat-input');
    const chatSendBtn = document.getElementById('chat-send-btn');
    const chatMessages = document.getElementById('chat-messages');

    // Generate or retrieve Session ID
    let sessionId = localStorage.getItem('chatSessionId');
    if (!sessionId) {
        sessionId = crypto.randomUUID();
        localStorage.setItem('chatSessionId', sessionId);
    }

    // Toggle Chat Window
    function toggleChat() {
        const isHidden = chatWindow.classList.contains('hidden');
        if (isHidden) {
            chatWindow.classList.remove('hidden');
            chatInput.focus();
        } else {
            chatWindow.classList.add('hidden');
        }
    }

    chatToggleBtn.addEventListener('click', toggleChat);
    chatCloseBtn.addEventListener('click', toggleChat);

    // Add Message to Chat UI
    function addMessage(text, sender) {
        const messageDiv = document.createElement('div');
        messageDiv.classList.add('message', sender);
        
        // Handle markdown-like line breaks if needed, currently plain text
        messageDiv.textContent = text;
        
        chatMessages.appendChild(messageDiv);
        scrollToBottom();
    }

    function addLoading() {
        const loadingDiv = document.createElement('div');
        loadingDiv.id = 'loading-indicator';
        loadingDiv.classList.add('message', 'received');
        loadingDiv.innerHTML = `
            <div class="loading-dots">
                <div></div><div></div><div></div>
            </div>
        `;
        chatMessages.appendChild(loadingDiv);
        scrollToBottom();
    }

    function removeLoading() {
        const loadingDiv = document.getElementById('loading-indicator');
        if (loadingDiv) {
            loadingDiv.remove();
        }
    }

    function scrollToBottom() {
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }

    // Send Message to n8n
    async function sendMessage() {
        const text = chatInput.value.trim();
        if (!text) return;

        // UI Updates
        addMessage(text, 'sent');
        chatInput.value = '';
        addLoading();

        try {
            const response = await fetch('https://n8n-n8n.rvjcni.easypanel.host/webhook-test/bf76e619-f737-4d2f-9b7f-96b64e1b6b8d', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    message: text,
                    sessionId: sessionId
                })
            });

            removeLoading();

            if (response.ok) {
                // Try to parse JSON response, fallback to text if not JSON
                const contentType = response.headers.get("content-type");
                if (contentType && contentType.indexOf("application/json") !== -1) {
                    const data = await response.json();
                    // Assuming the webhook returns { "output": "response text" } or similar
                    // Adjust based on actual n8n output structure
                    const reply = data.output || data.reply || data.text || JSON.stringify(data);
                    addMessage(reply, 'received');
                } else {
                    const textReply = await response.text();
                    addMessage(textReply, 'received');
                }
            } else {
                addMessage("Lo siento, hubo un error al conectar con el servidor.", 'received');
                console.error('Server error:', response.status);
            }

        } catch (error) {
            removeLoading();
            addMessage("Error de conexión. Por favor intenta más tarde.", 'received');
            console.error('Fetch error:', error);
        }
    }

    chatSendBtn.addEventListener('click', sendMessage);
    chatInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') sendMessage();
    });

    // --- FAQ Accordion Logic ---
    const faqItems = document.querySelectorAll('.faq-item');

    faqItems.forEach(item => {
        item.addEventListener('click', () => {
            // Close others
            faqItems.forEach(otherItem => {
                if (otherItem !== item) {
                    otherItem.classList.remove('active');
                }
            });
            // Toggle current
            item.classList.toggle('active');
        });
    });

    // --- Mobile Menu Toggle (Simplified) ---
    // For a real production site, you'd want a proper slide-out menu
    const mobileMenuBtn = document.querySelector('.mobile-menu-toggle');
    const navLinks = document.querySelector('.nav-links');

    if (mobileMenuBtn) {
        mobileMenuBtn.addEventListener('click', () => {
            const isHidden = window.getComputedStyle(navLinks).display === 'none';
            if (isHidden) {
                navLinks.style.display = 'flex';
                navLinks.style.flexDirection = 'column';
                navLinks.style.position = 'absolute';
                navLinks.style.top = '100%';
                navLinks.style.left = '0';
                navLinks.style.right = '0';
                navLinks.style.background = 'rgba(5, 7, 10, 0.95)';
                navLinks.style.padding = '1rem';
                navLinks.style.borderRadius = '16px';
            } else {
                navLinks.style = ''; // Reset to css defaults
            }
        });
    }
});
