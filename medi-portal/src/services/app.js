import axios from 'axios';

// 🔗 Your current active Ngrok URL
const NGROK_URL = "https://8d4d-34-125-63-64.ngrok-free.app";

const apiClient = axios.create({
    baseURL: NGROK_URL,
    headers: {
        // ⚠️ CRITICAL: Bypasses Ngrok's free-tier warning page so React gets JSON
        "ngrok-skip-browser-warning": "true"
    }
});

// 1. Send Image for Analysis
export const analyzeImage = async (file, mode) => {
    const formData = new FormData();
    formData.append('image', file);
    formData.append('mode', mode);

    try {
        const response = await apiClient.post('/api/analyze', formData, {
            headers: { 'Content-Type': 'multipart/form-data' }
        });
        return response.data;
    } catch (error) {
        console.error("Analysis Error:", error);
        throw error;
    }
};

// 2. Send Chat Message with Medical Context
export const sendChatMessage = async (message, context) => {
    try {
        const response = await apiClient.post('/api/chat', {
            message: message,
            context: context // Passes the fracture data back as memory
        });
        return response.data;
    } catch (error) {
        console.error("Chat Error:", error);
        throw error;
    }
};