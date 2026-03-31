import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Mail, Lock, ArrowRight, User } from 'lucide-react';
import { FaGithub } from 'react-icons/fa6';

const AuthView = ({ onComplete, initialMode = 'signin' }) => {
    const [authMode, setAuthMode] = useState(initialMode); // 'signin' | 'signup'
    const [isLoading, setIsLoading] = useState(false);
    const [showToast, setShowToast] = useState(false);

    const isLogin = authMode === 'signin';

    const toggleMode = () => {
        setAuthMode(prev => prev === 'signin' ? 'signup' : 'signin');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);

        // Simulate API call
        await new Promise(resolve => setTimeout(resolve, 1500));

        setIsLoading(false);
        setShowToast(true);

        // Redirect after short delay
        setTimeout(() => {
            onComplete();
        }, 1000);
    };

    return (
        <div className="min-h-screen flex items-center justify-center relative overscroll-none">
            {/* Background Elements */}
            <div className={`absolute top-1/4 right-1/4 w-96 h-96 rounded-full blur-[100px] -z-10 transition-colors duration-700 ${isLogin ? 'bg-blue-600/20' : 'bg-emerald-600/20'}`} />

            {/* Simple Toast */}
            {showToast && (
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="absolute top-8 left-1/2 -translate-x-1/2 z-50"
                >
                    <div className="px-6 py-3 rounded-full bg-white/10 backdrop-blur-xl border border-white/20 text-white shadow-xl flex items-center gap-2">
                        <div className={`w-2 h-2 rounded-full ${isLogin ? 'bg-blue-400' : 'bg-emerald-400'}`} />
                        <span>{isLogin ? 'Welcome back!' : 'Account created successfully!'}</span>
                    </div>
                </motion.div>
            )}

            <motion.div
                key={authMode} // Force re-render for clean exit animations if needed, or just keep state
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="w-full max-w-md p-8 rounded-3xl glass-card relative overflow-hidden"
            >
                <div className={`absolute top-0 left-0 w-full h-1 bg-gradient-to-r transition-colors duration-500 ${isLogin ? 'from-blue-500 to-blue-400' : 'from-emerald-500 to-emerald-400'}`} />

                <h2 className="text-3xl font-bold mb-2">
                    {isLogin ? 'Welcome Back' : 'Create Account'}
                </h2>
                <p className="text-gray-400 mb-8">
                    {isLogin ? 'Enter your credentials to access your workspace.' : 'Start your career journey today.'}
                </p>

                <form onSubmit={handleSubmit} className="space-y-4">
                    {!isLogin && (
                        <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            className="relative group"
                        >
                            <User className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-emerald-400 transition-colors" size={20} />
                            <input
                                type="text"
                                required
                                placeholder="Full Name"
                                className="w-full bg-surface/50 border border-white/10 rounded-xl py-3 pl-12 pr-4 text-white focus:outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/50 transition-all placeholder:text-gray-600"
                            />
                        </motion.div>
                    )}

                    <div className="relative group">
                        <Mail className={`absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 transition-colors ${isLogin ? 'group-focus-within:text-blue-400' : 'group-focus-within:text-emerald-400'}`} size={20} />
                        <input
                            type="email"
                            required
                            placeholder="Email address"
                            className={`w-full bg-surface/50 border border-white/10 rounded-xl py-3 pl-12 pr-4 text-white focus:outline-none focus:ring-1 transition-all placeholder:text-gray-600 ${isLogin ? 'focus:border-blue-500/50 focus:ring-blue-500/50' : 'focus:border-emerald-500/50 focus:ring-emerald-500/50'}`}
                        />
                    </div>

                    <div className="relative group">
                        <Lock className={`absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 transition-colors ${isLogin ? 'group-focus-within:text-blue-400' : 'group-focus-within:text-emerald-400'}`} size={20} />
                        <input
                            type="password"
                            required
                            placeholder="Password"
                            className={`w-full bg-surface/50 border border-white/10 rounded-xl py-3 pl-12 pr-4 text-white focus:outline-none focus:ring-1 transition-all placeholder:text-gray-600 ${isLogin ? 'focus:border-blue-500/50 focus:ring-blue-500/50' : 'focus:border-emerald-500/50 focus:ring-emerald-500/50'}`}
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={isLoading}
                        className={`w-full py-3.5 rounded-xl text-white font-semibold shadow-lg transition-all flex items-center justify-center gap-2 group disabled:opacity-70 disabled:cursor-not-allowed ${isLogin
                            ? 'bg-gradient-to-r from-blue-600 to-blue-500 hover:to-blue-600 shadow-blue-500/20 hover:shadow-blue-500/30'
                            : 'bg-gradient-to-r from-emerald-600 to-emerald-500 hover:to-emerald-600 shadow-emerald-500/20 hover:shadow-emerald-500/30'
                            }`}
                    >
                        {isLoading ? (
                            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        ) : (
                            <>
                                {isLogin ? 'Sign In' : 'Create Account'}
                                <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                            </>
                        )}
                    </button>
                </form>

                <div className="my-6 flex items-center gap-4 text-gray-500 text-sm">
                    <div className="h-px flex-1 bg-white/10" />
                    <span>or continue with</span>
                    <div className="h-px flex-1 bg-white/10" />
                </div>

                <button className="w-full py-3 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 transition-colors flex items-center justify-center gap-2 font-medium">
                    <FaGithub size={20} />
                    Github
                </button>

                <div className="mt-8 text-center text-sm text-gray-500">
                    {isLogin ? "Don't have an account? " : "Already have an account? "}
                    <button
                        onClick={toggleMode}
                        className={`font-medium transition-colors ${isLogin ? 'text-white hover:text-blue-400' : 'text-white hover:text-emerald-400'}`}
                    >
                        {isLogin ? 'Sign up' : 'Sign in'}
                    </button>
                </div>
            </motion.div>
        </div>
    );
};

export default AuthView;
