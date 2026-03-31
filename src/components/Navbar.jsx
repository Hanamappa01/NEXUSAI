import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Menu, X, Rocket } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import ThemeToggle from './ThemeToggle';

const Navbar = ({ onSignIn, theme, onToggleTheme }) => {
    const { t } = useTranslation();
    const [isScrolled, setIsScrolled] = useState(false);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

    useEffect(() => {
        const handleScroll = () => {
            setIsScrolled(window.scrollY > 20);
        };
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const scrollToSection = (id) => {
        const element = document.getElementById(id);
        if (element) {
            element.scrollIntoView({ behavior: 'smooth' });
            setIsMobileMenuOpen(false);
        }
    };

    const navItems = [
        { id: 'how-it-works', label: t('navbar.howItWorks') },
        { id: 'features', label: t('navbar.features') },
        { id: 'about', label: t('navbar.about') }
    ];

    return (
        <motion.nav
            initial={{ y: -100 }}
            animate={{ y: 0 }}
            className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${isScrolled
                ? 'bg-neutral-dark/90 backdrop-blur-lg shadow-lg border-b border-white/5'
                : 'bg-transparent'
                }`}
        >
            <div className="max-w-7xl mx-auto px-6 py-4">
                <div className="flex items-center justify-between">
                    {/* Logo */}
                    <motion.div
                        whileHover={{ scale: 1.05 }}
                        className="flex items-center gap-3 cursor-pointer"
                    >
                        <div className="relative">
                            <div className="absolute inset-0 bg-gradient-primary rounded-xl blur-md opacity-50"></div>
                            <div className="relative bg-gradient-primary p-2 rounded-xl">
                                <Rocket className="w-6 h-6 text-white" />
                            </div>
                        </div>
                        <span className="text-2xl font-display font-bold bg-gradient-primary bg-clip-text text-transparent">
                            NexusAI
                        </span>
                    </motion.div>

                    {/* Desktop Navigation */}
                    <div className="hidden md:flex items-center gap-8">
                        {navItems.map((item, index) => (
                            <motion.button
                                key={item.id}
                                initial={{ opacity: 0, y: -20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: index * 0.1 }}
                                onClick={() => scrollToSection(item.id)}
                                className="relative text-neutral-light-gray hover:text-white font-medium transition-colors group"
                            >
                                {item.label}
                                <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-gradient-primary group-hover:w-full transition-all duration-300"></span>
                            </motion.button>
                        ))}
                    </div>

                    {/* CTA Button */}
                    <div className="hidden md:flex items-center gap-4">
                        {onToggleTheme && (
                            <ThemeToggle theme={theme} onToggle={onToggleTheme} align="right" />
                        )}
                        <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={onSignIn}
                            className="relative px-6 py-2.5 rounded-xl font-semibold text-white overflow-hidden group"
                        >
                            <div className="absolute inset-0 bg-gradient-primary"></div>
                            <div className="absolute inset-0 bg-gradient-secondary opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                            <span className="relative z-10">{t('navbar.signIn')}</span>
                        </motion.button>
                    </div>

                    {/* Mobile Menu Button */}
                    <button
                        onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                        className="md:hidden p-2 text-neutral-light-gray hover:text-primary-turquoise transition-colors"
                    >
                        {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
                    </button>
                </div>

                {/* Mobile Menu */}
                {isMobileMenuOpen && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="md:hidden mt-4 pb-4 space-y-4"
                    >
                        {navItems.map((item) => (
                            <button
                                key={item.id}
                                onClick={() => scrollToSection(item.id)}
                                className="block w-full text-left px-4 py-2 text-neutral-light-gray hover:text-white hover:bg-white/5 rounded-lg transition-all"
                            >
                                {item.label}
                            </button>
                        ))}
                        <button
                            onClick={() => {
                                onSignIn();
                                setIsMobileMenuOpen(false);
                            }}
                            className="w-full px-4 py-2.5 bg-gradient-primary text-white font-semibold rounded-lg hover:shadow-turquoise transition-all"
                        >
                            {t('navbar.signIn')}
                        </button>
                    </motion.div>
                )}
            </div>
        </motion.nav>
    );
};

export default Navbar;

