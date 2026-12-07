
const chatMessages = document.getElementById("chatMessages");
const chatForm = document.getElementById("chatForm");
const userMessage = document.getElementById("userMessage");

function addMessage(message, sender) {
    const row = document.createElement("div");
    row.className = "chat-message " +
        (sender === "user" ? "user-message" : "assistant-message");

    const avatar = document.createElement("span");
    avatar.className = "message-avatar";
    avatar.textContent = sender === "user" ? "👤" : "🤖";

    const content = document.createElement("div");
    content.className = "message-content";
    content.textContent = message;

    row.append(avatar, content);
    chatMessages.appendChild(row);

    chatMessages.scrollTop = chatMessages.scrollHeight;
}

function getSampleResponse(message) {
    const text = message.toLowerCase();

    if (text.includes("bfs") || text.includes("breadth first")) {
        return "BFS stands for Breadth First Search. It explores a graph level by level using a queue. First, visit the starting vertex, then visit all its unvisited neighbours before moving to the next level.";
    }

    if (text.includes("dfs") || text.includes("depth first")) {
        return "DFS stands for Depth First Search. It explores one path as deeply as possible before backtracking. It commonly uses a stack or recursion.";
    }

    if (text.includes("revision") || text.includes("study plan")) {
        return "Here is a simple revision plan:\n\n1. List all your subjects.\n2. Divide each subject into small topics.\n3. Study difficult topics first.\n4. Practise questions after each topic.\n5. Review what you learned at the end of the day.\n\nRemember to include breaks!";
    }

    if (text.includes("question") || text.includes("quiz") || text.includes("practice")) {
        return "Here are three general study practice questions:\n\n1. Explain an important concept from your current subject.\n2. Give one real-world example of that concept.\n3. Compare it with another related concept.\n\nTell me your subject and topic for more relevant practice questions.";
    }

    if (text.includes("tip") || text.includes("focus")) {
        return "Try these study tips:\n\n1. Keep your phone away while studying.\n2. Set one small goal per session.\n3. Use active recall instead of only rereading.\n4. Practise questions regularly.\n5. Take short breaks and get enough rest.";
    }

    if (text.includes("hello") || text.includes("hi")) {
        return "Hello! Welcome to StudyMate. Tell me what subject or topic you are studying today.";
    }

    return "Thanks for your question! This is currently a preview version of the StudyMate assistant. A live AI connection will be added later so I can give detailed answers about your specific topic. Try the quick study tools above in the meantime.";
}

function sendMessage(message) {
    const cleanedMessage = message.trim();

    if (!cleanedMessage) return;

    addMessage(cleanedMessage, "user");

    const response = getSampleResponse(cleanedMessage);

    addMessage(response, "assistant");
}

chatForm.addEventListener("submit", function(event) {
    event.preventDefault();

    sendMessage(userMessage.value);
    userMessage.value = "";
    userMessage.focus();
});

document.querySelectorAll(".assistant-tool").forEach(button => {
    button.addEventListener("click", () => {
        const prompt = button.dataset.prompt;
        userMessage.value = prompt;
        userMessage.focus();
    });
});

document.getElementById("clearChat").addEventListener("click", () => {
    chatMessages.replaceChildren();

    addMessage(
        "Chat cleared! What would you like to study now?",
        "assistant"
    );
});
