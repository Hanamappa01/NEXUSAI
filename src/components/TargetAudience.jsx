import React from 'react';
import { motion } from 'framer-motion';
import { GraduationCap, Briefcase, TrendingUp, Users } from 'lucide-react';

const TargetAudience = () => {
    const audiences = [
        {
            icon: GraduationCap,
            title: 'Students & Graduates',
            description: 'Just starting your career journey? Get personalized guidance to choose the right path and land your first job.',
            gradient: 'from-primary-turquoise to-primary-cyan',
            benefits: ['Career exploration', 'Skill assessment', 'Job market insights'],
            color: 'primary-turquoise',
        },
        {
            icon: Briefcase,
            title: 'Working Professionals',
            description: 'Looking to advance or pivot? Discover new opportunities aligned with your experience and aspirations.',
            gradient: 'from-secondary-coral to-secondary-pink',
            benefits: ['Career transitions', 'Upskilling paths', 'Salary benchmarks'],
            color: 'secondary-coral',
        },
        {
            icon: TrendingUp,
            title: 'Career Changers',
            description: 'Ready for a fresh start? Navigate your career change with confidence using data-driven recommendations.',
            gradient: 'from-accent-orange to-accent-peach',
            benefits: ['Industry switching', 'Transferable skills', 'Retraining guidance'],
            color: 'accent-orange',
        },
        {
            icon: Users,
            title: 'Job Seekers',
            description: 'Actively searching? Optimize your profile and discover opportunities that match your unique strengths.',
            gradient: 'from-highlight-yellow to-highlight-gold',
            benefits: ['Resume optimization', 'Job matching', 'Interview prep'],
            color: 'highlight-yellow',
        },
    ];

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
                        className="inline-block px-4 py-2 bg-gradient-accent/10 rounded-full mb-4"
                    >
                        <span className="text-sm font-bold bg-gradient-accent bg-clip-text text-transparent">
                            WHO WE SERVE
                        </span>
                    </motion.div>
                    <h2 className="text-4xl md:text-5xl font-display font-bold text-white mb-4">
                        Built for{' '}
                        <span className="bg-gradient-hero bg-clip-text text-transparent">
                            Everyone
                        </span>
                    </h2>
                    <p className="text-lg text-neutral-light-gray max-w-2xl mx-auto">
                        Whether you're just starting out or looking to make a change, our platform adapts to your unique needs.
                    </p>
                </motion.div>

                {/* Audience Cards */}
                <div className="grid md:grid-cols-2 gap-8">
                    {audiences.map((audience, index) => {
                        const Icon = audience.icon;
                        return (
                            <motion.div
                                key={index}
                                initial={{ opacity: 0, y: 30 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true, margin: "-50px" }}
                                transition={{ duration: 0.6, delay: index * 0.1 }}
                                whileHover={{ y: -10 }}
                                className="group relative"
                            >
                                <div className="relative h-full bg-neutral-card rounded-2xl p-8 shadow-lg hover:shadow-2xl transition-all duration-300 border border-neutral-border overflow-hidden">
                                    {/* Gradient Background */}
                                    <div className={`absolute inset-0 bg-gradient-to-br ${audience.gradient} opacity-0 group-hover:opacity-10 transition-opacity duration-500`}></div>

                                    {/* Top Decoration */}
                                    <div className={`absolute top-0 left-0 right-0 h-1 bg-gradient-to-r ${audience.gradient}`}></div>

                                    {/* Content */}
                                    <div className="relative z-10">
                                        {/* Icon */}
                                        <motion.div
                                            whileHover={{ rotate: [0, -10, 10, -10, 0], scale: 1.1 }}
                                            transition={{ duration: 0.5 }}
                                            className={`w-16 h-16 bg-gradient-to-br ${audience.gradient} rounded-xl flex items-center justify-center mb-6 shadow-lg`}
                                        >
                                            <Icon className="w-8 h-8 text-white" />
                                        </motion.div>

                                        {/* Title */}
                                        <h3 className="text-2xl font-bold text-white mb-3">
                                            {audience.title}
                                        </h3>

                                        {/* Description */}
                                        <p className="text-neutral-light-gray mb-6 leading-relaxed">
                                            {audience.description}
                                        </p>

                                        {/* Benefits List */}
                                        <div className="space-y-2">
                                            {audience.benefits.map((benefit, idx) => (
                                                <motion.div
                                                    key={idx}
                                                    initial={{ opacity: 0, x: -20 }}
                                                    whileInView={{ opacity: 1, x: 0 }}
                                                    viewport={{ once: true }}
                                                    transition={{ delay: index * 0.1 + idx * 0.1 }}
                                                    className="flex items-center gap-2"
                                                >
                                                    <div className={`w-1.5 h-1.5 rounded-full bg-${audience.color}`}></div>
                                                    <span className="text-sm text-neutral-light-gray font-medium">
                                                        {benefit}
                                                    </span>
                                                </motion.div>
                                            ))}
                                        </div>

                                        {/* Learn More Link */}
                                        <motion.div
                                            initial={{ opacity: 0 }}
                                            whileHover={{ opacity: 1, x: 5 }}
                                            className="mt-6 flex items-center gap-2 text-sm font-bold bg-gradient-to-r bg-clip-text text-transparent opacity-0 group-hover:opacity-100 transition-opacity"
                                            style={{ backgroundImage: `linear-gradient(135deg, var(--tw-gradient-stops))` }}
                                        >
                                            <span className={`bg-gradient-to-r ${audience.gradient} bg-clip-text text-transparent`}>
                                                Explore more
                                            </span>
                                            <motion.span
                                                animate={{ x: [0, 5, 0] }}
                                                transition={{ duration: 1.5, repeat: Infinity }}
                                                className={`bg-gradient-to-r ${audience.gradient} bg-clip-text text-transparent`}
                                            >
                                                →
                                            </motion.span>
                                        </motion.div>
                                    </div>
                                </div>
                            </motion.div>
                        );
                    })}
                </div>

                {/* Bottom Stats */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.5 }}
                    className="mt-16 bg-gradient-to-r from-primary-turquoise/10 via-secondary-coral/10 to-accent-orange/10 rounded-2xl p-8"
                >
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
                        {[
                            { value: '50K+', label: 'Students Guided' },
                            { value: '30K+', label: 'Professionals Helped' },
                            { value: '15K+', label: 'Career Transitions' },
                            { value: '40K+', label: 'Jobs Matched' },
                        ].map((stat, index) => (
                            <motion.div
                                key={index}
                                initial={{ opacity: 0, scale: 0.8 }}
                                whileInView={{ opacity: 1, scale: 1 }}
                                viewport={{ once: true }}
                                transition={{ delay: index * 0.1 }}
                                whileHover={{ scale: 1.1 }}
                            >
                                <div className="text-3xl md:text-4xl font-display font-bold bg-gradient-primary bg-clip-text text-transparent mb-2">
                                    {stat.value}
                                </div>
                                <div className="text-sm text-neutral-light-gray font-medium">
                                    {stat.label}
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </motion.div>
            </div>
        </section>
    );
};

export default TargetAudience;
