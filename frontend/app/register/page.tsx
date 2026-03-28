"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { UserPlus, User, Mail, Lock, Building2, Plus } from "lucide-react";

export default function Register() {
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [role, setRole] = useState("student");
    const [orgs, setOrgs] = useState([]);
    const [orgId, setOrgId] = useState("");
    const [newOrgName, setNewOrgName] = useState("");
    const [showNewOrg, setShowNewOrg] = useState(false);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const router = useRouter();

    useEffect(() => {
        fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:8000'}/organizations`)
            .then(res => res.json())
            .then(data => {
                setOrgs(data);
                if (data.length > 0) setOrgId(data[0].id.toString());
            })
            .catch(err => console.error("Failed to load orgs", err));
    }, []);

    const handleCreateOrg = async () => {
        if (!newOrgName) return;
        const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:8000'}/organizations/`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ name: newOrgName })
        });
        if (res.ok) {
            const org = await res.json();
            setOrgs([...orgs, org] as any);
            setOrgId(org.id.toString());
            setShowNewOrg(false);
            setNewOrgName("");
        }
    };

    const handleRegister = async (e: React.FormEvent) => {
        e.preventDefault();
        setError("");
        
        if (!orgId) {
            setError("Please select or create an organization.");
            return;
        }

        setLoading(true);
        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:8000'}/auth/register`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ name, email, password, role, organization_id: parseInt(orgId) })
            });

            if (!res.ok) throw new Error("Registration failed");
            router.push("/login");
        } catch (err: any) {
            setError(err.message || "Something went wrong.");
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
                style={{ width: '100%', maxWidth: '420px', padding: '2.5rem 2rem', textAlign: 'center' }}
            >
                <div style={{ display: 'inline-flex', background: 'rgba(99,102,241,0.1)', padding: '1rem', borderRadius: '50%', marginBottom: '1.25rem', color: 'var(--primary)', boxShadow: '0 0 20px rgba(99,102,241,0.15)' }}>
                    <UserPlus size={28} />
                </div>
                <h2 style={{ marginBottom: '0.5rem', fontSize: '1.8rem', fontWeight: 600 }}>Create Account</h2>
                <p style={{ color: '#94a3b8', marginBottom: '2rem', fontSize: '0.95rem' }}>Join the GamifiedCoder community</p>

                {error && (
                    <motion.div initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }} style={{ background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.2)', color: 'var(--error)', padding: '0.75rem', borderRadius: '8px', marginBottom: '1.5rem', fontSize: '0.9rem' }}>
                        {error}
                    </motion.div>
                )}

                <form onSubmit={handleRegister} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    
                    <div style={{ position: 'relative' }}>
                        <User size={18} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: '#64748b' }} />
                        <input type="text" placeholder="Full Name" required value={name} onChange={e => setName(e.target.value)} className="input-field" style={{ paddingLeft: '2.8rem' }} />
                    </div>
                    
                    <div style={{ position: 'relative' }}>
                        <Mail size={18} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: '#64748b' }} />
                        <input type="email" placeholder="Email Address" required value={email} onChange={e => setEmail(e.target.value)} className="input-field" style={{ paddingLeft: '2.8rem' }} />
                    </div>
                    
                    <div style={{ position: 'relative' }}>
                        <Lock size={18} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: '#64748b' }} />
                        <input type="password" placeholder="Password" required value={password} onChange={e => setPassword(e.target.value)} className="input-field" style={{ paddingLeft: '2.8rem' }} />
                    </div>
                    
                    <div style={{ display: 'flex', gap: '0.5rem', background: 'rgba(0,0,0,0.2)', padding: '0.4rem', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.05)' }}>
                        <button type="button" onClick={() => setRole("student")} style={{ flex: 1, padding: '0.6rem', border: 'none', borderRadius: '8px', fontWeight: 500, transition: 'all 0.2s', background: role === "student" ? 'var(--primary)' : 'transparent', color: role === "student" ? 'white' : '#94a3b8' }}>Student</button>
                        <button type="button" onClick={() => setRole("teacher")} style={{ flex: 1, padding: '0.6rem', border: 'none', borderRadius: '8px', fontWeight: 500, transition: 'all 0.2s', background: role === "teacher" ? 'var(--primary)' : 'transparent', color: role === "teacher" ? 'white' : '#94a3b8' }}>Teacher</button>
                    </div>

                    <div style={{ padding: '1rem', background: 'rgba(255,255,255,0.02)', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.05)', marginTop: '0.25rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem', color: '#cbd5e1', fontSize: '0.9rem', fontWeight: 500 }}>
                            <Building2 size={16} /> Organization Profile
                        </div>
                        
                        {!showNewOrg ? (
                            <div style={{ display: 'flex', gap: '0.5rem' }}>
                                <select value={orgId} onChange={e => setOrgId(e.target.value)} className="input-field" style={{ flex: 1, padding: '0.6rem 1rem' }}>
                                    <option value="" disabled>Select Organization...</option>
                                    {orgs.map((org: any) => <option key={org.id} value={org.id}>{org.name}</option>)}
                                </select>
                                <button type="button" onClick={() => setShowNewOrg(true)} className="secondary-button" style={{ padding: '0 0.8rem', borderRadius: '8px' }} title="Create Organization">
                                    <Plus size={16} />
                                </button>
                            </div>
                        ) : (
                            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                                <input type="text" placeholder="New Org Name" value={newOrgName} onChange={e => setNewOrgName(e.target.value)} className="input-field" style={{ flex: 1, minWidth: '150px' }} />
                                <div style={{ display: 'flex', gap: '0.5rem' }}>
                                    <button type="button" onClick={handleCreateOrg} className="primary-button" style={{ padding: '0.6rem 1rem', fontSize: '0.85rem' }}>Save</button>
                                    <button type="button" onClick={() => setShowNewOrg(false)} style={{ padding: '0 0.8rem', background: 'transparent', color: 'var(--error)', border: 'none', borderRadius: '8px', fontWeight: 600 }}>Cancel</button>
                                </div>
                            </div>
                        )}
                    </div>

                    <button type="submit" className="primary-button" style={{ marginTop: '0.5rem', width: '100%', padding: '0.9rem' }} disabled={loading}>
                        {loading ? 'Creating Account...' : 'Register Account'}
                    </button>
                </form>

                <div style={{ marginTop: '2rem', fontSize: '0.9rem', color: '#94a3b8' }}>
                    Already have an account? <Link href="/login" style={{ color: 'var(--primary)', fontWeight: 600 }}>Sign in</Link>
                </div>
            </motion.div>
        </main>
    );
}
