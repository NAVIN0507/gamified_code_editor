"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import { LogIn, Mail, Lock } from "lucide-react";

export default function Login() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const router = useRouter();

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setError("");
        setLoading(true);

        try {
            const formData = new URLSearchParams();
            formData.append("username", email);
            formData.append("password", password);

            const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:8000'}/auth/login`, {
                method: "POST",
                headers: { "Content-Type": "application/x-www-form-urlencoded" },
                body: formData.toString()
            });

            if (!res.ok) throw new Error("Invalid credentials");

            const data = await res.json();
            localStorage.setItem("token", data.access_token);
            
            const meRes = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:8000'}/auth/me`, {
                headers: { "Authorization": `Bearer ${data.access_token}` }
            });
            if (!meRes.ok) throw new Error("Failed to secure profile");

            const user = await meRes.json();
            localStorage.setItem("role", user.role);
            localStorage.setItem("user", JSON.stringify(user));
            
            window.location.href = user.role === "teacher" ? "/teacher-dashboard" : "/student-dashboard";
        } catch (err: any) {
            setError(err.message || "An error occurred");
        } finally {
            setLoading(false);
        }
    };

    return (
        <main style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '80vh', padding: '2rem' }}>
            <motion.div 
                initial={{ opacity: 0, scale: 0.95, y: 15 }} 
                animate={{ opacity: 1, scale: 1, y: 0 }} 
                transition={{ duration: 0.5, ease: "easeOut" }} 
                className="glass-panel"
                style={{ width: '100%', maxWidth: '420px', padding: '3rem 2rem', textAlign: 'center' }}
            >
                <div style={{ display: 'inline-flex', background: 'rgba(99,102,241,0.1)', padding: '1rem', borderRadius: '50%', marginBottom: '1.5rem', color: 'var(--primary)', boxShadow: '0 0 20px rgba(99,102,241,0.15)' }}>
                    <LogIn size={28} />
                </div>
                <h2 style={{ marginBottom: '0.5rem', fontSize: '1.8rem', fontWeight: 600 }}>Welcome Back</h2>
                <p style={{ color: '#94a3b8', marginBottom: '2rem', fontSize: '0.95rem' }}>Enter your credentials to access your portal</p>
                
                {error && (
                    <motion.div initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }} style={{ background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.2)', color: 'var(--error)', padding: '0.75rem', borderRadius: '8px', marginBottom: '1.5rem', fontSize: '0.9rem' }}>
                        {error}
                    </motion.div>
                )}

                <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                    <div style={{ position: 'relative' }}>
                        <Mail size={18} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: '#64748b' }} />
                        <input type="email" placeholder="Email Address" required value={email} onChange={e => setEmail(e.target.value)} className="input-field" style={{ paddingLeft: '2.8rem' }} />
                    </div>
                    <div style={{ position: 'relative' }}>
                        <Lock size={18} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: '#64748b' }} />
                        <input type="password" placeholder="Password" required value={password} onChange={e => setPassword(e.target.value)} className="input-field" style={{ paddingLeft: '2.8rem' }} />
                    </div>
                    
                    <button type="submit" className="primary-button" style={{ marginTop: '0.5rem', width: '100%' }} disabled={loading}>
                        {loading ? 'Authenticating...' : 'Sign In'}
                    </button>
                </form>
                
                <div style={{ marginTop: '2rem', fontSize: '0.9rem', color: '#94a3b8' }}>
                    Don't have an account? <Link href="/register" style={{ color: 'var(--primary)', fontWeight: 600 }}>Create one</Link>
                </div>
            </motion.div>
        </main>
    );
}
