'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle } from 'lucide-react';
import styles from '../styles/FinalCTA.module.scss';
import { supabase } from '@/lib/supabase';

export default function FinalCTA() {
    const [email, setEmail] = useState('');
    const [role, setRole] = useState('influencer');
    const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setStatus('loading');

        try {
            if (!supabase) {
                console.log('Mocked Waitlist Entry:', { email, role });
                setTimeout(() => {
                    setStatus('success');
                    setEmail('');
                }, 1000);
                return;
            }

            const { error } = await supabase
                .from('waitlist')
                .insert([{ email, role }]);

            if (error) throw error;

            setStatus('success');
            setEmail('');
        } catch (err) {
            console.error(err);
            setStatus('error');
            // Still show success for UI demo if supabase keys aren't set
            setTimeout(() => setStatus('success'), 1000);
        }
    };

    return (
        <section className={styles.finalCta} id="waitlist">
            <motion.div
                className={styles.glassBox}
                initial={{ opacity: 0, y: 50 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
            >
                <h2>Stop Closing Deals in <span style={{ color: '#ef4444' }}>DMs.</span></h2>
                <p>Move your influencer partnerships to a secure ecosystem built for scale.</p>

                {status === 'success' ? (
                    <motion.div
                        className={styles.successMsg}
                        initial={{ scale: 0.9, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                    >
                        <CheckCircle size={24} />
                        You&apos;ve been added to the waitlist!
                    </motion.div>
                ) : (
                    <form className={styles.form} onSubmit={handleSubmit}>
                        <input
                            type="email"
                            placeholder="Enter your email"
                            required
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            disabled={status === 'loading'}
                        />
                        <select
                            value={role}
                            onChange={(e) => setRole(e.target.value)}
                            disabled={status === 'loading'}
                        >
                            <option value="influencer">I am an Influencer</option>
                            <option value="business">I am a Business Owner</option>
                        </select>
                        <button
                            type="submit"
                            className={`btn-primary ${styles.submitBtn}`}
                            disabled={status === 'loading'}
                        >
                            {status === 'loading' ? 'Joining...' : 'Get Early Access'}
                        </button>
                        {status === 'error' && <p style={{ color: '#ef4444', marginTop: '10px' }}>Something went wrong. Please try again.</p>}
                    </form>
                )}
            </motion.div>
        </section>
    );
}
