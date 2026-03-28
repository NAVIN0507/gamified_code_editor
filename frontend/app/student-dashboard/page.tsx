"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Trophy, Award, Target } from "lucide-react";

export default function StudentDashboard() {
    const router = useRouter();
    const [leaderboard, setLeaderboard] = useState<any[]>([]);
    const [user, setUser] = useState<any>(null);

    useEffect(() => {
        const token = localStorage.getItem("token");
        const u = localStorage.getItem("user");
        if (!token || !u) {
            router.push("/login");
            return;
        }
        setUser(JSON.parse(u));

        fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:8000'}/leaderboard`, {
            headers: { "Authorization": `Bearer ${token}` }
        })
        .then(res => {
            if (!res.ok) throw new Error("Not authorized");
            return res.json();
        })
        .then(data => setLeaderboard(data))
        .catch(err => {
            console.error(err);
        });
    }, []);

    const myStats = leaderboard.find(l => l.user_id === user?.id);

    return (
        <main style={{ padding: '2rem', display: 'flex', flexDirection: 'column', gap: '2rem', maxWidth: '1000px', margin: '0 auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h2>Welcome, {user?.name || 'Student'}!</h2>
                <Link href="/problems" className="primary-button" style={{ padding: '0.8rem 1.5rem', borderRadius: '8px' }}>
                    <Target size={18} /> Solve Problems
                </Link>
            </div>

            <div style={{ display: 'flex', gap: '2rem', flexWrap: 'wrap' }}>
                <div style={{ flex: '1 1 300px', background: 'var(--card-bg)', padding: '2rem', borderRadius: '12px', border: '1px solid var(--card-border)' }}>
                    <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}><Award color="var(--primary)" /> Your Stats</h3>
                    {myStats ? (
                        <>
                            <div style={{ fontSize: '1.2rem', marginBottom: '0.5rem' }}>Rank: <strong>#{myStats.rank}</strong></div>
                            <div style={{ color: 'var(--success)', marginBottom: '0.5rem' }}>Problems Solved: <strong>{myStats.solved}</strong></div>
                            <div style={{ color: 'var(--warning)', marginBottom: '1.5rem' }}>Total Attempts for solved problems: <strong>{myStats.total_attempts}</strong></div>
                            
                            <h4>Badges</h4>
                            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginTop: '0.5rem' }}>
                                {myStats.badges.map((b: string, i: number) => (
                                    <span key={i} style={{ background: 'rgba(59, 130, 246, 0.2)', color: 'var(--primary)', padding: '0.4rem 0.8rem', borderRadius: '20px', fontSize: '0.8rem', fontWeight: 'bold' }}>
                                        {b}
                                    </span>
                                ))}
                                {myStats.badges.length === 0 && <span style={{ color: '#888', fontSize: '0.9rem' }}>No badges yet. Keep solving!</span>}
                            </div>
                        </>
                    ) : (
                        <p style={{ color: '#888' }}>You haven't solved any problems yet.</p>
                    )}
                </div>

                <div style={{ flex: '2 1 400px', background: 'var(--card-bg)', padding: '2rem', borderRadius: '12px', border: '1px solid var(--card-border)' }}>
                    <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}><Trophy color="gold" /> Organization Leaderboard</h3>
                    <p style={{ color: '#888', fontSize: '0.9rem', marginBottom: '1rem' }}>Ranked by problems solved, then least attempts.</p>
                    
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                        {leaderboard.map((l: any) => (
                            <div key={l.user_id} style={{ 
                                display: 'flex', 
                                alignItems: 'center', 
                                padding: '1rem', 
                                background: l.user_id === user?.id ? 'rgba(59, 130, 246, 0.1)' : 'rgba(255,255,255,0.05)', 
                                borderRadius: '8px',
                                border: l.user_id === user?.id ? '1px solid rgba(59, 130, 246, 0.3)' : '1px solid transparent'
                            }}>
                                <div style={{ fontSize: '1.2rem', fontWeight: 'bold', width: '40px', color: l.rank <= 3 ? 'gold' : '#ccc' }}>#{l.rank}</div>
                                <div style={{ flex: 1, fontWeight: 'bold' }}>{l.name} {l.user_id === user?.id && '(You)'}</div>
                                <div style={{ width: '100px', color: 'var(--success)' }}>{l.solved} Solved</div>
                                <div style={{ width: '120px', color: 'var(--warning)', textAlign: 'right' }}>{l.total_attempts} Attempts</div>
                            </div>
                        ))}
                        {leaderboard.length === 0 && <p style={{ color: '#888' }}>No data available.</p>}
                    </div>
                </div>
            </div>
        </main>
    );
}
