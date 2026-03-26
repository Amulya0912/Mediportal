import React from 'react';
import ChatWidget from '../components/ChatWidget'; // Import ChatWidget

const Landing = ({ onOpenAuth }) => {
    return (
        <div className="relative w-full h-screen overflow-hidden bg-slate-900">

            {/* 1. Background Image */}
            <div className="absolute inset-0 z-0">
                <img
                    // --- IMAGE OPTIONS (Uncomment one to use) ---

                    // OPTION 1: High-Tech Digital DNA (Best for AI/Tech feel)
                    // src="https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&q=80&w=2070"

                    // OPTION 2: Professional Doctor with Tablet (Best for "Human/Trust" feel)
                    // src="https://images.unsplash.com/photo-1576091160550-2187d800162a?auto=format&fit=crop&q=80&w=2070"

                    // OPTION 3: Futuristic Blue Lab/Data (Best for "Science/Clean" feel)
                    // src="https://images.unsplash.com/photo-1581093458891-2f6a7ca52303?auto=format&fit=crop&q=80&w=2070"

                    // Currently Active: Option 1
                    src="https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&q=80&w=2070"

                    alt="Medical Background"
                    className="w-full h-full object-cover opacity-50"
                />
                {/* Darker gradient overlay to make text pop against the complex background */}
                <div className="absolute inset-0 bg-gradient-to-r from-slate-900/95 via-slate-900/60 to-slate-900/30"></div>
            </div>

            {/* 3. Call to Action */}
            <div className="absolute bottom-32 left-12 z-20 max-w-2xl">
                <h1 className="text-5xl font-bold text-white mb-6 leading-tight drop-shadow-lg">
                    Personal Medical <br />
                    <span className="text-blue-400">Document Processor</span>
                </h1>
                <p className="text-xl text-slate-300 mb-8 border-l-4 border-blue-500 pl-4">
                    Securely store your history, analyze reports with AI, and keep track of your health journey in one place.
                </p>

                <div className="flex gap-4">
                    <button
                        onClick={() => onOpenAuth('signup')}
                        className="bg-blue-600 hover:bg-blue-700 text-white text-lg px-8 py-4 rounded-lg shadow-blue-900/50 shadow-xl transition-all hover:-translate-y-1 font-semibold"
                    >
                        Get Started Now
                    </button>

                </div>
            </div>

            {/* Chat Assistance Widget for Landing Page */}
            <ChatWidget />

            <style>{`
        @keyframes marquee {
          0% { transform: translateX(100%); }
          100% { transform: translateX(-100%); }
        }
        .animate-marquee {
          animation: marquee 20s linear infinite;
        }
      `}</style>
        </div>
    );
};

export default Landing;