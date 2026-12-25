import { useState } from "react";
import AiService from "../../services/AiService";
import "./newsbot.css";

const QUICK_PROMPTS = ["Top stories", "Positive news", "Feed summary"];

function NewsBot({ articles = [] }) {
    const [open, setOpen] = useState(false);
    const [input, setInput] = useState("");
    const [thinking, setThinking] = useState(false);
    const [messages, setMessages] = useState([
        {
            role: "bot",
            text: "Hi! Ask for top stories, positive news, a topic keyword, or paste 60+ chars to summarize with AI."
        }
    ]);

    const addMessage = (role, text) => {
        setMessages((prev) => [...prev, { role, text }]);
    };

    const buildLocalReply = (query) => {
        const q = query.toLowerCase();

        if (!articles.length) {
            return "No articles are loaded right now. Try refreshing the feed first.";
        }

        if (q.includes("top") || q.includes("latest") || q.includes("headline")) {
            return (
                "Here are the top stories:\n" +
                articles
                    .slice(0, 3)
                    .map((a, i) => `${i + 1}. ${a.title} (${a.source})`)
                    .join("\n")
            );
        }

        if (q.includes("positive") || q.includes("negative") || q.includes("neutral")) {
            const target = q.includes("positive")
                ? "positive"
                : q.includes("negative")
                ? "negative"
                : "neutral";
            const matches = articles.filter((a) =>
                a.sentiment?.toLowerCase().includes(target)
            );
            if (!matches.length) {
                return `No ${target} articles found in your current feed.`;
            }
            return (
                `Found ${matches.length} ${target} article(s):\n` +
                matches
                    .slice(0, 3)
                    .map((a, i) => `${i + 1}. ${a.title}`)
                    .join("\n")
            );
        }

        if (q.includes("summary") || q.includes("stats") || q.includes("how many")) {
            const counts = {};
            articles.forEach((a) => {
                const cat = a.category || "General";
                counts[cat] = (counts[cat] || 0) + 1;
            });
            const breakdown = Object.entries(counts)
                .map(([cat, count]) => `• ${cat}: ${count}`)
                .join("\n");
            return `You currently have ${articles.length} articles loaded:\n${breakdown}`;
        }

        const matched = articles.filter(
            (a) =>
                a.title?.toLowerCase().includes(q) ||
                a.category?.toLowerCase().includes(q) ||
                a.keywords?.toLowerCase().includes(q) ||
                a.description?.toLowerCase().includes(q)
        );

        if (matched.length > 0) {
            return (
                `Found ${matched.length} matching article(s):\n` +
                matched
                    .slice(0, 3)
                    .map((a, i) => `${i + 1}. ${a.title} (${a.category})`)
                    .join("\n")
            );
        }

        return `No matches for "${query}". Try "Top stories", "Positive news", "Feed summary", or paste longer text to summarize.`;
    };

    const handleSend = async (rawText) => {
        const text = (rawText ?? input).trim();
        if (!text || thinking) return;

        addMessage("user", text);
        setInput("");

        if (text.length >= 60) {
            try {
                setThinking(true);
                const res = await AiService.summarize(text);
                addMessage("bot", res.data || "No summary returned.");
            } catch {
                addMessage("bot", "Couldn't reach the AI summarizer right now.");
            } finally {
                setThinking(false);
            }
            return;
        }

        addMessage("bot", buildLocalReply(text));
    };

    return (
        <div className="newsbot-wrapper">
            {open && (
                <div className="newsbot-panel">
                    <div className="newsbot-header">
                        <span>🤖 AI News Bot</span>
                        <button
                            className="newsbot-close"
                            onClick={() => setOpen(false)}
                            aria-label="Close bot"
                        >
                            ✕
                        </button>
                    </div>

                    <div className="newsbot-messages">
                        {messages.map((msg, i) => (
                            <div key={i} className={`newsbot-msg ${msg.role}`}>
                                {msg.text}
                            </div>
                        ))}
                        {thinking && (
                            <div className="newsbot-msg bot">Thinking...</div>
                        )}
                    </div>

                    <div className="newsbot-chips">
                        {QUICK_PROMPTS.map((prompt) => (
                            <button
                                key={prompt}
                                onClick={() => handleSend(prompt)}
                            >
                                {prompt}
                            </button>
                        ))}
                    </div>

                    <form
                        className="newsbot-input-row"
                        onSubmit={(e) => {
                            e.preventDefault();
                            handleSend();
                        }}
                    >
                        <input
                            type="text"
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            placeholder="Ask or paste text to summarize..."
                        />
                        <button type="submit" disabled={thinking}>
                            Send
                        </button>
                    </form>
                </div>
            )}

            <button
                className="newsbot-toggle"
                onClick={() => setOpen((prev) => !prev)}
            >
                {open ? "✕" : "🤖 Ask Bot"}
            </button>
        </div>
    );
}

export default NewsBot;