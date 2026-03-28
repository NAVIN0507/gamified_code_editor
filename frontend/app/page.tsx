"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Terminal, Code, Zap, Trophy, ShieldCheck, Activity } from "lucide-react";

export default function HomePage() {
    return (
        <main style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            textAlign: 'center',
            padding: '4rem 2rem',
            position: 'relative',
            overflow: 'hidden'
        }}>
            
            {/* Background animated elements */}
            <motion.div animate={{ y: [0, -20, 0] }} transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }} style={{ position: 'absolute', top: '15%', left: '10%', background: 'rgba(99, 102, 241, 0.1)', padding: '1rem', borderRadius: '16px', border: '1px solid rgba(99,102,241,0.2)' }}>
                <Code color="var(--primary)" size={32} />
            </motion.div>
            <motion.div animate={{ y: [0, 20, 0] }} transition={{ repeat: Infinity, duration: 5, ease: "easeInOut", delay: 1 }} style={{ position: 'absolute', top: '25%', right: '15%', background: 'rgba(16, 185, 129, 0.1)', padding: '1rem', borderRadius: '16px', border: '1px solid rgba(16, 185, 129, 0.2)' }}>
                <Trophy color="var(--success)" size={32} />
            </motion.div>
            <motion.div animate={{ y: [0, -15, 0] }} transition={{ repeat: Infinity, duration: 6, ease: "easeInOut", delay: 2 }} style={{ position: 'absolute', bottom: '20%', left: '20%', background: 'rgba(245, 158, 11, 0.1)', padding: '1rem', borderRadius: '16px', border: '1px solid rgba(245, 158, 11, 0.2)' }}>
                <Activity color="var(--warning)" size={32} />
            </motion.div>

            <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 30 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ duration: 0.8, ease: "easeOut" }}
                style={{ maxWidth: '800px', width: '100%', zIndex: 10 }}
            >
                <motion.div whileHover={{ scale: 1.05 }} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', background: 'rgba(99, 102, 241, 0.1)', color: 'var(--primary)', padding: '0.6rem 1.25rem', borderRadius: '30px', marginBottom: '2.5rem', fontSize: '0.95rem', fontWeight: 600, border: '1px solid rgba(99, 102, 241, 0.25)', boxShadow: '0 0 20px rgba(99,102,241,0.15)', cursor: 'default' }}>
                    <Zap size={18} /> Next-Generation Coding Platform
                </motion.div>

                <h1 style={{ fontSize: 'clamp(3rem, 6vw, 5rem)', marginBottom: '1.5rem', lineHeight: 1.1, fontWeight: 700 }}>
                    Master Algorithms with <span className="gradient-text">Gamified Precision</span>
                </h1>

                <p style={{ fontSize: 'clamp(1.1rem, 2vw, 1.35rem)', color: '#94a3b8', marginBottom: '3.5rem', lineHeight: 1.6, maxWidth: '650px', margin: '0 auto 3.5rem auto' }}>
                    Solve architectural challenges, deploy lightning-fast solutions against automated test suites, and climb the global leaderboard.
                </p>

                <div style={{ display: 'flex', gap: '1.25rem', justifyContent: 'center', flexWrap: 'wrap' }}>
                    <Link href="/register" className="primary-button" style={{ fontSize: '1.15rem', padding: '1rem 2.5rem', borderRadius: '12px' }}>
                        <Terminal size={22} /> Start Coding Now
                    </Link>
                    <a href="/login" className="secondary-button" style={{ fontSize: '1.15rem', padding: '1rem 2.5rem', borderRadius: '12px' }}>
                        <ShieldCheck size={22} /> Login
                    </a>
                </div>
            </motion.div>
        </main>
    );
}
