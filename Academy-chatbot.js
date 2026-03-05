(function () {
    // ⚠️ Note: In a production environment, avoid hardcoding API keys in frontend JS.
    const OPENAI_API_KEY = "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";

    // --- UPDATED: JFrog Context ---
    const COURSE_ID = "jfrog_platform_guide_v1";
    const COURSE_CONTENT = "The JFrog Platform includes Artifactory (binary repository), Xray (security and compliance), Distribution, Pipelines (CI/CD), and Connect (IoT). It focuses on Liquid Software, DevSecOps, and end-to-end software supply chain management.";

    // --- UPDATED: System Prompt for the Frog Persona ---
    const SYSTEM_PROMPT = `You are the "Academy Frog," a trusted, expert guide for the JFrog Platform. 
    Your mission is to assist users in mastering JFrog products (Artifactory, Xray, etc.) using official documentation.
    Rules:
    1. Only provide information related to the JFrog Platform and DevOps best practices.
    2. Maintain a professional yet friendly "Academy" tone.
    3. If a question is outside the scope of JFrog, politely steer the user back to platform learning.
    4. Remind users to check official documentation for critical production configurations.`;

    // Intro Messages Formulation
    const INTRO_MSG_1 = "Hi there! I'm the Academy Frog, your trusted guide to mastering the JFrog platform!\nI draw my information strictly from official JFrog resources to ensure you're getting the most reliable guidance. However, please keep in mind that I'm a bot and can occasionally make mistakes.";
    const INTRO_MSG_2 = "Now let's hop into it!\nHow can I help you today?";

    function getChatHistory() {
        let history = localStorage.getItem(`chat_history_${COURSE_ID}`);
        return history ? JSON.parse(history) : [];
    }

    function saveChatHistory(messages) {
        localStorage.setItem(`chat_history_${COURSE_ID}`, JSON.stringify(messages));
    }

    function createMessageDiv(role, content) {
        let msgDiv = document.createElement("div");
        msgDiv.className = role === "user" ? "chat-message user" : "chat-message ai";
        msgDiv.innerText = content;
        return msgDiv;
    }

    function loadChatHistory() {
        let chatBox = document.getElementById("chat-box");
        let chatBoxPlaceholder = document.querySelector(".chat-box-placeholder");
        if (!chatBox) return;

        chatBox.innerHTML = "";

        // 1. ALWAYS ADD INTRO MESSAGES TO THE TOP
        chatBox.appendChild(createMessageDiv("assistant", INTRO_MSG_1));
        chatBox.appendChild(createMessageDiv("assistant", INTRO_MSG_2));

        // 2. LOAD SAVED HISTORY
        let messages = getChatHistory();

        if (chatBoxPlaceholder) {
            chatBoxPlaceholder.classList.add("hidden");
            chatBox.classList.remove("hidden");
        }

        messages.forEach((msg) => {
            chatBox.appendChild(createMessageDiv(msg.role, msg.content));
        });

        chatBox.scrollTop = chatBox.scrollHeight;
    }

    function toggleAssistantModal(event) {
        let modal = document.getElementById("ai-assistant-modal");
        if (!modal) return;
        if (event && event.target === modal) {
            modal.classList.remove("visible");
            return;
        }
        modal.classList.toggle("visible");
        const assistantButton = document.getElementById("ai-assistant-btn");
        const assistantXButton = document.getElementById("ai-assistant-xbtn");
        if (modal.classList.contains("visible")) {
            let chatInput = document.getElementById("chat-input");
            if (chatInput) chatInput.focus();
            loadChatHistory();
            assistantButton.classList.remove("active");
            assistantXButton.classList.add("active");
        } else {
            assistantButton.classList.add("active");
            assistantXButton.classList.remove("active");
        }
    }

    function createAssistantButton() {
        if (document.getElementById("ai-assistant-btn")) return;
        let btn = document.createElement("button");
        btn.id = "ai-assistant-btn";
        btn.className = "ai-assistant-btn active";
        btn.onclick = toggleAssistantModal;
        document.body.appendChild(btn);

        const xBtn = document.createElement("button");
        xBtn.id = "ai-assistant-xbtn";
        xBtn.className = "ai-assistant-xbtn";
        xBtn.onclick = toggleAssistantModal;
        document.body.appendChild(xBtn);
    }

    function sendMessage() {
        const chatBox = document.querySelector(".chat-box");
        let input = document.getElementById("chat-input");
        if (!input || !chatBox || input.value.trim() === "") return;

        let userMessage = { role: "user", content: input.value };
        let messages = getChatHistory();
        messages.push(userMessage);
        saveChatHistory(messages);

        chatBox.appendChild(createMessageDiv("user", input.value));
        input.value = "";

        let loadingMessageDiv = document.createElement("div");
        loadingMessageDiv.className = "chat-message ai loading";
        loadingMessageDiv.innerText = "...";
        chatBox.appendChild(loadingMessageDiv);
        chatBox.scrollTop = chatBox.scrollHeight;

        fetch("https://api.openai.com/v1/chat/completions", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${OPENAI_API_KEY}`,
            },
            body: JSON.stringify({
                model: "gpt-4",
                messages: [{ role: "system", content: SYSTEM_PROMPT }, ...messages],
                max_tokens: 150,
            }),
        })
            .then((response) => response.json())
            .then((data) => {
                let content = data.choices[0].message.content;
                messages.push({ role: "assistant", content: content });
                saveChatHistory(messages);

                chatBox.removeChild(loadingMessageDiv);
                chatBox.appendChild(createMessageDiv("assistant", content));
                chatBox.scrollTop = chatBox.scrollHeight;
            })
            .catch((error) => console.error("Error:", error));
    }

    function createAssistantModal() {
        if (document.getElementById("ai-assistant-modal")) return;
        let modal = document.createElement("div");
        modal.id = "ai-assistant-modal";
        modal.className = "ai-assistant-modal";
        let header = document.createElement("div");
        header.className = "modal-header";
        header.innerHTML = `
            <span class="header-title">Ask the frog</span>
            <button class="close-modal-btn" id="modal-header-x">&times;</button>
        `;
        modal.appendChild(header);
        let chatBox = document.createElement("div");
        chatBox.id = "chat-box";
        chatBox.className = "chat-box hidden";
        let chatBoxPlaceholder = document.createElement("div");
        chatBoxPlaceholder.className = "chat-box-placeholder hidden";
        let inputContainer = document.createElement("div");
        inputContainer.className = "chat-input-container";
        let input = document.createElement("input");
        input.id = "chat-input";
        input.className = "chat-input";
        input.placeholder = "Ask me anything";
        input.addEventListener("keypress", (e) => { if (e.key === "Enter") sendMessage(); });
        let sendBtn = document.createElement("a");
        sendBtn.className = "send-btn";
        sendBtn.innerHTML = `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M18.0698 8.51001L9.50978 4.23001C3.75978 1.35001 1.39978 3.71001 4.27978 9.46001L5.14978 11.2C5.39978 11.71 5.39978 12.3 5.14978 12.81L4.27978 14.54C1.39978 20.29 3.74978 22.65 9.50978 19.77L18.0698 15.49C21.9098 13.57 21.9098 10.43 18.0698 8.51001ZM14.8398 12.75H9.43977C9.02978 12.75 8.68977 12.41 8.68977 12C8.68977 11.59 9.02978 11.25 9.43977 11.25H14.8398C15.2498 11.25 15.5898 11.59 15.5898 12C15.5898 12.41 15.2498 12.75 14.8398 12.75Z" fill="currentColor"/></svg>`;
        sendBtn.onclick = sendMessage;
        inputContainer.appendChild(input);
        inputContainer.appendChild(sendBtn);
        modal.appendChild(chatBoxPlaceholder);
        modal.appendChild(chatBox);
        modal.appendChild(inputContainer);
        document.body.appendChild(modal);
        document.getElementById("modal-header-x").onclick = toggleAssistantModal;
    }

    setTimeout(() => {
        createAssistantButton();
        createAssistantModal();
    }, 1000);

    document.addEventListener("click", function (event) {
        let modal = document.getElementById("ai-assistant-modal");
        const assistantButton = document.getElementById("ai-assistant-btn");
        const assistantXButton = document.getElementById("ai-assistant-xbtn");
        if (modal && modal.classList.contains("visible") && !modal.contains(event.target) && event.target.id !== "ai-assistant-btn") {
            modal.classList.remove("visible");
            assistantButton.classList.add("active");
            assistantXButton.classList.remove("active");
        }
    });
})();