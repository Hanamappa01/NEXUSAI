import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Sparkles, Target, TrendingUp } from 'lucide-react';
import ParticleBackground from './ParticleBackground';
import { useTranslation } from 'react-i18next';

const Hero = ({ onGetStarted }) => {
    const { t } = useTranslation();
    const floatingIcons = [
        { Icon: Sparkles, color: 'text-highlight-yellow', delay: 0, position: 'top-20 left-10' },
        { Icon: Target, color: 'text-secondary-coral', delay: 0.2, position: 'top-40 right-20' },
        { Icon: TrendingUp, color: 'text-primary-turquoise', delay: 0.4, position: 'bottom-40 left-20' },
    ];

    return (
        <section className="relative min-h-screen flex items-center justify-center overflow-hidden bg-gradient-to-br from-neutral-dark via-neutral-card to-neutral-dark">
            {/* Particle Background */}
            <ParticleBackground density={60} color="rgba(78, 205, 196, 0.3)" />

            {/* Animated Background Elements */}
            <div className="absolute inset-0 overflow-hidden">
                {/* Large gradient blobs */}
                <motion.div
                    animate={{
                        scale: [1, 1.2, 1],
                        rotate: [0, 90, 0],
                    }}
                    transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                    className="absolute -top-40 -left-40 w-96 h-96 bg-primary-turquoise/20 rounded-full blur-3xl"
                />
                <motion.div
                    animate={{
                        scale: [1.2, 1, 1.2],
                        rotate: [90, 0, 90],
                    }}
                    transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
                    className="absolute -bottom-40 -right-40 w-96 h-96 bg-secondary-coral/20 rounded-full blur-3xl"
                />
                <motion.div
                    animate={{
                        scale: [1, 1.3, 1],
                        x: [0, 100, 0],
                    }}
                    transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
                    className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-accent-orange/20 rounded-full blur-3xl"
                />

                {/* Floating Icons */}
                {floatingIcons.map(({ Icon, color, delay, position }, index) => (
                    <motion.div
                        key={index}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{
                            opacity: [0.3, 0.6, 0.3],
                            y: [0, -20, 0],
                        }}
                        transition={{
                            duration: 4,
                            repeat: Infinity,
                            delay: delay,
                            ease: "easeInOut"
                        }}
                        className={`absolute ${position} hidden lg:block`}
                    >
                        <Icon className={`w-12 h-12 ${color}`} />
                    </motion.div>
                ))}
            </div>

            {/* Content */}
            <div className="relative z-10 max-w-7xl mx-auto px-6 py-20 text-center">
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8 }}
                >
                    {/* Badge */}
                    <motion.div
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 0.2 }}
                        className="inline-flex items-center gap-2 px-4 py-2 glass-premium rounded-full shadow-lg mb-8"
                    >
                        <span className="w-2 h-2 bg-primary-turquoise rounded-full animate-pulse"></span>
                        <span className="text-sm font-semibold text-neutral-light-gray">{t('hero.badge')}</span>
                    </motion.div>

                    {/* Main Heading with stagger effect */}
                    <motion.h1
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.3, duration: 0.8 }}
                        className="text-5xl md:text-7xl font-display font-black mb-6 leading-tight"
                    >
                        <motion.span
                            className="bg-gradient-primary bg-clip-text text-transparent gradient-animate inline-block"
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.4 }}
                        >
                            {t('hero.title1')}
                        </motion.span>
                        <br />
                        <motion.span
                            className="bg-gradient-secondary bg-clip-text text-transparent gradient-animate inline-block"
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.5 }}
                        >
                            {t('hero.title2')}
                        </motion.span>
                    </motion.h1>

                    {/* Subtitle */}
                    <motion.p
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.6, duration: 0.8 }}
                        className="text-xl md:text-2xl text-neutral-light-gray max-w-3xl mx-auto mb-12 leading-relaxed"
                    >
                        {t('hero.subtitle')}
                    </motion.p>

                    {/* CTA Buttons */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.7, duration: 0.8 }}
                        className="flex flex-col sm:flex-row items-center justify-center gap-4"
                    >
                        <motion.button
                            whileHover={{ scale: 1.05, boxShadow: '0 20px 40px rgba(78, 205, 196, 0.4)' }}
                            whileTap={{ scale: 0.95 }}
                            onClick={onGetStarted}
                            className="group relative px-8 py-4 bg-gradient-primary text-white font-bold text-lg rounded-xl shadow-turquoise overflow-hidden ripple hover-glow"
                        >
                            <span className="relative z-10 flex items-center gap-2">
                                {t('hero.getStarted')}
                                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                            </span>
                            <div className="absolute inset-0 bg-gradient-secondary opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                        </motion.button>

                        <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => document.getElementById('how-it-works')?.scrollIntoView({ behavior: 'smooth' })}
                            className="px-8 py-4 glass-premium text-white font-bold text-lg rounded-xl shadow-lg hover:shadow-xl transition-all"
                        >
                            {t('hero.learnMore')}
                        </motion.button>
                    </motion.div>

                    {/* Stats */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.9, duration: 0.8 }}
                        className="mt-16 grid grid-cols-3 gap-8 max-w-2xl mx-auto"
                    >
                        {[
                            { value: '10K+', label: t('hero.stats.activeUsers') },
                            { value: '95%', label: t('hero.stats.successRate') },
                            { value: '500+', label: t('hero.stats.careerPaths') },
                        ].map((stat, index) => (
                            <motion.div
                                key={index}
                                whileHover={{ scale: 1.1, y: -5 }}
                                className="text-center transition-smooth"
                            >
                                <div className="text-3xl md:text-4xl font-display font-bold bg-gradient-primary bg-clip-text text-transparent mb-2">
                                    {stat.value}
                                </div>
                                <div className="text-sm text-neutral-light-gray font-medium">
                                    {stat.label}
                                </div>
                            </motion.div>
                        ))}
                    </motion.div>
                </motion.div>
            </div>

            {/* Scroll Indicator */}
            <motion.div
                animate={{ y: [0, 10, 0] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="absolute bottom-10 left-1/2 -translate-x-1/2"
            >
                <div className="w-6 h-10 border-2 border-primary-turquoise rounded-full flex items-start justify-center p-2">
                    <motion.div
                        animate={{ y: [0, 12, 0] }}
                        transition={{ duration: 2, repeat: Infinity }}
                        className="w-1.5 h-1.5 bg-primary-turquoise rounded-full"
                    />
                </div>
            </motion.div>
        </section>
    );
};

export default Hero;
