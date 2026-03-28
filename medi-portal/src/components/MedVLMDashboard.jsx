import React, { useState } from 'react';

/* =========================
   MODIFIED PART 1:
   added saveAnalysisToHistory import
   ========================= */
import { analyzeImage, sendChatMessage, saveAnalysisToHistory } from '../services/app';
import './MedVLMDashboard.css';

const MedVLMDashboard = () => {
    const [file, setFile] = useState(null);
    const [mode, setMode] = useState('XRAY');
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState(null);
    const [showRawData, setShowRawData] = useState(false);

    // Chat States
    const [chatInput, setChatInput] = useState('');
    const [chatHistory, setChatHistory] = useState([]);
    const [chatLoading, setChatLoading] = useState(false);

    const handleFileChange = (e) => {
        setFile(e.target.files[0]);
        setResult(null);
        setChatHistory([]);
    };

    /* =========================
       MODIFIED PART 2:
       after analyzeImage success,
       save result directly into MongoDB
       using /api/save-analysis
       ========================= */
    const handleAnalyze = async () => {
        if (!file) return alert("Please upload an image first.");

        setLoading(true);
        try {
            const data = await analyzeImage(file, mode);
            setResult(data);

            // Save directly into patient history in MongoDB
            await saveAnalysisToHistory(
                file.name,
                data.mode_detected || mode,
                data
            );

            // Auto-start chat with the initial AI finding
            const initialMessage = data.mode_detected === 'REPORT'
                ? data.ai_insight
                : data.visual_analysis?.clinical_description;

            setChatHistory([
                {
                    role: 'doctor',
                    text: initialMessage || "Analysis complete. How can I help you understand these results?"
                }
            ]);

            alert("Analysis completed and saved to Patient History.");
        } catch (error) {
            console.error(error);
            alert("Failed to analyze or save result. Check backend / ngrok connection.");
        }
        setLoading(false);
    };

    const handleSendMessage = async () => {
        if (!chatInput.trim() || !result) return;

        const userMsg = chatInput;
        setChatHistory(prev => [...prev, { role: 'user', text: userMsg }]);
        setChatInput('');
        setChatLoading(true);

        try {
            const chatData = await sendChatMessage(userMsg, result);
            setChatHistory(prev => [...prev, { role: 'doctor', text: chatData.doctor_reply }]);
        } catch (error) {
            setChatHistory(prev => [
                ...prev,
                { role: 'doctor', text: "Sorry, I lost connection to the server." }
            ]);
        }
        setChatLoading(false);
    };

    /* =========================
       MODIFIED PART 3:
       old browser-download JSON feature removed
       because you said you do not want file storage anymore
       ========================= */
    const handleDownloadJson = () => {
        if (!result) return;
        const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(result, null, 2));
        const downloadNode = document.createElement('a');
        downloadNode.setAttribute("href", dataStr);
        downloadNode.setAttribute("download", `patient_diagnostic_${mode}_${new Date().getTime()}.json`);
        document.body.appendChild(downloadNode);
        downloadNode.click();
        downloadNode.remove();
    };

    return (
        <div className="med-dashboard">
            <h2 className="dashboard-title">Med-VLM Clinical Intelligence System</h2>

            {/* --- 1. UPLOAD SECTION --- */}
            <div className="upload-section">
                <select
                    className="mode-select"
                    value={mode}
                    onChange={(e) => setMode(e.target.value)}
                >
                    <option value="AUTO">Auto-Detect</option>
                    <option value="XRAY">Bone X-Ray</option>
                    <option value="REPORT">Lab Report</option>
                    <option value="SKIN">Skin Lesion</option>
                </select>

                <input
                    className="file-input"
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                />

                <button
                    className="analyze-btn"
                    onClick={handleAnalyze}
                    disabled={loading || !file}
                >
                    {loading ? "⏳ AI is analyzing..." : "Run Analysis"}
                </button>
            </div>

            {/* --- 2. RESULTS & CHAT SECTION --- */}
            {result && (
                <div className="results-grid">

                    {/* LEFT: Diagnostics Display */}
                    <div className="diagnostic-panel">
                        <h3 className="panel-title">✅ Diagnostic Findings ({result.mode_detected})</h3>

                        {/* If it's a Lab Report */}
                        {result.mode_detected === 'REPORT' && result.chart_image && (
                            <img
                                className="health-chart"
                                src={result.chart_image}
                                alt="Health Chart"
                            />
                        )}

                        {/* If it's an X-Ray or Skin Image */}
                        {result.visual_analysis && (
                            <div className="visual-results">
                                <p><strong>📌 Primary Diagnosis:</strong> {result.visual_analysis.diagnosis}</p>
                                <p><strong>📊 Confidence Score:</strong> {result.visual_analysis.confidence}</p>
                                <div style={{ marginTop: '15px' }}>
                                    <strong>📝 Radiological Report:</strong>
                                    <p
                                        style={{
                                            backgroundColor: '#f1f5f9',
                                            padding: '10px',
                                            borderRadius: '6px',
                                            fontSize: '14px'
                                        }}
                                    >
                                        {result.visual_analysis.clinical_description || result.visual_analysis.analysis}
                                    </p>
                                </div>
                            </div>
                        )}

                        {/* Database JSON Tools */}
                        <div className="db-export-section">
                            <div className="export-buttons">
                                <button
                                    className="secondary-btn"
                                    onClick={() => setShowRawData(!showRawData)}
                                >
                                    {showRawData ? 'Hide Database JSON' : 'View Database JSON'}
                                </button>

                                {/* =========================
                                   MODIFIED PART 4:
                                   removed Download JSON File button
                                   since no file storage/download needed now
                                   ========================= */}
                            </div>

                            {showRawData && (
                                <div className="json-display">
                                    <pre>
                                        {JSON.stringify(
                                            result.mode_detected === 'REPORT'
                                                ? result.extracted_data
                                                : result.visual_analysis,
                                            null,
                                            2
                                        )}
                                    </pre>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* RIGHT: Virtual Doctor Chat */}
                    <div className="chat-panel">
                        <div className="chat-header">
                            <span>👨‍⚕️</span> Virtual Orthopedic Surgeon
                        </div>

                        <div className="chat-messages">
                            {chatHistory.map((msg, idx) => (
                                <div key={idx} className={`message-wrapper ${msg.role}`}>
                                    <div className={`bubble ${msg.role}`}>
                                        {msg.text}
                                    </div>
                                </div>
                            ))}
                            {chatLoading && (
                                <div className="typing-indicator">Doctor is typing...</div>
                            )}
                        </div>

                        <div className="chat-input-area">
                            <input
                                className="chat-input"
                                type="text"
                                value={chatInput}
                                onChange={(e) => setChatInput(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                                placeholder="Ask about first aid, recovery time..."
                            />
                            <button
                                className="send-btn"
                                onClick={handleSendMessage}
                                disabled={chatLoading}
                            >
                                Send
                            </button>
                        </div>
                    </div>

                </div>
            )}
        </div>
    );
};

export default MedVLMDashboard;