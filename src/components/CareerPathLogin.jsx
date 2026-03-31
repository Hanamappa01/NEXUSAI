import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { apiFetch } from '../api/client';

import ThemeToggle from './ThemeToggle';

const CareerPathLogin = ({ onComplete, onSwitchToRegister, theme, onToggleTheme }) => {
    const [formData, setFormData] = useState({
        email: '',
        password: '',
        rememberMe: false
    });
    const [isLoading, setIsLoading] = useState(false);
    const [apiError, setApiError] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        setApiError('');

        try {
            const payload = {
                email: formData.email.trim(),
                password: formData.password
            };
            const result = await apiFetch('/api/login', {
                method: 'POST',
                body: JSON.stringify(payload)
            });

            localStorage.setItem('nexusai.role', result.role || 'professional');
            localStorage.setItem('nexusai.userId', result.id || '');
            localStorage.setItem('nexusai.fullName', result.fullName || '');
            localStorage.setItem('nexusai.email', result.email || payload.email);

            if (onComplete) {
                onComplete();
            }
        } catch (err) {
            setApiError(err.message || 'Login failed');
        } finally {
            setIsLoading(false);
        }
    };

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));
    };

    return (
        <div className="auth-shell min-h-screen flex items-center justify-center p-4 overflow-hidden relative">
            {/* Floating background blobs */}
            <div className="absolute top-10 left-10 w-32 h-32 bg-white/20 rounded-full blur-3xl animate-pulse"></div>
            <div className="absolute bottom-10 right-10 w-48 h-48 bg-white/20 rounded-full blur-3xl animate-pulse"></div>

            {onToggleTheme && (
                <div className="absolute top-6 right-6 z-20">
                    <ThemeToggle theme={theme} onToggle={onToggleTheme} align="right" />
                </div>
            )}

            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
                className="glass-premium p-8 rounded-3xl shadow-2xl w-full max-w-md relative z-10"
            >
                {/* Logo and Header */}
                <div className="text-center mb-6">
                    <motion.div
                        animate={{ y: [0, -10, 0] }}
                        transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                        className="bg-gradient-primary w-20 h-20 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-turquoise rotate-3 hover:rotate-0 transition-transform duration-300"
                    >
                        <i className="fas fa-rocket text-white text-3xl"></i>
                    </motion.div>
                    <h1 className="text-3xl font-extrabold text-ui-primary tracking-tight">NEXUSAI</h1>
                    <p className="text-muted mt-2">Identify your path, unlock your potential.</p>
                </div>

                {/* Login Form */}
                <form onSubmit={handleSubmit} className="space-y-4" autoComplete="off">
                    {/* Email Input */}
                    <div className="group">
                        <label className="block text-sm font-semibold input-label mb-1 ml-1">Work Email</label>
                        <div className="relative group-focus-within:scale-[1.02] transition-transform duration-200">
                            <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-primary-turquoise">
                                <i className="fas fa-envelope"></i>
                            </span>
                            <input
                                type="email"
                                name="email"
                                required
                                placeholder="name@nexusai.com"
                                value={formData.email}
                                onChange={handleChange}
                                autoComplete="off"
                                className="w-full pl-10 pr-4 py-3 input-field rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all caret-current"
                            />
                        </div>
                    </div>

                    {/* Password Input */}
                    <div>
                        <label className="block text-sm font-semibold input-label mb-1 ml-1">Password</label>
                        <div className="relative group-focus-within:scale-[1.02] transition-transform duration-200">
                            <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-primary-turquoise">
                                <i className="fas fa-lock"></i>
                            </span>
                            <input
                                type="password"
                                name="password"
                                required
                                placeholder="password"
                                value={formData.password}
                                onChange={handleChange}
                                autoComplete="new-password"
                                className="w-full pl-10 pr-4 py-3 input-field rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all caret-current"
                            />
                        </div>
                    </div>

                    {/* Remember Me & Forgot Password */}
                    <div className="flex items-center justify-between text-sm">
                        <label className="flex items-center cursor-pointer text-muted">
                            <input
                                type="checkbox"
                                name="rememberMe"
                                checked={formData.rememberMe}
                                onChange={handleChange}
                                className="mr-2 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                            />
                            Remember me
                        </label>
                        <a href="#" className="link-primary font-medium hover:underline">Forgot?</a>
                    </div>

                    {/* Submit Button */}
                    <motion.button
                        type="submit"
                        disabled={isLoading}
                        whileHover={{ scale: 1.03 }}
                        whileTap={{ scale: 0.95 }}
                        className="w-full bg-gradient-primary hover:shadow-turquoise text-white font-bold py-3 rounded-xl transition-all duration-300 shadow-lg mt-2 disabled:opacity-70 disabled:cursor-not-allowed ripple hover-glow"
                    >
                        {isLoading ? (
                            <div className="flex items-center justify-center gap-2">
                                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                <span>Signing In...</span>
                            </div>
                        ) : (
                            'Sign In to Dashboard'
                        )}
                    </motion.button>
                </form>

                {apiError && (
                    <p className="mt-4 text-center text-sm text-red-500">{apiError}</p>
                )}

                {/* Divider */}
                <div className="flex items-center my-6">
                    <hr className="flex-grow border-slate-200" />
                    <span className="px-3 text-muted text-xs uppercase tracking-widest">Or Connect Via</span>
                    <hr className="flex-grow border-slate-200" />
                </div>

                {/* Social Login Buttons */}
                <div className="flex gap-4">
                    <button
                        type="button"
                        className="flex-1 flex items-center justify-center py-2.5 border border-slate-200 rounded-xl hover:bg-slate-50 hover:shadow-sm transition-all transform hover:-translate-y-1"
                    >
                        <img src="https://www.svgrepo.com/show/355037/google.svg" className="w-5 h-5" alt="Google" />
                    </button>
                    <button
                        type="button"
                        className="flex-1 flex items-center justify-center py-2.5 border border-slate-200 rounded-xl hover:bg-slate-50 hover:shadow-sm transition-all transform hover:-translate-y-1"
                    >
                        <i className="fab fa-linkedin text-[#0077b5] text-xl"></i>
                    </button>
                </div>

                {/* Sign Up Link */}
                <p className="mt-8 text-center text-sm text-muted">
                    Ready to start? <button onClick={onSwitchToRegister} className="link-primary font-bold hover:text-ui-primary transition-colors">Join the community</button>
                </p>
            </motion.div>
        </div>
    );
};

export default CareerPathLogin;

