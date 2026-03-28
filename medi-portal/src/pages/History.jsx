import React, { useState, useEffect } from 'react';
import { FileText, Image, Eye, Clock, RefreshCw, X } from 'lucide-react';

const History = () => {
    const [records, setRecords] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    /* =========================
       MODIFIED PART 1:
       added state for modal/popup
       ========================= */
    const [selectedRecord, setSelectedRecord] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState(false);

    const fetchHistory = async () => {
        try {
            setLoading(true);
            const response = await fetch('http://localhost:5000/api/documents');
            if (!response.ok) {
                throw new Error('Failed to connect to backend');
            }
            const data = await response.json();
            setRecords(data);
            setError(null);
        } catch (err) {
            console.error("Fetch error:", err);
            setError("Could not load history. Ensure your Backend (node server.js) is running.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchHistory();
    }, []);

    const formatDate = (sqlDate) => {
        if (!sqlDate) return 'Just now';
        return new Date(sqlDate).toLocaleString([], {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    /* =========================
       MODIFIED PART 2:
       new function to open DB-stored analysis_result
       instead of opening /uploads/file
       ========================= */
    const handleViewRecord = (record) => {
        try {
            const parsedResult =
                typeof record.analysis_result === 'string'
                    ? JSON.parse(record.analysis_result)
                    : record.analysis_result;

            setSelectedRecord({
                ...record,
                parsedResult
            });
            setIsModalOpen(true);
        } catch (err) {
            console.error('Error parsing analysis result:', err);
            alert('Could not open analysis result.');
        }
    };

    /* =========================
       MODIFIED PART 3:
       helper to close modal
       ========================= */
    const closeModal = () => {
        setIsModalOpen(false);
        setSelectedRecord(null);
    };

    /* =========================
       MODIFIED PART 4:
       slightly improved icon style for different doc types
       ========================= */
    const getDocIcon = (docType) => {
        if (docType === 'Medical Imaging' || docType === 'Skin Lesion') {
            return <Image size={18} />;
        }
        return <FileText size={18} />;
    };

    const getDocIconStyle = (docType) => {
        if (docType === 'Medical Imaging') {
            return 'bg-purple-100 text-purple-600';
        }
        if (docType === 'Skin Lesion') {
            return 'bg-pink-100 text-pink-600';
        }
        return 'bg-blue-100 text-blue-600';
    };

    return (
        <div>
            <div className="flex justify-between items-end mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800">Processing History</h1>
                    <p className="text-slate-500 mt-1">View your past analysis records and AI-generated results.</p>
                </div>
                <button
                    onClick={fetchHistory}
                    className="flex items-center gap-2 text-sm font-medium text-blue-600 hover:bg-blue-50 px-3 py-2 rounded-lg transition-colors"
                >
                    <RefreshCw size={16} className={loading ? "animate-spin" : ""} /> Refresh
                </button>
            </div>

            {error && (
                <div className="bg-red-50 text-red-600 p-4 rounded-lg mb-6 border border-red-200">
                    <strong>Connection Error:</strong> {error}
                </div>
            )}

            <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden min-h-[300px]">
                <table className="w-full text-left">
                    <thead className="bg-slate-50 border-b border-slate-200">
                        <tr>
                            <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Date & Time</th>
                            <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Document</th>
                            <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Status</th>
                            <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-right">Actions</th>
                        </tr>
                    </thead>

                    <tbody className="divide-y divide-slate-100">
                        {loading && records.length === 0 ? (
                            <tr>
                                <td colSpan="4" className="px-6 py-12 text-center text-slate-400">
                                    Loading records from database...
                                </td>
                            </tr>
                        ) : records.length === 0 ? (
                            <tr>
                                <td colSpan="4" className="px-6 py-12 text-center text-slate-400">
                                    No documents found in database. <br />
                                    <span className="text-sm">Go to analysis page and process some files first!</span>
                                </td>
                            </tr>
                        ) : (
                            records.map((record) => (
                                /* =========================
                                   MODIFIED PART 5:
                                   key changed from record.id to record._id
                                   ========================= */
                                <tr key={record._id} className="hover:bg-slate-50 transition-colors group">
                                    <td className="px-6 py-4 text-sm text-slate-600">
                                        <div className="flex items-center gap-2">
                                            <Clock size={14} className="text-slate-400" />
                                            {formatDate(record.upload_date)}
                                        </div>
                                    </td>

                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-3">
                                            <div className={`p-2 rounded-lg ${getDocIconStyle(record.doc_type)}`}>
                                                {getDocIcon(record.doc_type)}
                                            </div>
                                            <div>
                                                <p
                                                    className="font-medium text-slate-900 text-sm truncate max-w-[220px]"
                                                    title={record.file_name}
                                                >
                                                    {record.file_name}
                                                </p>
                                                <p className="text-xs text-slate-500">{record.doc_type}</p>
                                            </div>
                                        </div>
                                    </td>

                                    <td className="px-6 py-4">
                                        <span
                                            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold border ${record.status === 'Analyzed'
                                                    ? 'bg-green-50 text-green-700 border-green-200'
                                                    : 'bg-yellow-50 text-yellow-700 border-yellow-200'
                                                }`}
                                        >
                                            {record.status}
                                        </span>
                                    </td>

                                    <td className="px-6 py-4 text-right">
                                        <div className="flex items-center justify-end gap-2 opacity-100">
                                            {/* =========================
                                               MODIFIED PART 6:
                                               removed old /uploads link
                                               now Eye button opens modal
                                               ========================= */}
                                            <button
                                                onClick={() => handleViewRecord(record)}
                                                className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                                                title="View Analysis"
                                            >
                                                <Eye size={18} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            {/* =========================
               MODIFIED PART 7:
               modal to show analysis_result from MongoDB
               ========================= */}
            {isModalOpen && selectedRecord && (
                <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
                    <div className="bg-white w-full max-w-4xl rounded-2xl shadow-2xl border border-slate-200 overflow-hidden">
                        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
                            <div>
                                <h2 className="text-lg font-bold text-slate-800">Analysis Details</h2>
                                <p className="text-sm text-slate-500 mt-1">
                                    {selectedRecord.file_name} • {selectedRecord.doc_type}
                                </p>
                            </div>
                            <button
                                onClick={closeModal}
                                className="p-2 rounded-lg hover:bg-slate-100 text-slate-500"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <div className="p-6 max-h-[70vh] overflow-y-auto">
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                                <div className="bg-slate-50 rounded-xl p-4 border border-slate-200">
                                    <p className="text-xs text-slate-500 uppercase font-semibold">Document</p>
                                    <p className="text-sm font-medium text-slate-800 mt-1 break-words">
                                        {selectedRecord.file_name}
                                    </p>
                                </div>

                                <div className="bg-slate-50 rounded-xl p-4 border border-slate-200">
                                    <p className="text-xs text-slate-500 uppercase font-semibold">Type</p>
                                    <p className="text-sm font-medium text-slate-800 mt-1">
                                        {selectedRecord.doc_type}
                                    </p>
                                </div>

                                <div className="bg-slate-50 rounded-xl p-4 border border-slate-200">
                                    <p className="text-xs text-slate-500 uppercase font-semibold">Date</p>
                                    <p className="text-sm font-medium text-slate-800 mt-1">
                                        {formatDate(selectedRecord.upload_date)}
                                    </p>
                                </div>
                            </div>

                            <div className="bg-slate-900 rounded-xl p-4 overflow-auto">
                                <pre className="text-sm text-green-200 whitespace-pre-wrap break-words">
                                    {JSON.stringify(selectedRecord.parsedResult, null, 2)}
                                </pre>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default History;