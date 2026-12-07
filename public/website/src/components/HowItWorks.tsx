'use client';

import { motion } from 'framer-motion';
import { Search, MessageSquareCode, Rocket } from 'lucide-react';
import styles from '../styles/HowItWorks.module.scss';

export default function HowItWorks() {
    const steps = [
        {
            number: "01",
            title: "Discover",
            icon: <Search size={32} />,
            description: "Influencers browse sponsor offers. Businesses search influencers with advanced filters."
        },
        {
            number: "02",
            title: "Negotiate",
            icon: <MessageSquareCode size={32} />,
            description: "Built-in chat, deliverables locking, and secure contract agreement in one place."
        },
        {
            number: "03",
            title: "Execute & Get Paid",
            icon: <Rocket size={32} />,
            description: "Content stats auto-tracked via APIs. Once verified, payment is released securely."
        }
    ];

    return (
        <section className={styles.howItWorks}>
            <motion.h2
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
            >
                How <span className="gradient-text">DEGO</span> Works
            </motion.h2>

            <div className={styles.stepsGrid}>
                {steps.map((step, index) => (
                    <motion.div
                        key={index}
                        className={styles.stepCard}
                        initial={{ opacity: 0, y: 30 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.2 }}
                        viewport={{ once: true }}
                    >
                        <div className={styles.stepNumber}>{step.number}</div>
                        <div className={styles.iconBox}>
                            {step.icon}
                            <h3>{step.title}</h3>
                            <p>{step.description}</p>
                        </div>
                    </motion.div>
                ))}
            </div>
        </section>
    );
}
