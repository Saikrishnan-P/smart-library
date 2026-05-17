import { createContext, useContext, useState } from "react";

const AIContext = createContext();

export function AIProvider({ children }) {
  const [aiChat, setAiChat] = useState([]);
  const [aiLoading, setAiLoading] = useState(false);

  async function sendAiMessage(message, systemPrompt) {
    setAiLoading(true);
    try {
      const apiKey = import.meta.env.VITE_GROQ_API_KEY || "";
      if (!apiKey) {
        setAiChat(prev => [...prev, {role:"user",text:message}, {role:"assistant",text:"⚠️ API key missing. Please add VITE_GROQ_API_KEY to your .env file and restart the dev server."}]);
        setAiLoading(false);
        return;
      }

      const system = systemPrompt || "You are a helpful library assistant. Help users find books, manage reservations, and discover new reads.";

      const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${apiKey}`
        },
        body: JSON.stringify({
          model: "llama-3.1-8b-instant",
          max_tokens: 1000,
          messages: [
            { role: "system", content: system },
            ...aiChat.map(m => ({ role: m.role === "assistant" ? "assistant" : "user", content: m.text })),
            { role: "user", content: message }
          ]
        })
      });

      const data = await res.json();
      if (!res.ok) {
        const errMsg = data?.error?.message || `API error ${res.status}`;
        setAiChat(prev => [...prev, {role:"user",text:message}, {role:"assistant",text:`⚠️ ${errMsg}`}]);
      } else {
        const reply = data.choices?.[0]?.message?.content || "No response received.";
        setAiChat(prev => [...prev, {role:"user",text:message}, {role:"assistant",text:reply}]);
      }
    } catch(err) {
      setAiChat(prev => [...prev, {role:"user",text:message}, {role:"assistant",text:`⚠️ Connection error: ${err.message}`}]);
    }
    setAiLoading(false);
  }

  function clearChat() { setAiChat([]); }

  return (
    <AIContext.Provider value={{ aiChat, aiLoading, sendAiMessage, clearChat }}>
      {children}
    </AIContext.Provider>
  );
}

export function useAI() { return useContext(AIContext); }
