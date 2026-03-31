import React from 'react';
import { Moon, Sun } from 'lucide-react';

const ThemeToggle = ({ theme, onToggle, align = 'left' }) => {
    const label = theme === 'light' ? 'Academic Mode' : 'AI Mode';
    const helper = theme === 'light' ? 'Light' : 'Dark';
    const alignmentClass = align === 'right' ? 'justify-end text-right' : 'justify-start text-left';

    return (
        <button
            type="button"
            onClick={onToggle}
            className={`theme-toggle ${alignmentClass}`}
            aria-label="Toggle theme"
        >
            <div className="theme-toggle-track" aria-hidden="true">
                <div className={`theme-toggle-knob ${theme === 'light' ? 'is-light' : 'is-dark'}`}>
                    {theme === 'light' ? <Sun size={12} /> : <Moon size={12} />}
                </div>
            </div>
            <div className="theme-toggle-text">
                <span className="theme-toggle-label">{label}</span>
                <span className="theme-toggle-helper">{helper} theme</span>
            </div>
        </button>
    );
};

export default ThemeToggle;
