'use client';

import { motion } from 'framer-motion';
import { Lock, HeartHandshake, Database } from 'lucide-react';
import styles from '../styles/Trust.module.scss';

export default function Trust() {
    const trustItems = [
        {
            icon: <Lock size={32} />,
            title: "Encrypted Payments",
            description: "All transactions are secured with military-grade encryption and processed via Stripe."
        },
        {
            icon: <HeartHandshake size={32} />,
            title: "Escrow Protection",
            description: "Payments are held in a secure escrow and only released when both parties are satisfied."
        },
        {
            icon: <Database size={32} />,
            title: "Official API Access",
            description: "Direct integration with Instagram, TikTok, and YouTube for 100% accurate data."
        }
    ];

    return (
        <section className={styles.trust}>
            <motion.h2
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
            >
                Built for <span className="gradient-text">Real Business</span>
            </motion.h2>

            <div className={styles.trustGrid}>
                {trustItems.map((item, i) => (
                    <motion.div
                        key={i}
                        className={styles.trustCard}
                        initial={{ opacity: 0, scale: 0.9 }}
                        whileInView={{ opacity: 1, scale: 1 }}
                        transition={{ delay: i * 0.2 }}
                        viewport={{ once: true }}
                    >
                        <div className={styles.iconBox}>
                            {item.icon}
                        </div>
                        <h3>{item.title}</h3>
                        <p>{item.description}</p>
                    </motion.div>
                ))}
            </div>

            <div className={styles.apiBadges}>
                <span className={styles.badge}>INSTAGRAM API</span>
                <span className={styles.badge}>TIKTOK API</span>
                <span className={styles.badge}>YOUTUBE API</span>
                <span className={styles.badge}>STRIPE SECURE</span>
            </div>
        </section>
    );
}
