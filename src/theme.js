// Theme Configuration for NEXUSAI

export const theme = {
    modes: {
        dark: {
            name: 'AI Mode',
            colors: {
                background: '#070B16',
                surface: '#0F172A',
                card: 'rgba(15, 23, 42, 0.7)',
                border: 'rgba(148, 163, 184, 0.18)',
                primary: '#4F46E5',
                accent: '#22D3EE',
                success: '#22C55E',
                warning: '#F59E0B',
                text: '#E2E8F0',
                textMuted: '#94A3B8'
            },
            gradients: {
                primary: 'linear-gradient(135deg, #4F46E5 0%, #22D3EE 100%)',
                hero: 'linear-gradient(135deg, rgba(79, 70, 229, 0.18) 0%, rgba(34, 211, 238, 0.12) 100%)'
            }
        },
        light: {
            name: 'Academic Mode',
            colors: {
                background: '#F8FAFC',
                surface: '#FFFFFF',
                card: '#FFFFFF',
                border: '#E2E8F0',
                primary: '#4F46E5',
                accent: '#22C55E',
                success: '#16A34A',
                warning: '#D97706',
                text: '#0F172A',
                textMuted: '#475569'
            },
            gradients: {
                primary: 'linear-gradient(135deg, #4F46E5 0%, #22C55E 100%)',
                hero: 'linear-gradient(135deg, rgba(79, 70, 229, 0.12) 0%, rgba(34, 197, 94, 0.1) 100%)'
            }
        }
    },

    typography: {
        fontFamily: {
            sans: "'Open Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
            display: "'Poppins', 'Open Sans', sans-serif"
        },
        fontSize: {
            xs: '0.75rem',
            sm: '0.875rem',
            base: '1rem',
            lg: '1.125rem',
            xl: '1.25rem',
            '2xl': '1.5rem',
            '3xl': '1.875rem',
            '4xl': '2.25rem',
            '5xl': '3rem',
            '6xl': '3.75rem'
        }
    },

    spacing: {
        xs: '0.5rem',
        sm: '1rem',
        md: '1.5rem',
        lg: '2rem',
        xl: '3rem',
        '2xl': '4rem',
        '3xl': '6rem'
    },

    borderRadius: {
        sm: '0.5rem',
        md: '1rem',
        lg: '1.5rem',
        xl: '2rem',
        full: '9999px'
    },

    shadows: {
        sm: '0 2px 8px rgba(2, 6, 23, 0.12)',
        md: '0 6px 16px rgba(2, 6, 23, 0.16)',
        lg: '0 12px 32px rgba(2, 6, 23, 0.2)',
        glow: '0 0 30px rgba(34, 211, 238, 0.3)'
    },

    animations: {
        duration: {
            fast: '150ms',
            normal: '300ms',
            slow: '500ms',
            slower: '700ms'
        },
        easing: {
            easeIn: 'cubic-bezier(0.4, 0, 1, 1)',
            easeOut: 'cubic-bezier(0, 0, 0.2, 1)',
            easeInOut: 'cubic-bezier(0.4, 0, 0.2, 1)',
            spring: 'cubic-bezier(0.68, -0.55, 0.265, 1.55)'
        }
    }
};

export default theme;
