'use client';

import { motion } from 'framer-motion';
import { XCircle, CheckCircle2, MessageSquare, FileText, ShieldAlert, BarChart, LayoutGrid } from 'lucide-react';
import styles from '../styles/Problem.module.scss';

export default function Problem() {
    const traditional = [
        { icon: <MessageSquare size={20} />, text: "Deals in DMs", desc: "Handshake deals with no legal backup." },
        { icon: <FileText size={20} />, text: "No contract clarity", desc: "Confusing scope of work and deliverables." },
        { icon: <ShieldAlert size={20} />, text: "Payment risk", desc: "Chasing brands for weeks after posting." },
        { icon: <BarChart size={20} />, text: "Fake metrics", desc: "Inaccurate or manipulated screenshots." },
        { icon: <LayoutGrid size={20} />, text: "Spreadsheet chaos", desc: "Managing hundreds of tabs and emails." }
    ];

    const dego = [
        { icon: <CheckCircle2 size={20} />, text: "Structured deal system", desc: "Locked-in deliverables and timelines." },
        { icon: <FileText size={20} />, text: "Secure escrow payments", desc: "Budget is held safely before you start." },
        { icon: <ShieldAlert size={20} />, text: "API-verified performance", desc: "Real-time data directly from social APIs." },
        { icon: <BarChart size={20} />, text: "Centralized dashboard", desc: "All deals, chats, and payments in one place." },
        { icon: <CheckCircle2 size={20} />, text: "Automated stat tracking", desc: "No more sending manual screenshots." }
    ];

    return (
        <section className={styles.problem}>
            <motion.h2
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
            >
                Influencer marketing is <span style={{ color: '#ef4444' }}>broken.</span>
            </motion.h2>
            <motion.p
                className={styles.subtitle}
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                transition={{ delay: 0.2 }}
                viewport={{ once: true }}
            >
                The traditional way of managing partnerships is manual, risky, and fragmented.
                DEGO brings security and automation to every deal.
            </motion.p>

            <div className={styles.comparisonGrid}>
                {/* Traditional Card */}
                <motion.div
                    className={`${styles.comparisonCard} ${styles.traditional}`}
                    initial={{ opacity: 0, x: -30 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.6 }}
                    viewport={{ once: true }}
                >
                    <h3>
                        <XCircle color="#ef4444" />
                        The Traditional Way
                    </h3>
                    <ul>
                        {traditional.map((item, i) => (
                            <li key={i}>
                                <div className={styles.icon} style={{ color: '#ef4444' }}>{item.icon}</div>
                                <span>
                                    <strong>{item.text}</strong>
                                    {item.desc}
                                </span>
                            </li>
                        ))}
                    </ul>
                </motion.div>

                {/* DEGO Card */}
                <motion.div
                    className={`${styles.comparisonCard} ${styles.dego}`}
                    initial={{ opacity: 0, x: 30 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.6 }}
                    viewport={{ once: true }}
                >
                    <h3>
                        <CheckCircle2 color="#3b82f6" />
                        With DEGO
                    </h3>
                    <ul>
                        {dego.map((item, i) => (
                            <li key={i}>
                                <div className={styles.icon} style={{ color: '#3b82f6' }}>{item.icon}</div>
                                <span>
                                    <strong>{item.text}</strong>
                                    {item.desc}
                                </span>
                            </li>
                        ))}
                    </ul>
                </motion.div>
            </div>
        </section>
    );
}
