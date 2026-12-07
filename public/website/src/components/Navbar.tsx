'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import styles from '../styles/Navbar.module.scss';

export default function Navbar() {
    const [isScrolled, setIsScrolled] = useState(false);

    useEffect(() => {
        const handleScroll = () => {
            setIsScrolled(window.scrollY > 50);
        };
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    return (
        <nav className={`${styles.navbar} ${isScrolled ? styles.scrolled : ''}`}>
            <div className={styles.navContainer}>
                <Link href="/" className={styles.logo}>DEGO</Link>

                <div className={styles.links}>
                    <Link href="#features">Features</Link>
                    <Link href="#how-it-works">How it Works</Link>
                    <Link href="#trust">Security</Link>
                    <Link href="#faq">FAQ</Link>
                </div>

                <div className={styles.actions}>
                    <button className={styles.loginBtn}>Login</button>
                    <button className="btn-primary" style={{ padding: '10px 20px', fontSize: '0.9rem' }}>Join Waitlist</button>
                </div>
            </div>
        </nav>
    );
}
