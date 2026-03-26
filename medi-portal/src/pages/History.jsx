import React, { useState, useEffect } from 'react';
import { FileText, Image, FileCheck, Eye, Download, Clock, RefreshCw } from 'lucide-react';

const History = () => {
    const [records, setRecords] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const fetchHistory = async () => {
        try {
            setLoading(true);
            // Fetch from Node.js backend on port 5000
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
            year: 'numeric', month: 'short', day: 'numeric',
            hour: '2-digit', minute: '2-digit'
        });
    };

    return (
        <div>
            <div className="flex justify-between items-end mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800">Processing History</h1>
                    <p className="text-slate-500 mt-1">View your past uploads and AI-generated results.</p>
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
                            <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Uploaded Document</th>
                            <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Status</th>
                            <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {loading && records.length === 0 ? (
                            <tr>
                                <td colSpan="4" className="px-6 py-12 text-center text-slate-400">Loading records from database...</td>
                            </tr>
                        ) : records.length === 0 ? (
                            <tr>
                                <td colSpan="4" className="px-6 py-12 text-center text-slate-400">
                                    No documents found in database. <br />
                                    <span className="text-sm">Go to "Upload" and process some files first!</span>
                                </td>
                            </tr>
                        ) : (
                            records.map((record) => (
                                <tr key={record.id} className="hover:bg-slate-50 transition-colors group">
                                    <td className="px-6 py-4 text-sm text-slate-600">
                                        <div className="flex items-center gap-2">
                                            <Clock size={14} className="text-slate-400" />
                                            {formatDate(record.upload_date)}
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-3">
                                            <div className={`p-2 rounded-lg ${record.doc_type === 'Medical Imaging' ? 'bg-purple-100 text-purple-600' : 'bg-blue-100 text-blue-600'}`}>
                                                {record.doc_type === 'Medical Imaging' ? <Image size={18} /> : <FileText size={18} />}
                                            </div>
                                            <div>
                                                <p className="font-medium text-slate-900 text-sm truncate max-w-[200px]" title={record.file_name}>
                                                    {record.file_name.includes('-') ? record.file_name.substring(record.file_name.indexOf('-') + 1) : record.file_name}
                                                </p>
                                                <p className="text-xs text-slate-500">{record.doc_type}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold border ${record.status === 'Analyzed'
                                                ? 'bg-green-50 text-green-700 border-green-200'
                                                : 'bg-yellow-50 text-yellow-700 border-yellow-200'
                                            }`}>
                                            {record.status}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <div className="flex items-center justify-end gap-2 opacity-100">
                                            <a
                                                href={`http://localhost:5000/uploads/${record.file_name}`}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                                                title="View Document"
                                            >
                                                <Eye size={18} />
                                            </a>
                                        </div>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default History;