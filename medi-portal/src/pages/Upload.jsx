import React, { useState, useEffect } from 'react';
// Removed useNavigate since we are no longer redirecting
import { FileText, Image, CheckCircle, AlertCircle, X, Clock, Trash2, ArrowRight } from 'lucide-react';

const UploadBox = ({ title, desc, icon: Icon, acceptedTypes, color, onUpload }) => (
    <div className="bg-white p-8 rounded-xl shadow-sm border-2 border-dashed border-slate-300 hover:border-blue-500 transition-colors cursor-pointer group flex flex-col items-center text-center relative overflow-hidden">
        <div className={`w-16 h-16 ${color} rounded-full flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
            <Icon size={32} />
        </div>
        <h3 className="text-lg font-semibold text-slate-800">{title}</h3>
        <p className="text-slate-500 text-sm mt-2 mb-6">{desc}</p>

        <label className="relative cursor-pointer z-10">
            <span className="bg-slate-900 text-white px-6 py-2 rounded-lg text-sm font-medium hover:bg-slate-800 transition-colors shadow-lg">
                Choose File
            </span>
            <input
                type="file"
                className="hidden"
                accept={acceptedTypes}
                onChange={onUpload}
            />
        </label>
    </div>
);

const Upload = () => {
    // Removed navigate hook
    const [uploadedFiles, setUploadedFiles] = useState([]);
    const [toast, setToast] = useState(null);
    const [isProcessing, setIsProcessing] = useState(false);

    useEffect(() => {
        if (toast) {
            const timer = setTimeout(() => setToast(null), 3000);
            return () => clearTimeout(timer);
        }
    }, [toast]);

    const handleUpload = (e, type) => {
        const file = e.target.files[0];
        if (file) {
            const newFile = {
                id: Date.now(),
                name: file.name,
                type: type,
                size: (file.size / 1024).toFixed(2) + ' KB',
                time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                fileObject: file
            };

            setUploadedFiles(prev => [newFile, ...prev]);
            setToast({ message: `${file.name} uploaded successfully!`, type: 'success' });
            e.target.value = null;
        }
    };

    const removeFile = (id) => {
        setUploadedFiles(prev => prev.filter(f => f.id !== id));
    };

    const handleProcess = async () => {
        if (uploadedFiles.length === 0) {
            setToast({ message: "Please upload at least one document to proceed.", type: 'error' });
            return;
        }

        setIsProcessing(true);

        try {
            const formData = new FormData();
            uploadedFiles.forEach((file) => {
                formData.append('documents', file.fileObject);
                formData.append('types', file.type);
            });

            const response = await fetch('http://localhost:5000/api/process', {
                method: 'POST',
                body: formData,
            });

            if (response.ok) {
                // Success: Show message, clear list, but STAY on this page
                setToast({ message: "Documents processed and saved to database!", type: 'success' });
                setUploadedFiles([]);
            } else {
                throw new Error('Server responded with an error');
            }
        } catch (error) {
            console.error("Upload Error:", error);
            setToast({ message: "Failed to connect to backend. Is 'node server.js' running?", type: 'error' });
        } finally {
            setIsProcessing(false);
        }
    };

    return (
        <div className="relative min-h-[calc(100vh-theme(spacing.32))] flex flex-col">
            {toast && (
                <div className="fixed top-24 right-8 z-[100] animate-in slide-in-from-right fade-in duration-300">
                    <div className={`px-6 py-4 rounded-lg shadow-2xl flex items-center gap-4 border-l-4 ${toast.type === 'error' ? 'bg-red-900 text-white border-red-500' : 'bg-slate-800 text-white border-green-500'}`}>
                        <div className={`p-2 rounded-full ${toast.type === 'error' ? 'bg-red-500/20' : 'bg-green-500/20'}`}>
                            {toast.type === 'error' ? <AlertCircle className="text-red-400" size={20} /> : <CheckCircle className="text-green-400" size={20} />}
                        </div>
                        <div>
                            <h4 className="font-bold text-sm">{toast.type === 'error' ? 'Action Required' : 'Success'}</h4>
                            <p className="text-xs text-slate-300 mt-0.5">{toast.message}</p>
                        </div>
                        <button onClick={() => setToast(null)} className="ml-2 text-slate-400 hover:text-white transition-colors">
                            <X size={16} />
                        </button>
                    </div>
                </div>
            )}

            <h1 className="text-2xl font-bold text-slate-800 mb-2">Upload Documents</h1>
            <p className="text-slate-500 mb-8">Securely upload patient records and medical imaging.</p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
                <UploadBox
                    title="Clinical Reports"
                    desc="Upload PDF, DOCX, or TXT files."
                    icon={FileText}
                    acceptedTypes=".pdf,.doc,.docx,.txt"
                    color="bg-blue-50 text-blue-600"
                    onUpload={(e) => handleUpload(e, 'Clinical Report')}
                />
                <UploadBox
                    title="Medical Imaging"
                    desc="Upload X-Rays, MRIs (JPG, PNG, DICOM)."
                    icon={Image}
                    acceptedTypes="image/*,.dcm"
                    color="bg-purple-50 text-purple-600"
                    onUpload={(e) => handleUpload(e, 'Medical Imaging')}
                />
            </div>

            {uploadedFiles.length > 0 && (
                <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden animate-in slide-in-from-bottom-4 fade-in duration-500 mb-24">
                    <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                        <div className="flex items-center gap-2">
                            <h3 className="font-bold text-slate-800">Session Uploads</h3>
                            <span className="text-xs font-bold bg-blue-100 text-blue-700 px-2.5 py-0.5 rounded-full">
                                {uploadedFiles.length} New
                            </span>
                        </div>
                        <p className="text-xs text-slate-400">Files are processed securely</p>
                    </div>

                    <div className="divide-y divide-slate-100 max-h-60 overflow-y-auto">
                        {uploadedFiles.map((file) => (
                            <div key={file.id} className="p-4 flex items-center justify-between hover:bg-slate-50 transition-colors group">
                                <div className="flex items-center gap-4">
                                    <div className={`p-3 rounded-lg ${file.type === 'Medical Imaging' ? 'bg-purple-100 text-purple-600' : 'bg-blue-100 text-blue-600'}`}>
                                        {file.type === 'Medical Imaging' ? <Image size={20} /> : <FileText size={20} />}
                                    </div>
                                    <div>
                                        <p className="font-semibold text-slate-800 text-sm">{file.name}</p>
                                        <div className="flex items-center gap-2 text-xs text-slate-500 mt-0.5">
                                            <span>{file.type}</span>
                                            <span className="w-1 h-1 bg-slate-300 rounded-full"></span>
                                            <span>{file.size}</span>
                                        </div>
                                    </div>
                                </div>
                                <div className="flex items-center gap-4">
                                    <div className="flex items-center gap-1.5 text-xs text-slate-400 bg-slate-100 px-2 py-1 rounded-md">
                                        <Clock size={12} />
                                        <span>{file.time}</span>
                                    </div>
                                    <button
                                        onClick={() => removeFile(file.id)}
                                        className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors opacity-0 group-hover:opacity-100"
                                        title="Remove from list"
                                    >
                                        <Trash2 size={16} />
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            <div className="mt-auto pt-8 pb-4">
                <button
                    onClick={handleProcess}
                    disabled={isProcessing}
                    className={`w-full py-4 rounded-xl font-bold text-lg shadow-lg flex items-center justify-center gap-3 transition-all transform active:scale-[0.99]
                        ${uploadedFiles.length > 0
                            ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:shadow-blue-500/25'
                            : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                        }`}
                >
                    {isProcessing ? <>Processing...</> : <>Process Documents <ArrowRight size={20} /></>}
                </button>
                {uploadedFiles.length === 0 && (
                    <p className="text-center text-xs text-slate-400 mt-3">
                        * Upload at least one document to enable processing
                    </p>
                )}
            </div>
        </div>
    );
};

export default Upload;