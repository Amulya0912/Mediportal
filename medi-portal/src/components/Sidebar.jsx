import React from 'react';
import { Link, useLocation } from 'react-router-dom';
// HIGHLIGHT: Added BrainCircuit icon
import { LayoutDashboard, Upload, History, BrainCircuit } from 'lucide-react';

const Sidebar = () => {
    const location = useLocation();

    const menuItems = [
        { path: '/', label: 'Dashboard', icon: LayoutDashboard },
        // HIGHLIGHT: Added MedVLM entry
        { path: '/medvlm', label: 'MedVLM AI', icon: BrainCircuit },
        { path: '/upload', label: 'Upload Documents', icon: Upload },
        { path: '/history', label: 'Patient History', icon: History },
    ];

    return (
        <div className="w-64 h-screen bg-slate-900 text-white flex flex-col fixed left-0 top-0 z-10">
            <div className="p-6 text-2xl font-bold text-blue-400">HealthHub</div>
            <nav className="flex-1 px-4 space-y-2">
                {menuItems.map((item) => {
                    const isActive = location.pathname === item.path;
                    return (
                        <Link
                            key={item.path}
                            to={item.path}
                            className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${isActive
                                ? 'bg-blue-600 text-white'
                                : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                                }`}
                        >
                            <item.icon size={20} />
                            <span>{item.label}</span>
                        </Link>
                    );
                })}
            </nav>
            {/* <div className="p-4 border-t border-slate-700">
                <p className="text-xs text-slate-500">v1.0.0 Hospital Sys</p>
            </div> */}
        </div>
    );
};

export default Sidebar;