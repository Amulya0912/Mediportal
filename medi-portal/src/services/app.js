import axios from 'axios';

// 🔗 Your current active Ngrok URL
const NGROK_URL = "https://968a-34-21-131-69.ngrok-free.app/api/chat";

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

/* =========================
   MODIFIED PART:
   NEW FUNCTION ADDED
   This saves analysis result directly into MongoDB history
   through backend route /api/save-analysis
   No file is stored in uploads
   ========================= */
export const saveAnalysisToHistory = async (originalFileName, mode, result) => {
    try {
        const response = await apiClient.post('/api/save-analysis', {
            originalFileName,
            mode,
            result
        });
        return response.data;
    } catch (error) {
        console.error("Save Analysis Error:", error);
        throw error;
    }
};