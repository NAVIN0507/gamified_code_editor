"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { CheckCircle2, XCircle, Clock, AlertTriangle, ArrowLeft, RefreshCw, Activity } from "lucide-react";
import Link from "next/link";
import axios from "axios";

type TestCaseResult = {
    testcase_id: number;
    passed: boolean;
    edge_case_type: string | null;
    constraint_category: string | null;
    complexity_type: string | null;
    input_data_visible: string | null;
    expected_output_visible: string | null;
    actual_output: string;
    root_cause: string;
    recommendation: string;
};

type SubmissionResult = {
    submission_id: number;
    verdict: string;
    results: TestCaseResult[];
};

export default function SubmissionResultPage() {
    const params = useParams();
    const router = useRouter();
    const id = params?.id as string;

    const [data, setData] = useState<SubmissionResult | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        axios.get(`http://localhost:8000/submissions/${id}`)
            .then(res => {
                setData(res.data);
            })
            .catch(err => {
                console.error("Failed to fetch submission", err);
            })
            .finally(() => {
                setLoading(false);
            });
    }, [id]);

    const getVerdictIcon = (verdict: string) => {
        if (verdict === "Accepted") return <CheckCircle2 size={32} color="var(--success)" />;
        if (verdict === "Time Limit Exceeded") return <Clock size={32} color="var(--warning)" />;
        return <XCircle size={32} color="var(--error)" />;
    };

    const getVerdictColor = (verdict: string) => {
        if (verdict === "Accepted") return 'var(--success)';
        if (verdict === "Time Limit Exceeded") return 'var(--warning)';
        return 'var(--error)';
    };

    if (loading) {
        return (
            <main className="container" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', minHeight: '60vh', gap: '1rem' }}>
                <RefreshCw className="animate-spin" size={48} color="var(--primary)" />
                <h2 style={{ color: '#94a3b8' }}>Analyzing code complexity and running test cases...</h2>
                <p style={{ color: '#64748b', fontSize: '0.9rem' }}>Powered by AI Code Analysis Engine</p>
            </main>
        );
    }

    if (!data) return null;

    return (
        <main className="container" style={{ maxWidth: '900px' }}>
            <Link href="/problems" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', color: '#94a3b8', marginBottom: '2rem', fontSize: '0.95rem' }}>
                <ArrowLeft size={16} /> Back to problems
            </Link>

            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="glass-panel"
                style={{ padding: '2.5rem', marginBottom: '2rem', borderTop: `4px solid ${getVerdictColor(data.verdict)}` }}
            >
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
                    {getVerdictIcon(data.verdict)}
                    <h1 style={{ fontSize: '2.5rem', margin: 0, color: getVerdictColor(data.verdict) }}>
                        {data.verdict}
                    </h1>
                </div>
                <p style={{ color: '#94a3b8', fontSize: '1.1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Activity size={18} /> Submission #{data.submission_id} Analysis Complete
                </p>
            </motion.div>

            <h2 style={{ fontSize: '1.5rem', marginBottom: '1.5rem', paddingLeft: '0.5rem' }}>Test Case Breakdown</h2>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                {data.results.map((res, i) => (
                    <motion.div
                        key={res.testcase_id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.1 }}
                        className="glass-panel"
                        style={{
                            padding: '1.5rem',
                            borderLeft: `4px solid ${res.passed ? 'var(--success)' : 'var(--error)'}`
                        }}
                    >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                            <h3 style={{ fontSize: '1.2rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                {res.passed ? <CheckCircle2 size={20} color="var(--success)" /> : <XCircle size={20} color="var(--error)" />}
                                Test Case {i + 1}
                            </h3>

                            <div style={{ display: 'flex', gap: '0.5rem' }}>
                                {res.edge_case_type && res.edge_case_type !== "NORMAL" && (
                                    <span style={{ background: 'rgba(245, 158, 11, 0.15)', color: 'var(--warning)', padding: '2px 8px', borderRadius: '12px', fontSize: '0.75rem', fontWeight: 600 }}>
                                        {res.edge_case_type} CASE
                                    </span>
                                )}
                                {res.complexity_type && (
                                    <span style={{ background: 'rgba(59, 130, 246, 0.15)', color: 'var(--primary)', padding: '2px 8px', borderRadius: '12px', fontSize: '0.75rem', fontWeight: 600 }}>
                                        {res.complexity_type}
                                    </span>
                                )}
                            </div>
                        </div>

                        {!res.passed && (
                            <div style={{ background: 'rgba(0,0,0,0.2)', padding: '1.25rem', borderRadius: '8px', marginBottom: '1rem', border: '1px solid var(--card-border)' }}>
                                {res.input_data_visible && (
                                    <div style={{ marginBottom: '0.75rem' }}>
                                        <div style={{ fontSize: '0.8rem', color: '#94a3b8', marginBottom: '0.25rem', textTransform: 'uppercase', fontWeight: 700 }}>Input:</div>
                                        <code style={{ fontFamily: "'JetBrains Mono', monospace", color: '#e2e8f0' }}>{res.input_data_visible}</code>
                                    </div>
                                )}
                                <div style={{ display: 'flex', gap: '2rem', flexWrap: 'wrap' }}>
                                    <div style={{ flex: 1, minWidth: 'min-content' }}>
                                        <div style={{ fontSize: '0.8rem', color: '#94a3b8', marginBottom: '0.25rem', textTransform: 'uppercase', fontWeight: 700 }}>Expected Output:</div>
                                        <code style={{ fontFamily: "'JetBrains Mono', monospace", color: 'var(--success)' }}>{res.expected_output_visible || "Hidden"}</code>
                                    </div>
                                    <div style={{ flex: 1, minWidth: 'min-content' }}>
                                        <div style={{ fontSize: '0.8rem', color: '#94a3b8', marginBottom: '0.25rem', textTransform: 'uppercase', fontWeight: 700 }}>Actual Output:</div>
                                        <code style={{ fontFamily: "'JetBrains Mono', monospace", color: 'var(--error)' }}>{res.actual_output}</code>
                                    </div>
                                </div>
                            </div>
                        )}

                        <div style={{
                            background: res.passed ? 'rgba(34, 197, 94, 0.05)' : 'rgba(239, 68, 68, 0.05)',
                            padding: '1rem',
                            borderRadius: '8px',
                            borderLeft: `2px solid ${res.passed ? 'var(--success)' : 'var(--error)'}`,
                            display: 'flex',
                            gap: '1rem'
                        }}>
                            {!res.passed && <AlertTriangle size={20} color="var(--error)" style={{ flexShrink: 0, marginTop: '2px' }} />}
                            <div>
                                {!res.passed && <div style={{ fontWeight: 600, color: 'var(--foreground)', marginBottom: '0.25rem' }}>AI Recommendation:</div>}
                                <div style={{ color: res.passed ? '#a7f3d0' : '#fecaca', fontSize: '0.95rem', lineHeight: 1.5 }}>
                                    {res.recommendation}
                                </div>
                            </div>
                        </div>
                    </motion.div>
                ))}
            </div>
        </main>
    );
}
