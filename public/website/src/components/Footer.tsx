'use client';

import styles from '../styles/Footer.module.scss';
import Link from 'next/link';

export default function Footer() {
    return (
        <footer className={styles.footer}>
            <div className={styles.footerGrid}>
                <div className={styles.brand}>
                    <Link href="/" className={styles.logo}>DEGO</Link>
                    <p>The secure ecosystem where influencers and brands build high-performing partnerships.</p>
                </div>

                <div className={styles.col}>
                    <h4>Platform</h4>
                    <ul>
                        <li><Link href="#features">Features</Link></li>
                        <li><Link href="#how-it-works">How it Works</Link></li>
                        <li><Link href="#trust">Security</Link></li>
                        <li><Link href="#faq">FAQ</Link></li>
                    </ul>
                </div>

                <div className={styles.col}>
                    <h4>Company</h4>
                    <ul>
                        <li><Link href="/about">About Us</Link></li>
                        <li><Link href="/contact">Contact</Link></li>
                        <li><Link href="/careers">Careers</Link></li>
                        <li><Link href="/blog">Blog</Link></li>
                    </ul>
                </div>

                <div className={styles.col}>
                    <h4>Legal</h4>
                    <ul>
                        <li><Link href="/privacy">Privacy Policy</Link></li>
                        <li><Link href="/terms">Terms of Service</Link></li>
                        <li><Link href="/cookie">Cookie Policy</Link></li>
                    </ul>
                </div>
            </div>

            <div className={styles.bottom}>
                <p>© {new Date().getFullYear()} DEGO Platform. All rights reserved.</p>
                <div style={{ display: 'flex', gap: '20px' }}>
                    <Link href="https://twitter.com">Twitter</Link>
                    <Link href="https://instagram.com">Instagram</Link>
                    <Link href="https://linkedin.com">LinkedIn</Link>
                </div>
            </div>
        </footer>
    );
}
