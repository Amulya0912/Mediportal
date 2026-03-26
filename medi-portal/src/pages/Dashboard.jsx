import React, { useState, useEffect, useRef } from 'react';
import { Activity, AlertTriangle, ShieldAlert, Loader2, PlayCircle, PauseCircle } from 'lucide-react';

// 1. IMPORT THE LOCAL VIDEO FILE
// Since Dashboard.jsx is in 'src/pages' and video is in 'src/assets', we go up one level (..)
import video2 from '../assets/video2.mp4';

const DiseaseCard = ({ title, image, symptoms, measures, color }) => (
    <div className="bg-white/90 backdrop-blur-md rounded-2xl overflow-hidden shadow-xl border border-white/20 hover:shadow-2xl transition-all duration-300 hover:-translate-y-1 group">
        {/* Image Header */}
        <div className="relative h-48 overflow-hidden">
            <div className={`absolute inset-0 bg-gradient-to-t ${color} to-transparent opacity-60 z-10`}></div>
            <img
                src={image}
                alt={title}
                className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-700"
            />
            <h3 className="absolute bottom-4 left-4 text-2xl font-bold text-white z-20 drop-shadow-md">{title}</h3>
        </div>

        {/* Content Body */}
        <div className="p-6 space-y-4">
            {/* Symptoms Section */}
            <div>
                <h4 className="flex items-center gap-2 text-sm font-bold text-slate-500 uppercase tracking-wider mb-2">
                    <Activity size={16} className="text-red-500" /> Key Symptoms
                </h4>
                <ul className="space-y-1">
                    {symptoms.map((sym, idx) => (
                        <li key={idx} className="text-slate-700 text-sm flex items-start gap-2">
                            <span className="w-1.5 h-1.5 bg-red-400 rounded-full mt-1.5 shrink-0"></span>
                            {sym}
                        </li>
                    ))}
                </ul>
            </div>

            <div className="border-t border-slate-200 pt-4">
                <h4 className="flex items-center gap-2 text-sm font-bold text-slate-500 uppercase tracking-wider mb-2">
                    <ShieldAlert size={16} className="text-green-600" /> Immediate Measures
                </h4>
                <p className="text-slate-700 text-sm leading-relaxed font-medium bg-slate-50 p-3 rounded-lg border-l-4 border-green-500">
                    {measures}
                </p>
            </div>
        </div>
    </div>
);

const Dashboard = () => {
    const [diseases, setDiseases] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Video State
    const videoRef = useRef(null);
    const [isPlaying, setIsPlaying] = useState(true);

    // Fetch Disease Data from Backend Database
    useEffect(() => {
        const fetchDiseases = async () => {
            try {
                const response = await fetch('http://localhost:5000/api/diseases');

                if (!response.ok) {
                    throw new Error("Failed to fetch data");
                }

                const data = await response.json();
                setDiseases(data);
            } catch (err) {
                console.error("API Error:", err);
                setError("Unable to load health data. Please check connection.");
            } finally {
                setLoading(false);
            }
        };

        fetchDiseases();
    }, []);

    // Toggle Play/Pause Logic
    const togglePlay = () => {
        if (videoRef.current) {
            if (isPlaying) {
                videoRef.current.pause();
            } else {
                videoRef.current.play();
            }
            setIsPlaying(!isPlaying);
        }
    };

    return (
        <div className="relative min-h-screen pb-12">
            {/* --- FULL PAGE BACKGROUND --- */}
            <div className="fixed inset-0 z-0">
                <img
                    src="https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&q=80&w=2070"
                    alt="Medical Background"
                    className="w-full h-full object-cover opacity-40"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-slate-900/90 via-slate-900/70 to-slate-900/40"></div>
            </div>

            {/* --- CONTENT LAYER --- */}
            <div className="relative z-10 pt-12 container mx-auto px-4">

                {/* 1. HEADER SECTION */}
                <div className="mb-12 text-white text-center">
                    <h1 className="text-4xl font-bold mb-4 flex items-center justify-center gap-3">
                        <AlertTriangle className="text-yellow-400" size={40} />
                        Critical Health Awareness
                    </h1>
                    <p className="text-slate-300 max-w-2xl mx-auto text-lg leading-relaxed">
                        Early detection saves lives. Watch our featured guide below and review the critical condition cards to stay prepared for emergencies.
                    </p>
                </div>

                {/* 2. VIDEO SECTION (Interactive) */}
                <div className="flex flex-col items-center mb-24 animate-in fade-in slide-in-from-bottom-8 duration-700">
                    <div
                        className="w-full max-w-4xl aspect-video bg-black rounded-2xl overflow-hidden shadow-2xl border-4 border-white/20 relative group cursor-pointer"
                        onClick={togglePlay}
                    >
                        {/* 2. USE THE VIDEO TAG WITH IMPORTED SRC */}
                        <video
                            ref={videoRef}
                            className="w-full h-full object-cover"
                            src={video2}
                            autoPlay
                            muted // Required by browsers for autoplay
                            loop
                            playsInline
                        />

                        {/* Play/Pause Overlay Button */}
                        <div className={`absolute inset-0 flex items-center justify-center bg-black/30 transition-all duration-300 ${isPlaying ? 'opacity-0 group-hover:opacity-100' : 'opacity-100'}`}>
                            <div className="bg-white/20 backdrop-blur-md p-5 rounded-full hover:scale-110 transition-transform shadow-lg">
                                {isPlaying ? (
                                    <PauseCircle size={48} className="text-white fill-white/20" />
                                ) : (
                                    <PlayCircle size={48} className="text-white fill-white/20" />
                                )}
                            </div>
                        </div>
                    </div>

                    <div className="mt-4 flex items-center gap-2 text-slate-400 text-sm font-medium">
                        {isPlaying ? <Activity size={16} className="text-green-400 animate-pulse" /> : <PlayCircle size={16} />}
                        {/* <span>{isPlaying ? "Now Playing: First Aid Essentials" : "Paused"}</span> */}
                    </div>
                </div>

                {/* 3. CARDS GRID (Displayed after scrolling) */}
                <div className="scroll-mt-20">
                    <h2 className="text-2xl font-bold text-white mb-8 border-l-4 border-blue-500 pl-4">
                        Common Critical Conditions
                    </h2>

                    {loading ? (
                        <div className="flex justify-center items-center h-64">
                            <div className="bg-white/10 backdrop-blur-md p-6 rounded-2xl flex flex-col items-center gap-3 text-white">
                                <Loader2 size={40} className="animate-spin text-blue-400" />
                                <p>Loading Health Data...</p>
                            </div>
                        </div>
                    ) : error ? (
                        <div className="bg-red-500/20 backdrop-blur-md border border-red-500/50 p-6 rounded-xl text-center text-white">
                            <p>{error}</p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                            {diseases.map((disease) => (
                                <DiseaseCard key={disease.id} {...disease} />
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Dashboard;