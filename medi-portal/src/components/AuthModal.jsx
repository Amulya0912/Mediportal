import React, { useState } from 'react';
import { X, Mail, Lock, User, Calendar, ArrowRight, AlertCircle, CheckCircle, Eye, EyeOff } from 'lucide-react';

const AuthModal = ({ isOpen, onClose, onLogin, initialMode = 'signin' }) => {
    const [mode, setMode] = useState(initialMode); // 'signin' or 'signup'
    const [errors, setErrors] = useState({});
    const [notification, setNotification] = useState(null); // For success messages

    // Password Visibility States
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    // Form States
    const [formData, setFormData] = useState({
        email: '',
        password: '',
        name: '',
        dob: '',
        confirmPassword: ''
    });

    if (!isOpen) return null;

    // Handle Input Change
    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
        // Clear error for this field when user types
        if (errors[e.target.name]) {
            setErrors({ ...errors, [e.target.name]: null });
        }
    };

    // Validate Sign Up
    const validateSignUp = () => {
        const newErrors = {};
        const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;

        if (!formData.name) newErrors.name = "Name is required";
        if (!formData.dob) newErrors.dob = "Date of Birth is required";
        if (!formData.email) newErrors.email = "Email is required";

        if (!formData.password) {
            newErrors.password = "Password is required";
        } else if (!passwordRegex.test(formData.password)) {
            newErrors.password = "Password must be Strong (8+ chars, 1 Uppercase, 1 Lowercase, 1 Number, 1 Special Char)";
        }

        if (formData.password !== formData.confirmPassword) {
            newErrors.confirmPassword = "Passwords do not match";
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    // Validate Sign In
    const validateSignIn = () => {
        const newErrors = {};
        if (!formData.email) newErrors.email = "Email is required";
        if (!formData.password) newErrors.password = "Password is required";
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    // Handle Submit
    const handleSubmit = (e) => {
        e.preventDefault();
        setNotification(null);

        if (mode === 'signup') {
            if (validateSignUp()) {
                // SUCCESS SIGN UP
                setNotification("Account created successfully! Please Sign In.");
                setTimeout(() => {
                    setMode('signin'); // Switch to Sign In page as requested
                    setNotification(null);
                    setFormData({ ...formData, password: '', confirmPassword: '' }); // Clear passwords
                    setShowPassword(false); // Reset visibility
                    setShowConfirmPassword(false);
                }, 1500);
            }
        } else {
            if (validateSignIn()) {
                // SUCCESS SIGN IN
                onLogin(); // Call parent login function to show dashboard
                onClose();
            }
        }
    };

    return (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
            {/* Backdrop */}
            <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={onClose}></div>

            {/* Card Container */}
            <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in duration-200">

                {/* Close Button */}
                <button onClick={onClose} className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 transition-colors">
                    <X size={24} />
                </button>

                {/* Header */}
                <div className="bg-slate-50 px-8 py-6 border-b border-slate-100 text-center">
                    <h2 className="text-2xl font-bold text-slate-800">
                        {mode === 'signin' ? 'Welcome Back' : 'Create Account'}
                    </h2>
                    <p className="text-sm text-slate-500 mt-1">
                        {mode === 'signin' ? 'Enter your details to access your dashboard' : 'Join MediPortal for advanced healthcare'}
                    </p>
                </div>

                {/* Notification Banner */}
                {notification && (
                    <div className="bg-green-50 text-green-700 px-6 py-3 text-sm flex items-center gap-2 border-b border-green-100">
                        <CheckCircle size={16} /> {notification}
                    </div>
                )}

                {/* Form Body */}
                <div className="p-8">
                    <form onSubmit={handleSubmit} className="space-y-4">

                        {/* --- SIGN UP ONLY FIELDS --- */}
                        {mode === 'signup' && (
                            <>
                                <div>
                                    <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Full Name</label>
                                    <div className="relative">
                                        <User className="absolute left-3 top-3 text-slate-400" size={18} />
                                        <input
                                            name="name" type="text" placeholder="John Doe"
                                            value={formData.name} onChange={handleChange}
                                            className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                                        />
                                    </div>
                                    {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
                                </div>

                                <div>
                                    <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Date of Birth</label>
                                    <div className="relative">
                                        <Calendar className="absolute left-3 top-3 text-slate-400" size={18} />
                                        <input
                                            name="dob" type="date"
                                            value={formData.dob} onChange={handleChange}
                                            className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                                        />
                                    </div>
                                    {errors.dob && <p className="text-red-500 text-xs mt-1">{errors.dob}</p>}
                                </div>
                            </>
                        )}

                        {/* --- COMMON FIELDS --- */}
                        <div>
                            <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Email Address</label>
                            <div className="relative">
                                <Mail className="absolute left-3 top-3 text-slate-400" size={18} />
                                <input
                                    name="email" type="email" placeholder="doctor@hospital.com"
                                    value={formData.email} onChange={handleChange}
                                    className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                                />
                            </div>
                            {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email}</p>}
                        </div>

                        <div>
                            <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Password</label>
                            <div className="relative">
                                <Lock className="absolute left-3 top-3 text-slate-400" size={18} />
                                <input
                                    name="password"
                                    type={showPassword ? "text" : "password"}
                                    placeholder="••••••••"
                                    value={formData.password}
                                    onChange={handleChange}
                                    className="w-full pl-10 pr-10 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-3 top-3 text-slate-400 hover:text-slate-600 focus:outline-none"
                                >
                                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                </button>
                            </div>
                            {errors.password && (
                                <div className="text-red-500 text-xs mt-1 flex items-start gap-1">
                                    <AlertCircle size={12} className="mt-0.5 min-w-[12px]" /> <span>{errors.password}</span>
                                </div>
                            )}
                        </div>

                        {/* --- CONFIRM PASSWORD (SIGN UP ONLY) --- */}
                        {mode === 'signup' && (
                            <div>
                                <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Confirm Password</label>
                                <div className="relative">
                                    <Lock className="absolute left-3 top-3 text-slate-400" size={18} />
                                    <input
                                        name="confirmPassword"
                                        type={showConfirmPassword ? "text" : "password"}
                                        placeholder="••••••••"
                                        value={formData.confirmPassword}
                                        onChange={handleChange}
                                        className={`w-full pl-10 pr-10 py-2 border rounded-lg focus:ring-2 outline-none ${errors.confirmPassword ? 'border-red-300 focus:ring-red-200' : 'border-slate-300 focus:ring-blue-500'}`}
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                        className="absolute right-3 top-3 text-slate-400 hover:text-slate-600 focus:outline-none"
                                    >
                                        {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                    </button>
                                </div>
                                {errors.confirmPassword && <p className="text-red-500 text-xs mt-1">{errors.confirmPassword}</p>}
                            </div>
                        )}

                        {/* Submit Button */}
                        <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-lg transition-all transform active:scale-95 flex items-center justify-center gap-2 mt-2">
                            {mode === 'signin' ? 'Sign In to Dashboard' : 'Create Account'}
                            <ArrowRight size={18} />
                        </button>
                    </form>
                </div>

                {/* Footer Toggle */}
                <div className="bg-slate-50 p-4 text-center text-sm text-slate-600 border-t border-slate-100">
                    {mode === 'signin' ? (
                        <p>Don't have an account? <button onClick={() => setMode('signup')} className="text-blue-600 font-bold hover:underline">Sign Up</button></p>
                    ) : (
                        <p>Already have an account? <button onClick={() => setMode('signin')} className="text-blue-600 font-bold hover:underline">Sign In</button></p>
                    )}
                </div>
            </div>
        </div>
    );
};

export default AuthModal;