import React from 'react';
import ProfileWizard from './ProfileWizard';
import ThemeToggle from './ThemeToggle';
import { apiFetch } from '../api/client';

const Registration = ({ onComplete, onSwitchToLogin, theme, onToggleTheme }) => {
    const handleSignup = async (data) => {
        const payload = {
            account: {
                fullName: data.account.fullName.trim(),
                email: data.account.email.trim(),
                password: data.account.password,
                mobile: data.account.mobile
            },
            userType: data.userType,
            student: data.userType === 'student' ? data.student : null,
            professional: data.userType === 'professional' ? data.professional : null,
            preferences: data.preferences,
            assessment: data.assessment
        };

        const result = await apiFetch('/api/signup-full', {
            method: 'POST',
            body: JSON.stringify(payload)
        });

        localStorage.setItem('nexusai.role', result.role || data.userType);
        localStorage.setItem('nexusai.userId', result.id || '');
        localStorage.setItem('nexusai.fullName', data.account.fullName.trim());
        localStorage.setItem('nexusai.email', data.account.email.trim());

        onComplete?.();
    };

    return (
        <div className="auth-shell min-h-screen flex items-center justify-center p-4 overflow-hidden relative">
            <div className="absolute top-20 left-20 w-64 h-64 bg-white/20 rounded-full blur-3xl animate-pulse"></div>
            <div className="absolute bottom-20 right-20 w-80 h-80 bg-white/20 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }}></div>
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-white/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '2s' }}></div>

            {onToggleTheme && (
                <div className="absolute top-6 right-6 z-20">
                    <ThemeToggle theme={theme} onToggle={onToggleTheme} align="right" />
                </div>
            )}

            <div className="w-full max-w-5xl relative z-10">
                <ProfileWizard mode="signup" onSubmit={handleSignup} />
                <p className="mt-6 text-center text-sm text-muted">
                    Already have an account?{' '}
                    <button onClick={onSwitchToLogin} className="link-primary font-bold hover:text-ui-primary transition-colors">
                        Sign In
                    </button>
                </p>
            </div>
        </div>
    );
};

export default Registration;
