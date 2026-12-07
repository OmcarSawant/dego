'use client';

import { motion } from 'framer-motion';
import styles from '../styles/Screenshots.module.scss';

export default function AppScreenshots() {
    return (
        <section className={styles.screenshots}>
            <motion.h2
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
            >
                A Interface Designed for <span className="gradient-text">Speed.</span>
            </motion.h2>

            <div className={styles.deviceGrid}>
                {/* Macbook Mockup */}
                <motion.div
                    className={styles.macbookMockup}
                    initial={{ opacity: 0, y: 40 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                >
                    <div className={styles.screen}>
                        <div style={{ fontSize: '2rem', fontWeight: 800 }}>DASHBOARD PREVIEW</div>
                    </div>
                </motion.div>

                {/* iPhone Mockups */}
                <div className={styles.iphoneGroup}>
                    {[1, 2, 3].map((_, i) => (
                        <motion.div
                            key={i}
                            className={styles.iphoneMockup}
                            initial={{ opacity: 0, scale: 0.8, y: 40 }}
                            whileInView={{ opacity: 1, scale: 1, y: 0 }}
                            transition={{ delay: i * 0.2 }}
                            viewport={{ once: true }}
                        >
                            <div className={styles.screen}>
                                <div style={{ transform: 'rotate(-90deg)', fontSize: '1.2rem', fontWeight: 800, whiteSpace: 'nowrap' }}>
                                    {i === 0 ? "MOBILE CHAT" : i === 1 ? "DEAL FLOW" : "PAYMENT"}
                                </div>
                            </div>
                        </motion.div>
                    ))}
                </div>
            </div>
        </section>
    );
}
