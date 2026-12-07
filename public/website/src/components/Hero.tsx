'use client';

import { motion } from 'framer-motion';
import { CheckCircle, ShieldCheck, BarChart3 } from 'lucide-react';
import styles from '../styles/Hero.module.scss';
import Image from 'next/image';

export default function Hero() {
    return (
        <section className={styles.hero}>
            <div className={styles.heroBg} />

            {/* Floating UI Elements */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
                className={`${styles.floatingUI} ${styles.dealApproved}`}
            >
                <div className={styles.iconCircle}>
                    <CheckCircle size={18} />
                </div>
                <span>Deal Approved</span>
            </motion.div>

            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.7 }}
                className={`${styles.floatingUI} ${styles.paymentSecured}`}
            >
                <div className={styles.iconCircle} style={{ color: '#10b981', background: 'rgba(16, 185, 129, 0.2)' }}>
                    <ShieldCheck size={18} />
                </div>
                <span>Payment Secured</span>
            </motion.div>

            <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.9 }}
                className={`${styles.floatingUI} ${styles.statsVerified}`}
            >
                <div className={styles.iconCircle} style={{ color: '#8b5cf6', background: 'rgba(139, 92, 246, 0.2)' }}>
                    <BarChart3 size={18} />
                </div>
                <span>Analytics Verified</span>
            </motion.div>

            <div className="container">
                <motion.h1
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8 }}
                >
                    Where Influencers & Brands <br />
                    <span className="gradient-text">Close Deals — Safely.</span>
                </motion.h1>

                <motion.p
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, delay: 0.2 }}
                >
                    Discover. Negotiate. Track. Get Paid. <br />
                    All in one platform.
                </motion.p>

                <motion.div
                    className={styles.ctaGroup}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, delay: 0.4 }}
                >
                    <button className="btn-primary">Join as Influencer</button>
                    <button className="btn-primary" style={{ background: 'linear-gradient(135deg, #8b5cf6, #d946ef)' }}>Join as Business</button>
                    <button className="btn-secondary">View Demo</button>
                </motion.div>

                <motion.div
                    className={styles.mockupContainer}
                    initial={{ opacity: 0, scale: 0.9, y: 50 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    transition={{ duration: 1, delay: 0.6 }}
                >
                    <div className={styles.mainMockup}>
                        {/* Placeholder for mockup image - in production this would be a real image */}
                        <div style={{ width: '100%', height: '500px', background: '#1a1a24', borderRadius: '22px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#333' }}>
                            <Image src="/mockup-placeholder.png" alt="DEGO App Mockup" width={1000} height={500} style={{ opacity: 0.2 }} />
                        </div>
                    </div>
                </motion.div>
            </div>
        </section>
    );
}
