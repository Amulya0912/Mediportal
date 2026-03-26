import React, { useState, useRef, useEffect } from 'react';
import { MessageCircle, X, Send, Minus, Maximize2, Minimize2, Loader2, Sparkles } from 'lucide-react';

const ChatWidget = () => {
    // --- STATE MANAGEMENT ---
    const [isOpen, setIsOpen] = useState(false);
    const [isMaximized, setIsMaximized] = useState(false);
    const [isMinimized, setIsMinimized] = useState(false);
    const [input, setInput] = useState("");
    const [isLoading, setIsLoading] = useState(false);

    // Initial Message
    const [messages, setMessages] = useState([
        { type: 'bot', text: 'Hello! I am your AI medical assistant powered by Gemini. Ask me about symptoms, reports, or general health tips.' }
    ]);

    const messagesEndRef = useRef(null);

    // --- AUTO SCROLL TO BOTTOM ---
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages, isOpen, isMinimized, isMaximized]);

    // --- GEMINI API INTEGRATION ---
    const handleSend = async () => {
        if (!input.trim()) return;

        const userMessage = input;
        setInput(""); // Clear input immediately
        setMessages(prev => [...prev, { type: 'user', text: userMessage }]); // Add user msg
        setIsLoading(true);

        try {
            // The environment will inject the key automatically at runtime.
            const apiKey = "";

            const response = await fetch(
                `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-09-2025:generateContent?key=${apiKey}`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({
                        contents: [{ parts: [{ text: userMessage }] }],
                    }),
                }
            );

            const data = await response.json();

            if (data.error) {
                throw new Error(data.error.message);
            }

            const botResponse = data.candidates?.[0]?.content?.parts?.[0]?.text || "I'm sorry, I couldn't understand that.";

            setMessages(prev => [...prev, { type: 'bot', text: botResponse }]);

        } catch (error) {
            console.error("Gemini API Error:", error);
            setMessages(prev => [...prev, { type: 'bot', text: "I'm having trouble connecting to the AI server right now. Please try again." }]);
        } finally {
            setIsLoading(false);
        }
    };

    // --- WINDOW CONTROLS ---
    const toggleOpen = () => {
        setIsOpen(true);
        setIsMinimized(false);
    };

    const toggleMinimize = (e) => {
        e?.stopPropagation(); // Prevent triggering other clicks
        setIsMinimized(!isMinimized);
    };

    const toggleMaximize = (e) => {
        e?.stopPropagation();
        setIsMaximized(!isMaximized);
    };

    const closeChat = (e) => {
        e?.stopPropagation();
        setIsOpen(false);
        setIsMaximized(false);
        setIsMinimized(false);
    };

    // --- DYNAMIC STYLES ---
    // Calculates classes based on state (minimized/maximized)
    const containerClasses = `fixed z-[100] transition-all duration-300 shadow-2xl rounded-t-xl overflow-hidden flex flex-col bg-white border border-slate-200
        ${isMaximized
            ? 'bottom-0 right-0 w-full h-full md:w-[600px] md:h-[80vh] md:right-8 md:rounded-xl' // Maximized Style
            : 'bottom-0 right-8 w-80' // Default Style
        }
        ${isMinimized ? 'h-14 rounded-xl' : isMaximized ? 'h-[80vh]' : 'h-[500px]'} 
    `;

    // --- RENDER: CLOSED STATE ---
    if (!isOpen) {
        return (
            <button
                onClick={toggleOpen}
                className="fixed bottom-8 right-8 z-50 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white p-4 rounded-full shadow-lg shadow-blue-500/30 transition-all hover:scale-110 flex items-center gap-2 group"
            >
                <Sparkles size={24} className="group-hover:animate-spin-slow" />
                <span className="font-bold pr-2">Ask AI Assistant</span>
            </button>
        );
    }

    // --- RENDER: OPEN STATE ---
    return (
        <div className={containerClasses}>
            {/* 1. Header Bar with Controls */}
            <div
                className="bg-gradient-to-r from-blue-600 to-indigo-600 p-3 flex justify-between items-center text-white cursor-pointer select-none"
                onClick={toggleMinimize}
            >
                <div className="flex items-center gap-2 font-semibold">
                    <Sparkles size={18} />
                    <span>MediPortal Assistant</span>
                </div>

                {/* Control Buttons */}
                <div className="flex items-center gap-1">
                    <button
                        onClick={toggleMinimize}
                        className="p-1.5 hover:bg-white/20 rounded-lg transition-colors"
                        title={isMinimized ? "Restore" : "Minimize"}
                    >
                        <Minus size={16} />
                    </button>

                    {!isMinimized && (
                        <button
                            onClick={toggleMaximize}
                            className="p-1.5 hover:bg-white/20 rounded-lg transition-colors"
                            title={isMaximized ? "Restore Down" : "Maximize"}
                        >
                            {isMaximized ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
                        </button>
                    )}

                    <button
                        onClick={closeChat}
                        className="p-1.5 hover:bg-red-500 rounded-lg transition-colors"
                        title="Close Chat"
                    >
                        <X size={16} />
                    </button>
                </div>
            </div>

            {/* 2. Chat Body (Hidden when minimized) */}
            {!isMinimized && (
                <>
                    <div className="flex-1 p-4 overflow-y-auto bg-slate-50 space-y-4">
                        {messages.map((msg, idx) => (
                            <div key={idx} className={`flex ${msg.type === 'user' ? 'justify-end' : 'justify-start'}`}>
                                <div className={`max-w-[85%] p-3 rounded-2xl text-sm leading-relaxed shadow-sm ${msg.type === 'user'
                                        ? 'bg-blue-600 text-white rounded-br-none'
                                        : 'bg-white border border-slate-200 text-slate-800 rounded-bl-none'
                                    }`}>
                                    {/* Handle line breaks in bot responses */}
                                    {msg.text.split('\n').map((line, i) => (
                                        <p key={i} className={i > 0 ? 'mt-2' : ''}>{line}</p>
                                    ))}
                                </div>
                            </div>
                        ))}

                        {/* Typing Indicator */}
                        {isLoading && (
                            <div className="flex justify-start">
                                <div className="bg-white border border-slate-200 p-3 rounded-2xl rounded-bl-none shadow-sm flex items-center gap-2 text-slate-500 text-sm">
                                    <Loader2 size={16} className="animate-spin text-blue-600" />
                                    <span>Thinking...</span>
                                </div>
                            </div>
                        )}
                        <div ref={messagesEndRef} />
                    </div>

                    {/* 3. Input Footer */}
                    <div className="p-3 bg-white border-t border-slate-100 flex gap-2">
                        <input
                            type="text"
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                            placeholder="Type your health query..."
                            className="flex-1 px-4 py-2 bg-slate-100 border-transparent focus:bg-white border focus:border-blue-500 rounded-full text-sm outline-none transition-all"
                            disabled={isLoading}
                        />
                        <button
                            onClick={handleSend}
                            disabled={isLoading || !input.trim()}
                            className="p-2 bg-blue-600 text-white rounded-full hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-md"
                        >
                            <Send size={18} />
                        </button>
                    </div>
                </>
            )}
        </div>
    );
};

export default ChatWidget;