'use client';

import { motion } from 'framer-motion';
import {
    UserCheck, ShieldCheck, PieChart, Star, Activity,
    Search, Users, Briefcase, FileCheck, Landmark, TrendingUp
} from 'lucide-react';
import styles from '../styles/Features.module.scss';

export default function Features() {
    const influencerFeatures = [
        { icon: <UserCheck size={24} />, title: "Verified Listings", desc: "Access high-quality brands vetted by our team." },
        { icon: <ShieldCheck size={24} />, title: "Secure Payments", desc: "No more chasing payments. Funds are escrowed upfront." },
        { icon: <FileCheck size={24} />, title: "Deal Management", desc: "Structured deliverables tracked from start to finish." },
        { icon: <PieChart size={24} />, title: "Earnings Analytics", desc: "Visualize your income and growth in real-time." },
        { icon: <Star size={24} />, title: "Credibility Rating", desc: "Build a reputation based on successful collaborations." },
        { icon: <Activity size={24} />, title: "Auto-Tracking", desc: "Official API integration handles your stats automatically." }
    ];

    const businessFeatures = [
        { icon: <Search size={24} />, title: "Advanced Filters", desc: "Find the perfect creator by niche, reach, and engagement." },
        { icon: <Users size={24} />, title: "Audience Insights", desc: "Real data on influencer demographics and quality." },
        { icon: <Briefcase size={24} />, title: "Deal Dashboard", desc: "Manage multiple campaigns simultaneously with ease." },
        { icon: <ShieldCheck size={24} />, title: "Official API Stats", desc: "Verified performance data directly from platforms." },
        { icon: <Landmark size={24} />, title: "Escrow Protection", desc: "Release funds only when deliverables are verified." },
        { icon: <TrendingUp size={24} />, title: "ROI Tracking", desc: "Measure the actual impact of your influencer spend." }
    ];

    return (
        <section className={styles.features}>
            <motion.h2
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
            >
                Powerful Features for <span className="gradient-text">Growth</span>
            </motion.h2>

            <div className={styles.featuresSplit}>
                {/* Influencers */}
                <div className={styles.featureCol}>
                    <motion.h3
                        initial={{ opacity: 0, x: -20 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                    >
                        For Influencers <span className={styles.badge}>Creators</span>
                    </motion.h3>
                    <div className={styles.featureGrid}>
                        {influencerFeatures.map((f, i) => (
                            <motion.div
                                key={i}
                                className={styles.featureItem}
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                transition={{ delay: i * 0.1 }}
                                viewport={{ once: true }}
                            >
                                <div className={styles.icon}>{f.icon}</div>
                                <h4>{f.title}</h4>
                                <p>{f.desc}</p>
                            </motion.div>
                        ))}
                    </div>
                </div>

                {/* Businesses */}
                <div className={styles.featureCol}>
                    <motion.h3
                        initial={{ opacity: 0, x: 20 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                    >
                        For Businesses <span className={styles.badge}>Brands</span>
                    </motion.h3>
                    <div className={styles.featureGrid}>
                        {businessFeatures.map((f, i) => (
                            <motion.div
                                key={i}
                                className={styles.featureItem}
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                transition={{ delay: i * 0.1 }}
                                viewport={{ once: true }}
                            >
                                <div className={styles.icon}>{f.icon}</div>
                                <h4>{f.title}</h4>
                                <p>{f.desc}</p>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </div>
        </section>
    );
}
