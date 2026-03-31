import React from 'react';
import { motion } from 'framer-motion';
import { Upload, Brain, Map, Rocket } from 'lucide-react';

const HowItWorks = ({ onGetStarted }) => {
    const steps = [
        {
            number: '01',
            icon: Upload,
            title: 'Upload Your Resume',
            description: 'Share your professional background, skills, and experience with our secure platform.',
            gradient: 'from-primary-turquoise to-primary-cyan',
            color: 'primary-turquoise',
        },
        {
            number: '02',
            icon: Brain,
            title: 'AI Analysis',
            description: 'Our advanced AI analyzes your profile, identifying strengths, skills, and potential career paths.',
            gradient: 'from-secondary-coral to-secondary-pink',
            color: 'secondary-coral',
        },
        {
            number: '03',
            icon: Map,
            title: 'Get Recommendations',
            description: 'Receive personalized career roadmaps with actionable steps and learning resources.',
            gradient: 'from-accent-orange to-accent-peach',
            color: 'accent-orange',
        },
        {
            number: '04',
            icon: Rocket,
            title: 'Launch Your Career',
            description: 'Follow your customized path, track progress, and achieve your professional goals.',
            gradient: 'from-highlight-yellow to-highlight-gold',
            color: 'highlight-yellow',
        },
    ];

    return (
        <section className="py-20 px-6 bg-gradient-to-b from-neutral-card to-neutral-dark relative overflow-hidden">
            <div className="absolute top-0 right-0 w-96 h-96 bg-primary-turquoise/5 rounded-full blur-3xl"></div>
            <div className="absolute bottom-0 left-0 w-96 h-96 bg-secondary-coral/5 rounded-full blur-3xl"></div>

            <div className="max-w-6xl mx-auto relative z-10">
                {/* Section Header */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6 }}
                    className="text-center mb-20"
                >
                    <motion.div
                        initial={{ opacity: 0, scale: 0.8 }}
                        whileInView={{ opacity: 1, scale: 1 }}
                        viewport={{ once: true }}
                        className="inline-block px-4 py-2 bg-gradient-secondary/10 rounded-full mb-4"
                    >
                        <span className="text-sm font-bold bg-gradient-secondary bg-clip-text text-transparent">
                            HOW IT WORKS
                        </span>
                    </motion.div>
                    <h2 className="text-4xl md:text-5xl font-display font-bold text-white mb-4">
                        Your Journey to{' '}
                        <span className="bg-gradient-primary bg-clip-text text-transparent">
                            Success
                        </span>
                    </h2>
                    <p className="text-lg text-neutral-light-gray max-w-2xl mx-auto">
                        Four simple steps to discover your perfect career path and unlock your full potential.
                    </p>
                </motion.div>

                {/* Timeline */}
                <div className="relative">
                    {/* Vertical Line (Desktop) */}
                    <div className="hidden md:block absolute left-1/2 top-0 bottom-0 w-1 bg-gradient-to-b from-primary-turquoise via-secondary-coral via-accent-orange to-highlight-yellow transform -translate-x-1/2"></div>

                    {/* Steps */}
                    <div className="space-y-16 md:space-y-24">
                        {steps.map((step, index) => {
                            const Icon = step.icon;
                            const isEven = index % 2 === 0;

                            return (
                                <motion.div
                                    key={index}
                                    initial={{ opacity: 0, x: isEven ? -50 : 50 }}
                                    whileInView={{ opacity: 1, x: 0 }}
                                    viewport={{ once: true, margin: "-100px" }}
                                    transition={{ duration: 0.6, delay: index * 0.1 }}
                                    className={`relative flex flex-col md:flex-row items-center gap-8 ${isEven ? 'md:flex-row' : 'md:flex-row-reverse'
                                        }`}
                                >
                                    {/* Content Card */}
                                    <motion.div
                                        whileHover={{ scale: 1.05, y: -5 }}
                                        className="w-full md:w-5/12 group"
                                    >
                                        <div className="relative bg-neutral-card rounded-2xl p-8 shadow-lg hover:shadow-2xl transition-all duration-300 border border-neutral-border overflow-hidden">
                                            {/* Gradient Overlay */}
                                            <div className={`absolute inset-0 bg-gradient-to-br ${step.gradient} opacity-0 group-hover:opacity-5 transition-opacity duration-300`}></div>

                                            {/* Number Badge */}
                                            <div className={`absolute -top-4 -right-4 w-20 h-20 bg-gradient-to-br ${step.gradient} rounded-full flex items-center justify-center text-white font-display font-bold text-2xl shadow-lg`}>
                                                {step.number}
                                            </div>

                                            {/* Content */}
                                            <div className="relative z-10">
                                                <h3 className="text-2xl font-bold text-white mb-3">
                                                    {step.title}
                                                </h3>
                                                <p className="text-neutral-light-gray leading-relaxed">
                                                    {step.description}
                                                </p>
                                            </div>
                                        </div>
                                    </motion.div>

                                    {/* Center Icon */}
                                    <div className="relative flex-shrink-0">
                                        <motion.div
                                            initial={{ scale: 0 }}
                                            whileInView={{ scale: 1 }}
                                            viewport={{ once: true }}
                                            transition={{ delay: index * 0.1 + 0.3, type: "spring", stiffness: 200 }}
                                            whileHover={{ rotate: 360 }}
                                            className={`w-20 h-20 bg-gradient-to-br ${step.gradient} rounded-full flex items-center justify-center shadow-xl relative z-10`}
                                        >
                                            <Icon className="w-10 h-10 text-white" />
                                        </motion.div>

                                        {/* Pulse Effect */}
                                        <motion.div
                                            animate={{
                                                scale: [1, 1.5, 1],
                                                opacity: [0.5, 0, 0.5],
                                            }}
                                            transition={{
                                                duration: 2,
                                                repeat: Infinity,
                                                delay: index * 0.5,
                                            }}
                                            className={`absolute inset-0 bg-gradient-to-br ${step.gradient} rounded-full`}
                                        ></motion.div>
                                    </div>

                                    {/* Spacer for alignment */}
                                    <div className="hidden md:block w-5/12"></div>
                                </motion.div>
                            );
                        })}
                    </div>
                </div>

                {/* Bottom CTA */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.5 }}
                    className="text-center mt-20"
                >
                    <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={onGetStarted}
                        className="px-8 py-4 bg-gradient-hero text-white font-bold text-lg rounded-xl shadow-turquoise hover:shadow-xl transition-all"
                    >
                        Get Started Now
                    </motion.button>
                </motion.div>
            </div>
        </section>
    );
};

export default HowItWorks;
