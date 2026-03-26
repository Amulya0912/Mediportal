import React, { useState, useRef, useEffect } from 'react';
import { User, Bell, LogIn, LogOut, Settings, Moon, Sun, UserCircle } from 'lucide-react';

const TopBar = ({ isAuthenticated, onOpenAuth, onLogout, user, isDarkMode, toggleTheme }) => {
    // Dropdown State
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);

    // Close dropdown when clicking outside
    const dropdownRef = useRef(null);
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setIsDropdownOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    // Display Name Logic: Use registered name or generic "User"
    const displayName = user?.name || "Profile";

    return (
        <header className={`h-16 fixed top-0 right-0 z-50 transition-all duration-300 flex items-center justify-between px-8 border-b border-white/10
            ${isAuthenticated ? 'left-64 bg-white/30 backdrop-blur-md' : 'left-0 bg-transparent'}`}>

            <h2 className={`text-xl font-bold tracking-tight ${isAuthenticated ? (isDarkMode ? 'text-white' : 'text-slate-800') : 'text-white drop-shadow-md'}`}>
                {isAuthenticated ? 'HealthHub' : 'HealthHub'}
            </h2>

            <div className="flex items-center gap-6">
                {isAuthenticated ? (
                    <>
                        <button className={`relative p-2 rounded-full transition-colors ${isDarkMode ? 'text-slate-200 hover:bg-white/10' : 'text-slate-600 hover:bg-white/50'}`}>
                            <Bell size={20} />
                            <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full animate-pulse"></span>
                        </button>

                        {/* --- PROFILE DROPDOWN SECTION --- */}
                        <div className="relative" ref={dropdownRef}>
                            <button
                                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                                className="flex items-center gap-3 border-l border-slate-300/50 pl-6 focus:outline-none group"
                            >
                                <div className="text-right hidden md:block">
                                    <p className={`text-sm font-bold ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>{displayName}</p>
                                </div>
                                <div className="w-10 h-10 bg-gradient-to-tr from-blue-500 to-blue-300 rounded-full flex items-center justify-center text-white shadow-lg ring-2 ring-white/50 group-hover:ring-blue-400 transition-all">
                                    <User size={20} />
                                </div>
                            </button>

                            {/* DROPDOWN MENU */}
                            {isDropdownOpen && (
                                <div className={`absolute right-0 mt-3 w-56 rounded-xl shadow-xl border overflow-hidden animate-in fade-in zoom-in-95 duration-200 origin-top-right
                                    ${isDarkMode ? 'bg-slate-800 border-slate-700 text-white' : 'bg-white border-slate-100 text-slate-700'}
                                `}>
                                    <div className="p-2 space-y-1">
                                        {/* 1. Profile Option */}
                                        <button
                                            className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors cursor-default opacity-70
                                                ${isDarkMode ? 'hover:bg-slate-700' : 'hover:bg-slate-50'}
                                            `}
                                        >
                                            <UserCircle size={18} /> Profile Details
                                        </button>

                                        {/* 2. Theme Toggle */}
                                        <button
                                            onClick={toggleTheme}
                                            className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors
                                                ${isDarkMode ? 'hover:bg-slate-700' : 'hover:bg-slate-50'}
                                            `}
                                        >
                                            {isDarkMode ? <Sun size={18} /> : <Moon size={18} />}
                                            {isDarkMode ? 'Light Mode' : 'Dark Mode'}
                                        </button>

                                        {/* Settings Placeholder */}
                                        <button
                                            className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors cursor-default opacity-70
                                                ${isDarkMode ? 'hover:bg-slate-700' : 'hover:bg-slate-50'}
                                            `}
                                        >
                                            <Settings size={18} /> Settings
                                        </button>

                                        <div className={`my-1 border-t ${isDarkMode ? 'border-slate-700' : 'border-slate-100'}`}></div>

                                        {/* 3. Logout Option */}
                                        <button
                                            onClick={onLogout}
                                            className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-red-500 transition-colors
                                                ${isDarkMode ? 'hover:bg-red-500/10' : 'hover:bg-red-50'}
                                            `}
                                        >
                                            <LogOut size={18} /> Log Out
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    </>
                ) : (
                    <button
                        onClick={() => onOpenAuth('signin')}
                        className="flex items-center gap-2 bg-white/10 hover:bg-white/20 backdrop-blur-md text-white px-6 py-2 rounded-full border border-white/30 transition-all hover:scale-105 active:scale-95 font-medium shadow-lg"
                    >
                        <LogIn size={18} />
                        Sign In
                    </button>
                )}
            </div>
        </header>
    );
};

export default TopBar;