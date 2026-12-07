'use client';

import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import styles from '../styles/TargetUsers.module.scss';

export default function TargetUsers() {
    return (
        <section className={styles.targetUsers}>
            <div className={styles.split}>
                <motion.div
                    className={`${styles.userCard} ${styles.influencer}`}
                    initial={{ opacity: 0, x: -30 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                >
                    <h3>For Influencers</h3>
                    <p>
                        Monetize safely. Build credibility. <br />
                        Get paid on time, every time.
                    </p>
                    <a href="#waitlist" className={styles.ctaLink}>
                        Join as Creator <ArrowRight size={20} />
                    </a>
                </motion.div>

                <motion.div
                    className={`${styles.userCard} ${styles.business}`}
                    initial={{ opacity: 0, x: 30 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.2 }}
                    viewport={{ once: true }}
                >
                    <h3>For Businesses</h3>
                    <p>
                        Scale influencer marketing with <br />
                        real data and secure contracts.
                    </p>
                    <a href="#waitlist" className={styles.ctaLink}>
                        Join as Brand <ArrowRight size={20} />
                    </a>
                </motion.div>
            </div>
        </section>
    );
}
