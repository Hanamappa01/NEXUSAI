import React from 'react';
import { motion } from 'framer-motion';
import { Rocket, Mail, MapPin, Phone, Linkedin, Instagram } from 'lucide-react';
import { FaXTwitter, FaGithub } from 'react-icons/fa6';
import { useTranslation } from 'react-i18next';

const Footer = ({ onGetStarted }) => {
    const { t, i18n } = useTranslation();

    const footerLinks = {
        Product: [
            t('footer.links.product.features'),
            t('footer.links.product.howItWorks'),
            t('footer.links.product.pricing'),
            t('footer.links.product.successStories')
        ],
        Company: [
            t('footer.links.company.aboutUs'),
            t('footer.links.company.careers'),
            t('footer.links.company.blog'),
            t('footer.links.company.pressKit')
        ],
        Resources: [
            t('footer.links.resources.helpCenter'),
            t('footer.links.resources.documentation'),
            t('footer.links.resources.api'),
            t('footer.links.resources.community')
        ],
        Legal: [
            t('footer.links.legal.privacyPolicy'),
            t('footer.links.legal.termsOfService'),
            t('footer.links.legal.cookiePolicy'),
            t('footer.links.legal.gdpr')
        ],
    };

    const socialLinks = [
        { icon: FaXTwitter, href: '#', color: 'hover:text-primary-cyan' },
        { icon: Linkedin, href: '#', color: 'hover:text-primary-turquoise' },
        { icon: FaGithub, href: '#', color: 'hover:text-secondary-coral' },
        { icon: Instagram, href: 'https://www.instagram.com/shrinidhi_rao_?igsh=cGJnYmpuZXEydzFx', color: 'hover:text-accent-orange' },
    ];

    const handleLanguageChange = (e) => {
        const newLanguage = e.target.value;
        i18n.changeLanguage(newLanguage);
    };

    return (
        <footer className="relative bg-gradient-to-br from-neutral-dark via-neutral-dark to-primary-teal text-white overflow-hidden">
            {/* Background Decoration */}
            <div className="absolute inset-0 opacity-10">
                <div className="absolute top-0 right-0 w-96 h-96 bg-primary-turquoise rounded-full blur-3xl"></div>
                <div className="absolute bottom-0 left-0 w-96 h-96 bg-secondary-coral rounded-full blur-3xl"></div>
            </div>

            <div className="relative z-10 max-w-7xl mx-auto px-6">
                {/* CTA Section */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    className="py-16 border-b border-white/10"
                >
                    <div className="flex flex-col md:flex-row items-center justify-between gap-8">
                        <div>
                            <h3 className="text-3xl md:text-4xl font-display font-bold mb-3">
                                {t('footer.cta.title')}{' '}
                                <span className="bg-gradient-primary bg-clip-text text-transparent">
                                    {t('footer.cta.titleHighlight')}
                                </span>
                            </h3>
                            <p className="text-neutral-light-gray text-lg">
                                {t('footer.cta.subtitle')}
                            </p>
                        </div>
                        <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={onGetStarted}
                            className="px-8 py-4 bg-gradient-primary text-white font-bold text-lg rounded-xl shadow-turquoise hover:shadow-xl transition-all whitespace-nowrap"
                        >
                            {t('footer.cta.button')}
                        </motion.button>
                    </div>
                </motion.div>

                {/* Main Footer Content */}
                <div className="py-16 grid grid-cols-2 md:grid-cols-6 gap-8">
                    {/* Brand Column */}
                    <div className="col-span-2">
                        <motion.div
                            whileHover={{ scale: 1.05 }}
                            className="flex items-center gap-3 mb-6"
                        >
                            <div className="relative">
                                <div className="absolute inset-0 bg-gradient-primary rounded-xl blur-md opacity-50"></div>
                                <div className="relative bg-gradient-primary p-2 rounded-xl">
                                    <Rocket className="w-6 h-6 text-white" />
                                </div>
                            </div>
                            <span className="text-2xl font-display font-bold">NexusAI</span>
                        </motion.div>
                        <p className="text-neutral-light-gray mb-6 leading-relaxed">
                            {t('footer.tagline')}
                        </p>

                        {/* Contact Info */}
                        <div className="space-y-3">
                            <div className="flex items-center gap-3 text-sm text-neutral-light-gray">
                                <Mail className="w-4 h-4 text-primary-turquoise" />
                                <span>{t('footer.contact.email')}</span>
                            </div>
                            <div className="flex items-center gap-3 text-sm text-neutral-light-gray">
                                <Phone className="w-4 h-4 text-secondary-coral" />
                                <span>{t('footer.contact.phone')}</span>
                            </div>
                            <div className="flex items-center gap-3 text-sm text-neutral-light-gray">
                                <MapPin className="w-4 h-4 text-accent-orange" />
                                <span>{t('footer.contact.location')}</span>
                            </div>
                        </div>
                    </div>

                    {/* Links Columns */}
                    {Object.entries(footerLinks).map(([category, links], index) => (
                        <motion.div
                            key={category}
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: index * 0.1 }}
                        >
                            <h4 className="font-bold text-white mb-4">{t(`footer.links.${category.toLowerCase()}.title`)}</h4>
                            <ul className="space-y-2">
                                {links.map((link) => (
                                    <li key={link}>
                                        <a
                                            href="#"
                                            className="text-neutral-light-gray hover:text-primary-turquoise transition-colors text-sm"
                                        >
                                            {link}
                                        </a>
                                    </li>
                                ))}
                            </ul>
                        </motion.div>
                    ))}
                </div>

                {/* Bottom Bar */}
                <div className="py-8 border-t border-white/10">
                    <div className="flex flex-col md:flex-row items-center justify-between gap-4">
                        {/* Copyright */}
                        <p className="text-neutral-light-gray text-sm">
                            {t('footer.copyright')}
                        </p>

                        {/* Social Links */}
                        <div className="flex items-center gap-4">
                            {socialLinks.map(({ icon: Icon, href, color }, index) => (
                                <motion.a
                                    key={index}
                                    href={href}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    whileHover={{ scale: 1.2, rotate: 5 }}
                                    whileTap={{ scale: 0.9 }}
                                    className={`w-10 h-10 bg-white/5 hover:bg-white/10 rounded-full flex items-center justify-center transition-all ${color}`}
                                >
                                    <Icon className="w-5 h-5" />
                                </motion.a>
                            ))}
                        </div>

                        {/* Language Selector */}
                        <div className="flex items-center gap-2 text-sm text-neutral-light-gray">
                            <span>🌐</span>
                            <select
                                value={i18n.language}
                                onChange={handleLanguageChange}
                                className="bg-transparent border border-white/10 rounded-lg px-3 py-1 focus:outline-none focus:border-primary-turquoise transition-colors cursor-pointer"
                            >
                                <option value="en" className="bg-neutral-dark">{t('footer.language.en')}</option>
                                <option value="es" className="bg-neutral-dark">{t('footer.language.es')}</option>
                                <option value="fr" className="bg-neutral-dark">{t('footer.language.fr')}</option>
                            </select>
                        </div>
                    </div>
                </div>
            </div>
        </footer>
    );
};

export default Footer;

