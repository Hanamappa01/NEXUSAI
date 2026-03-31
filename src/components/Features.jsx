import React from 'react';
import { motion } from 'framer-motion';
import { Brain, Target, TrendingUp, Users, Zap, Award } from 'lucide-react';

const Features = ({ onGetStarted }) => {
    const features = [
        {
            icon: Brain,
            title: 'AI-Powered Analysis',
            description: 'Advanced algorithms analyze your skills, interests, and goals to provide personalized career recommendations.',
            gradient: 'from-primary-turquoise to-primary-cyan',
            shadowColor: 'shadow-turquoise',
        },
        {
            icon: Target,
            title: 'Personalized Pathways',
            description: 'Get customized career roadmaps tailored to your unique strengths and aspirations.',
            gradient: 'from-secondary-coral to-secondary-pink',
            shadowColor: 'shadow-coral',
        },
        {
            icon: TrendingUp,
            title: 'Market Insights',
            description: 'Stay ahead with real-time industry trends and salary data to make informed decisions.',
            gradient: 'from-accent-orange to-accent-peach',
            shadowColor: 'shadow-orange',
        },
        {
            icon: Users,
            title: 'Expert Mentorship',
            description: 'Connect with industry professionals who can guide you on your career journey.',
            gradient: 'from-highlight-yellow to-highlight-gold',
            shadowColor: 'shadow-yellow',
        },
        {
            icon: Zap,
            title: 'Skill Development',
            description: 'Access curated learning resources to bridge skill gaps and accelerate your growth.',
            gradient: 'from-primary-cyan to-secondary-rose',
            shadowColor: 'shadow-turquoise',
        },
        {
            icon: Award,
            title: 'Success Tracking',
            description: 'Monitor your progress with detailed analytics and celebrate your achievements.',
            gradient: 'from-secondary-pink to-accent-deep-orange',
            shadowColor: 'shadow-coral',
        },
    ];

    const containerVariants = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: {
                staggerChildren: 0.1,
            },
        },
    };

    const itemVariants = {
        hidden: { opacity: 0, y: 20 },
        visible: {
            opacity: 1,
            y: 0,
            transition: {
                duration: 0.5,
            },
        },
    };

    return (
        <section className="py-20 px-6 bg-gradient-to-b from-neutral-dark to-neutral-card">
            <div className="max-w-7xl mx-auto">
                {/* Section Header */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6 }}
                    className="text-center mb-16"
                >
                    <motion.div
                        initial={{ opacity: 0, scale: 0.8 }}
                        whileInView={{ opacity: 1, scale: 1 }}
                        viewport={{ once: true }}
                        className="inline-block px-4 py-2 bg-gradient-primary/10 rounded-full mb-4"
                    >
                        <span className="text-sm font-bold bg-gradient-primary bg-clip-text text-transparent">
                            POWERFUL FEATURES
                        </span>
                    </motion.div>
                    <h2 className="text-4xl md:text-5xl font-display font-bold text-white mb-4">
                        Everything You Need to{' '}
                        <span className="bg-gradient-secondary bg-clip-text text-transparent">
                            Succeed
                        </span>
                    </h2>
                    <p className="text-lg text-neutral-light-gray max-w-2xl mx-auto">
                        Our comprehensive platform provides all the tools and insights you need to navigate your career journey with confidence.
                    </p>
                </motion.div>

                {/* Features Grid */}
                <motion.div
                    variants={containerVariants}
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true, margin: "-100px" }}
                    className="grid md:grid-cols-2 lg:grid-cols-3 gap-8"
                >
                    {features.map((feature, index) => {
                        const Icon = feature.icon;
                        return (
                            <motion.div
                                key={index}
                                variants={itemVariants}
                                whileHover={{ y: -8, transition: { duration: 0.3 } }}
                                className="group relative"
                            >
                                {/* Card */}
                                <div className="relative h-full bg-neutral-card rounded-2xl p-8 shadow-lg hover:shadow-2xl transition-all duration-300 border border-neutral-border overflow-hidden">
                                    {/* Gradient Border Effect */}
                                    <div className={`absolute inset-0 bg-gradient-to-br ${feature.gradient} opacity-0 group-hover:opacity-10 transition-opacity duration-300`}></div>

                                    {/* Icon */}
                                    <motion.div
                                        whileHover={{ rotate: 360, scale: 1.1 }}
                                        transition={{ duration: 0.6 }}
                                        className={`relative w-16 h-16 bg-gradient-to-br ${feature.gradient} rounded-xl flex items-center justify-center mb-6 ${feature.shadowColor} group-hover:shadow-xl transition-all duration-300`}
                                    >
                                        <Icon className="w-8 h-8 text-white" />
                                    </motion.div>

                                    {/* Content */}
                                    <h3 className="text-xl font-bold text-white mb-3 group-hover:bg-gradient-primary group-hover:bg-clip-text group-hover:text-transparent transition-all duration-300">
                                        {feature.title}
                                    </h3>
                                    <p className="text-neutral-light-gray leading-relaxed">
                                        {feature.description}
                                    </p>

                                    {/* Hover Arrow */}
                                    <motion.div
                                        initial={{ opacity: 0, x: -10 }}
                                        whileHover={{ opacity: 1, x: 0 }}
                                        className="mt-4 flex items-center gap-2 text-sm font-semibold bg-gradient-primary bg-clip-text text-transparent"
                                    >
                                        Learn more
                                        <motion.span
                                            animate={{ x: [0, 5, 0] }}
                                            transition={{ duration: 1.5, repeat: Infinity }}
                                        >
                                            →
                                        </motion.span>
                                    </motion.div>
                                </div>
                            </motion.div>
                        );
                    })}
                </motion.div>

                {/* Bottom CTA */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.5 }}
                    className="text-center mt-16"
                >
                    <p className="text-neutral-light-gray mb-4">
                        Ready to explore all features?
                    </p>
                    <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={onGetStarted}
                        className="px-8 py-3 bg-gradient-primary text-white font-bold rounded-xl shadow-turquoise hover:shadow-xl transition-all"
                    >
                        Start Your Journey
                    </motion.button>
                </motion.div>
            </div>
        </section>
    );
};

export default Features;
