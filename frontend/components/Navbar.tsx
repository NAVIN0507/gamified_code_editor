"use client";

import Link from "next/link";
import { Code2, Trophy, Loader2 } from "lucide-react";
import { usePathname } from "next/navigation";
import { useState, useEffect } from "react";
import { motion } from "framer-motion";

export default function Navbar() {
    const pathname = usePathname();
    const [user, setUser] = useState<any>(null);
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
        const u = localStorage.getItem("user");
        if (u) {
            try { setUser(JSON.parse(u)); } catch (e) {}
        }
    }, [pathname]);

    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        localStorage.removeItem("role");
        setUser(null);
        window.location.href = "/login";
    };

    return (
        <nav className="glass-nav" style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '1rem 2rem',
            position: 'sticky',
            top: 0,
            zIndex: 50
        }}>
            <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', fontWeight: 700, fontSize: '1.4rem' }}>
                <motion.div whileHover={{ rotate: 180 }} transition={{ duration: 0.3 }}>
                    <Code2 color="var(--primary)" size={28} />
                </motion.div>
                <span className="gradient-text">GamifiedCoder</span>
            </Link>
            <div style={{ display: 'flex', gap: '2rem', alignItems: 'center' }}>
                <Link href="/problems" style={{
                    color: pathname?.includes('/problems') ? 'var(--primary)' : 'var(--foreground)',
                    fontWeight: 500,
                    fontSize: '0.95rem',
                    transition: 'color 0.2s'
                }}>
                    Problems
                </Link>
                
                {!mounted ? (
                    <Loader2 className="animate-spin" size={20} color="var(--primary)" />
                ) : user ? (
                    <>
                        <Link href={user.role === "teacher" ? "/teacher-dashboard" : "/student-dashboard"} style={{
                            color: pathname?.includes('dashboard') ? 'var(--primary)' : 'var(--foreground)',
                            fontWeight: 500,
                            fontSize: '0.95rem'
                        }}>
                            Dashboard
                        </Link>
                        <motion.div whileHover={{ scale: 1.05 }} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'rgba(245, 158, 11, 0.1)', padding: '0.4rem 1rem', borderRadius: '20px', fontSize: '0.85rem', border: '1px solid rgba(245, 158, 11, 0.2)', fontWeight: 600, color: 'var(--warning)' }}>
                            <Trophy size={16} />
                            <span>Score: 0</span>
                        </motion.div>
                        <button onClick={handleLogout} style={{ background: 'transparent', border: 'none', color: '#ef4444', fontWeight: 500, cursor: 'pointer', fontSize: '0.95rem' }}>
                            Logout
                        </button>
                    </>
                ) : (
                    <>
                        <Link href="/login" style={{ color: 'rgba(255,255,255,0.7)', fontWeight: 500, fontSize: '0.95rem' }}>Login</Link>
                        <Link href="/register" className="primary-button" style={{ padding: '0.5rem 1.25rem' }}>Register</Link>
                    </>
                )}
            </div>
        </nav>
    );
}
