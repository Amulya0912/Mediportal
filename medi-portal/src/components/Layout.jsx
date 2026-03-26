import React from 'react';
import Sidebar from './Sidebar';
import TopBar from './TopBar';
import ChatWidget from './ChatWidget';

const Layout = ({ children, isAuthenticated, onOpenAuth, onLogout, user, isDarkMode, toggleTheme }) => {
    return (
        <div className={`min-h-screen relative transition-colors duration-300 ${isDarkMode ? 'bg-slate-900' : 'bg-slate-50'}`}>

            {isAuthenticated && <Sidebar />}

            {/* Pass all props to TopBar */}
            <TopBar
                isAuthenticated={isAuthenticated}
                onOpenAuth={onOpenAuth}
                onLogout={onLogout}
                user={user}
                isDarkMode={isDarkMode}
                toggleTheme={toggleTheme}
            />

            {isAuthenticated ? (
                <main className="pl-64 pt-16">
                    <div className="p-8 max-w-7xl mx-auto">
                        {children}
                    </div>
                </main>
            ) : (
                <main className="w-full h-screen">
                    {children}
                </main>
            )}

            {isAuthenticated && <ChatWidget />}
        </div>
    );
};

export default Layout;