"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import Link from "next/link";
import { ChevronRight, BrainCircuit, Loader2 } from "lucide-react";
import { motion } from "framer-motion";

type Problem = {
    id: number;
    title: string;
    difficulty: string;
};

export default function ProblemsPage() {
    const [problems, setProblems] = useState<Problem[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        axios
            .get("http://localhost:8000/problems")
            .then(res => setProblems(res.data))
            .catch(() => {
                setProblems([
                    { id: 1, title: "Two Sum", difficulty: "Easy" },
                    { id: 2, title: "Add Two Numbers", difficulty: "Medium" },
                    { id: 3, title: "Median of Two Sorted Arrays", difficulty: "Hard" },
                    { id: 4, title: "Longest Palindromic Substring", difficulty: "Medium" },
                    { id: 5, title: "Regular Expression Matching", difficulty: "Hard" }
                ]);
            })
            .finally(() => setLoading(false));
    }, []);

    const getDifficultyColor = (diff: string) => {
        switch (diff.toLowerCase()) {
            case 'easy': return 'var(--success)';
            case 'medium': return 'var(--warning)';
            case 'hard': return 'var(--error)';
            default: return 'var(--primary)';
        }
    };

    if (loading) {
        return (
            <main className="container" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
                <Loader2 className="animate-spin" size={40} color="var(--primary)" />
            </main>
        );
    }

    return (
        <main className="container">
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '2rem' }}>
                    <BrainCircuit size={32} color="var(--primary)" />
                    <h1 style={{ fontSize: '2.5rem' }}>Challenge Library</h1>
                </div>

                {problems.length === 0 ? (
                    <div className="glass-panel" style={{ padding: '3rem', textAlign: 'center' }}>
                        <h3 style={{ marginBottom: '1rem', color: '#94a3b8' }}>No problems available yet</h3>
                        <p>Create some problems via the backend API to get started.</p>
                    </div>
                ) : (
                    <div style={{ display: 'grid', gap: '1rem' }}>
                        {problems.map((p, i) => (
                            <motion.div
                                key={p.id}
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: i * 0.05 }}
                            >
                                <Link href={`/problems/${p.id}`} style={{ display: 'block' }}>
                                    <div className="glass-panel" style={{
                                        padding: '1.5rem 2rem',
                                        display: 'flex',
                                        justifyContent: 'space-between',
                                        alignItems: 'center',
                                        transition: 'transform 0.2s, background 0.2s',
                                        cursor: 'pointer'
                                    }}
                                        onMouseEnter={(e) => {
                                            e.currentTarget.style.transform = 'translateY(-2px)';
                                            e.currentTarget.style.background = 'rgba(255,255,255,0.08)';
                                        }}
                                        onMouseLeave={(e) => {
                                            e.currentTarget.style.transform = 'none';
                                            e.currentTarget.style.background = 'var(--card-bg)';
                                        }}
                                    >
                                        <div>
                                            <h3 style={{ fontSize: '1.25rem', marginBottom: '0.4rem' }}>{p.id}. {p.title}</h3>
                                            <span style={{
                                                color: getDifficultyColor(p.difficulty),
                                                fontSize: '0.8rem',
                                                fontWeight: 700,
                                                backgroundColor: `${getDifficultyColor(p.difficulty)}15`,
                                                padding: '3px 10px',
                                                borderRadius: '12px',
                                                textTransform: 'uppercase',
                                                letterSpacing: '0.5px'
                                            }}>
                                                {p.difficulty}
                                            </span>
                                        </div>
                                        <ChevronRight color="#94a3b8" />
                                    </div>
                                </Link>
                            </motion.div>
                        ))}
                    </div>
                )}
            </motion.div>
        </main>
    );
}
