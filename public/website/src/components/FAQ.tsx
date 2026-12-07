'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Minus } from 'lucide-react';
import styles from '../styles/FAQ.module.scss';

export default function FAQ() {
    const faqs = [
        {
            question: "How are payments secured?",
            answer: "DEGO uses an escrow-style protection system. Brands fund the deal upfront, and the money is held securely until deliverables are verified through our official API integrations."
        },
        {
            question: "How does stat verification work?",
            answer: "We connect directly to official social media APIs (Instagram, TikTok, YouTube). This ensures 100% accurate, real-time data without the need for manual screenshots or fake reports."
        },
        {
            question: "What platforms are supported?",
            answer: "Currently, we support Instagram, TikTok, and YouTube. We are working on adding more platforms soon."
        },
        {
            question: "Is there a commission fee?",
            answer: "We charge a small platform fee to maintain the escrow system, API costs, and secure processing. Detailed pricing is available during onboarding."
        },
        {
            question: "How does escrow release work?",
            answer: "Once the influencer posts the content and our API verifies the live status and reach, the business has 48 hours to approve. If no action is taken, funds are automatically released."
        }
    ];

    return (
        <section className={styles.faq}>
            <motion.h2
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
            >
                Frequently Asked <span className="gradient-text">Questions</span>
            </motion.h2>

            <div className={styles.faqList}>
                {faqs.map((faq, i) => (
                    <FAQItem key={i} faq={faq} />
                ))}
            </div>
        </section>
    );
}

function FAQItem({ faq }: { faq: { question: string, answer: string } }) {
    const [isOpen, setIsOpen] = useState(false);

    return (
        <div className={styles.faqItem} onClick={() => setIsOpen(!isOpen)}>
            <div className={styles.question}>
                {faq.question}
                {isOpen ? <Minus size={20} /> : <Plus size={20} />}
            </div>
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className={styles.answer}
                    >
                        {faq.answer}
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
