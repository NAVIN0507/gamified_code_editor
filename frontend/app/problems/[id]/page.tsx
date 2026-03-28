"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import axios from "axios";
import MonacoEditor from "../../../components/MonacoEditor";
import { motion, AnimatePresence } from "framer-motion";
import { Play, ArrowLeft, Loader2, AlertCircle, CheckCircle2, XCircle, Clock, AlertTriangle, Activity, TerminalSquare, FileText, Lightbulb, ChevronRight } from "lucide-react";
import Link from "next/link";
import { Panel, Group as PanelGroup, Separator as PanelResizeHandle } from "react-resizable-panels";

type Problem = {
    id: number;
    title: string;
    description: string;
    difficulty: string;
    constraints: string;
};

type TestCaseResult = {
    testcase_id: number;
    passed: boolean;
    input_data_visible: string | null;
    expected_output_visible: string | null;
    actual_output: string;
};

type SubmissionResult = {
    submission_id: number;
    verdict: string;
    results: TestCaseResult[];
};

export default function ProblemDetailPage() {
    const params = useParams();
    const id = params?.id as string;

    const [problem, setProblem] = useState<Problem | null>(null);
    const [code, setCode] = useState<string>("def solve():\n    # Write your code here\n    pass\n");
    const [submitting, setSubmitting] = useState(false);
    const [loading, setLoading] = useState(true);

    // UI state
    const [activeTab, setActiveTab] = useState<"description" | "submissions">("description");
    const [consoleOpen, setConsoleOpen] = useState(false);
    const [submissionResult, setSubmissionResult] = useState<SubmissionResult | null>(null);
    const [activeTestCase, setActiveTestCase] = useState<number>(0);
    const [running, setRunning] = useState(false);
    const [runResult, setRunResult] = useState<{ stdout: string; stderr: string; exit_code: number } | null>(null);
    const [customInput, setCustomInput] = useState("");
    const [consoleMode, setConsoleMode] = useState<"run" | "submit">("submit");

    useEffect(() => {
        axios.get("http://localhost:8000/problems").then(res => {
            const p = res.data.find((x: Problem) => String(x.id) === id);
            setProblem(p || null);
        }).catch((err) => {
            console.error("Failed to load problem", err);
        }).finally(() => setLoading(false));
    }, [id]);

    const handleRun = async () => {
        if (!code.trim()) return;
        setRunning(true);
        setConsoleOpen(true);
        setConsoleMode("run");
        setRunResult(null);
        try {
            const res = await axios.post("http://localhost:8000/submissions/run", {
                source_code: code,
                language: "python",
                stdin: customInput,
            });
            setRunResult(res.data);
        } catch (e: any) {
            setRunResult({ stdout: "", stderr: e.response?.data?.detail || e.message, exit_code: 1 });
        } finally {
            setRunning(false);
        }
    };

    const handleSubmit = async () => {
        if (!code.trim()) return;
        setSubmitting(true);
        setConsoleOpen(true);
        setConsoleMode("submit");
        setSubmissionResult(null);
        setActiveTestCase(0);
        try {
            const token = localStorage.getItem("token");
            const res = await axios.post("http://localhost:8000/submissions/", {
                problem_id: Number(id),
                language: "python",
                source_code: code
            }, {
                headers: { "Authorization": `Bearer ${token}` }
            });
            const resultRes = await axios.get(`http://localhost:8000/submissions/${res.data.submission_id}`);
            setSubmissionResult(resultRes.data);

            // Set the active test case to the first failed one, or just 0 if Accepted
            const firstFailedIndex = resultRes.data.results.findIndex((r: TestCaseResult) => !r.passed);
            setActiveTestCase(firstFailedIndex !== -1 ? firstFailedIndex : 0);

        } catch (e: any) {
            console.error(e);
            alert("Submission failed: " + (e.response?.data?.detail || e.message));
        } finally {
            setSubmitting(false);
        }
    };

    const getDifficultyColor = (diff: string) => {
        switch (diff.toLowerCase()) {
            case 'easy': return 'var(--success)';
            case 'medium': return 'var(--warning)';
            case 'hard': return 'var(--error)';
            default: return 'var(--primary)';
        }
    };

    const getVerdictIcon = (verdict: string) => {
        if (verdict === "Accepted") return <CheckCircle2 size={18} color="var(--success)" />;
        if (verdict === "Time Limit Exceeded") return <Clock size={18} color="var(--warning)" />;
        return <XCircle size={18} color="var(--error)" />;
    };

    const getVerdictColor = (verdict: string) => {
        if (verdict === "Accepted") return 'var(--success)';
        if (verdict === "Time Limit Exceeded") return 'var(--warning)';
        return 'var(--error)';
    };

    if (loading) {
        return (
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh', background: 'var(--background)' }}>
                <Loader2 className="animate-spin" size={40} color="var(--primary)" />
            </div>
        );
    }

    if (!problem) {
        return (
            <main className="container" style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <div className="glass-panel" style={{ padding: '3rem', textAlign: 'center' }}>
                    <AlertCircle size={48} color="var(--error)" style={{ margin: '0 auto 1rem auto' }} />
                    <h2>Problem not found</h2>
                    <Link href="/problems" className="primary-button" style={{ marginTop: '1.5rem' }}>Back to Problems</Link>
                </div>
            </main>
        );
    }

    const ResizeHandle = ({ direction }: { direction: "horizontal" | "vertical" }) => (
        <PanelResizeHandle style={{
            width: direction === "horizontal" ? "8px" : undefined,
            height: direction === "vertical" ? "8px" : undefined,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            cursor: direction === "horizontal" ? "col-resize" : "row-resize",
            background: "rgba(255,255,255,0.03)",
            transition: "background 0.2s",
            flexShrink: 0,
        }}>
            <div style={{
                background: "rgba(255,255,255,0.1)",
                borderRadius: 4,
                width: direction === "horizontal" ? 2 : "20%",
                height: direction === "horizontal" ? "20%" : 2,
            }} />
        </PanelResizeHandle>
    );

    const activeTestCaseData = submissionResult?.results[activeTestCase];

    return (
        <main style={{ height: 'calc(100vh - 73px)', display: 'flex', flexDirection: 'column', background: 'var(--background)', overflow: 'hidden' }}>
            {/* Top Navigation Bar */}
            <div style={{ padding: '0.5rem 1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--card-border)', background: 'var(--card-bg)' }}>
                <Link href="/problems" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', color: '#94a3b8', fontSize: '0.9rem', transition: 'color 0.2s' }}
                    onMouseEnter={(e) => e.currentTarget.style.color = 'var(--foreground)'}
                    onMouseLeave={(e) => e.currentTarget.style.color = '#94a3b8'}>
                    <ArrowLeft size={16} /> Problem List
                </Link>

                <div style={{ display: 'flex', gap: '0.75rem' }}>
                    <button className="secondary-button" style={{ padding: '0.4rem 1.25rem', fontSize: '0.85rem' }}
                        onClick={handleRun}
                        disabled={running || submitting}
                        onMouseEnter={(e) => e.currentTarget.style.background = 'var(--secondary-hover)'}
                        onMouseLeave={(e) => e.currentTarget.style.background = 'var(--secondary)'}>
                        {running ? <Loader2 className="animate-spin" size={14} /> : <Play size={14} />}
                        {running ? 'Running...' : 'Run'}
                    </button>
                    <button
                        className="primary-button"
                        style={{
                            padding: '0.4rem 1.5rem',
                            fontSize: '0.85rem',
                            background: submitting ? 'var(--secondary)' : 'var(--success)',
                            boxShadow: submitting ? 'none' : '0 4px 14px rgba(34, 197, 94, 0.3)'
                        }}
                        onClick={handleSubmit}
                        disabled={submitting}
                    >
                        {submitting ? <Loader2 className="animate-spin" size={16} /> : <Play size={16} fill="currentColor" />}
                        {submitting ? 'Judging...' : 'Submit'}
                    </button>
                </div>
            </div>

            <PanelGroup orientation="horizontal" style={{ flex: 1 }}>

                {/* LEFT PANE - PROBLEM INFO */}
                <Panel defaultSize={45} minSize={25} style={{ display: 'flex', flexDirection: 'column', background: 'rgba(30, 41, 59, 0.2)' }}>
                    {/* Left Pane Tabs */}
                    <div style={{ display: 'flex', borderBottom: '1px solid var(--card-border)', background: 'rgba(30, 41, 59, 0.4)' }}>
                        <button
                            onClick={() => setActiveTab("description")}
                            style={{ padding: '0.75rem 1.25rem', background: 'transparent', border: 'none', color: activeTab === "description" ? 'var(--foreground)' : '#94a3b8', borderBottom: activeTab === "description" ? '2px solid var(--primary)' : '2px solid transparent', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.9rem', fontWeight: 500 }}
                        >
                            <FileText size={16} /> Description
                        </button>
                        <button
                            onClick={() => setActiveTab("submissions")}
                            style={{ padding: '0.75rem 1.25rem', background: 'transparent', border: 'none', color: activeTab === "submissions" ? 'var(--foreground)' : '#94a3b8', borderBottom: activeTab === "submissions" ? '2px solid var(--primary)' : '2px solid transparent', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.9rem', fontWeight: 500 }}
                        >
                            <Activity size={16} /> History
                        </button>
                    </div>

                    <div style={{ flex: 1, overflowY: 'auto', padding: '1.5rem 2rem' }}>
                        <AnimatePresence mode="wait">
                            {activeTab === "description" ? (
                                <motion.div key="desc" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
                                    <h1 style={{ fontSize: '1.75rem', marginBottom: '1rem', letterSpacing: '-0.5px' }}>{problem.id}. {problem.title}</h1>
                                    <div style={{ marginBottom: '2rem' }}>
                                        <span style={{
                                            color: getDifficultyColor(problem.difficulty),
                                            backgroundColor: `${getDifficultyColor(problem.difficulty)}15`,
                                            padding: '4px 12px',
                                            borderRadius: '12px',
                                            fontSize: '0.75rem',
                                            fontWeight: 700,
                                            textTransform: 'uppercase',
                                        }}>
                                            {problem.difficulty}
                                        </span>
                                    </div>

                                    <div style={{ lineHeight: 1.7, color: '#e2e8f0', fontSize: '1rem', whiteSpace: 'pre-line', marginBottom: '2.5rem' }}>
                                        {problem.description}
                                    </div>

                                    <h3 style={{ fontSize: '1rem', marginBottom: '1rem', color: '#F8FAFC', fontWeight: 600 }}>Constraints:</h3>
                                    <div style={{
                                        background: 'rgba(0,0,0,0.3)',
                                        padding: '1.25rem',
                                        borderRadius: '8px',
                                        fontFamily: "'JetBrains Mono', monospace",
                                        fontSize: '0.85rem',
                                        color: '#94a3b8',
                                        whiteSpace: 'pre-line',
                                        border: '1px solid var(--card-border)'
                                    }}>
                                        {problem.constraints}
                                    </div>
                                </motion.div>
                            ) : (
                                <motion.div key="hist" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
                                    {!submissionResult ? (
                                        <div style={{ textAlign: 'center', color: '#94a3b8', marginTop: '4rem' }}>
                                            <Activity size={48} style={{ opacity: 0.2, margin: '0 auto 1rem auto' }} />
                                            <p>No recent submissions in this session.</p>
                                        </div>
                                    ) : (
                                        <div>
                                            <h3 style={{ fontSize: '1.25rem', marginBottom: '1rem' }}>Latest Submission</h3>
                                            <div style={{ background: 'rgba(0,0,0,0.2)', borderRadius: '8px', padding: '1.25rem', border: `1px solid ${getVerdictColor(submissionResult.verdict)}`, display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                                    {getVerdictIcon(submissionResult.verdict)}
                                                    <h4 style={{ color: getVerdictColor(submissionResult.verdict), margin: 0, fontSize: '1.1rem' }}>{submissionResult.verdict}</h4>
                                                </div>
                                                <p style={{ color: '#94a3b8', fontSize: '0.85rem' }}>See Console below for detailed test case outputs.</p>

                                                {/* Summary of passed vs failed */}
                                                <div style={{ marginTop: '0.5rem', display: 'flex', gap: '1rem', color: '#e2e8f0', fontSize: '0.9rem' }}>
                                                    <span style={{ color: 'var(--success)' }}>
                                                        {submissionResult.results.filter(r => r.passed).length} Passed
                                                    </span>
                                                    <span style={{ color: 'var(--error)' }}>
                                                        {submissionResult.results.filter(r => !r.passed).length} Failed
                                                    </span>
                                                </div>

                                            </div>
                                        </div>
                                    )}
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                </Panel>

                <ResizeHandle direction="horizontal" />

                {/* RIGHT PANE - EDITOR + CONSOLE */}
                <Panel minSize={30} style={{ display: 'flex', flexDirection: 'column' }}>
                    <PanelGroup orientation="vertical">

                        {/* CODE EDITOR */}
                        <Panel defaultSize={consoleOpen ? 55 : 100} minSize={20}>
                            <div style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                                <div style={{ padding: '0.5rem 1rem', background: 'rgba(30, 41, 59, 0.4)', borderBottom: '1px solid var(--card-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem', color: '#94a3b8', fontWeight: 500 }}>
                                        <TerminalSquare size={14} /> Code
                                    </div>
                                    <select
                                        style={{ background: 'var(--secondary)', border: '1px solid var(--card-border)', color: 'white', padding: '0.25rem 0.5rem', borderRadius: '4px', fontSize: '0.8rem', outline: 'none' }}
                                    >
                                        <option value="python">Python 3</option>
                                    </select>
                                </div>
                                <div style={{ flex: 1, position: 'relative' }}>
                                    <MonacoEditor language="python" value={code} onChange={v => setCode(v || "")} />
                                </div>
                            </div>
                        </Panel>

                        {/* CONSOLE PANE (Collapsible) */}
                        {consoleOpen && (
                            <>
                                <ResizeHandle direction="vertical" />
                                <Panel defaultSize={45} minSize={15} style={{ display: 'flex', flexDirection: 'column', background: 'var(--background)' }}>
                                    <div style={{ padding: '0.5rem 1rem', background: 'rgba(30, 41, 59, 0.6)', borderTop: '1px solid var(--card-border)', borderBottom: '1px solid var(--card-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                        <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem', color: 'var(--foreground)', fontWeight: 600 }}>
                                                Execution Console
                                            </div>
                                            {submissionResult && (
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem', color: getVerdictColor(submissionResult.verdict), fontWeight: 500 }}>
                                                    {getVerdictIcon(submissionResult.verdict)} {submissionResult.verdict}
                                                </div>
                                            )}
                                        </div>
                                        <button onClick={() => setConsoleOpen(false)} style={{ background: 'transparent', border: 'none', color: '#94a3b8', cursor: 'pointer', padding: '0.2rem', display: 'flex', alignItems: 'center' }}>
                                            <span style={{ fontSize: '0.75rem', marginRight: '0.5rem' }}>Close</span>
                                            <XCircle size={14} />
                                        </button>
                                    </div>

                                    <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>
                                        {(submitting || running) ? (
                                            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', gap: '1rem', color: '#94a3b8' }}>
                                                <Loader2 className="animate-spin" size={32} color="var(--primary)" />
                                                <p style={{ fontSize: '0.9rem' }}>{running ? 'Running code with custom input...' : 'Analyzing code and running test cases...'}</p>
                                            </div>
                                        ) : consoleMode === "run" && runResult ? (
                                            <div style={{ flex: 1, overflowY: 'auto', padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                                                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                                                    <div style={{ fontSize: '0.75rem', color: '#94a3b8', textTransform: 'uppercase', fontWeight: 600 }}>Custom Input (stdin)</div>
                                                    <textarea
                                                        value={customInput}
                                                        onChange={e => setCustomInput(e.target.value)}
                                                        placeholder="Enter test input here (passed as stdin)..."
                                                        style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '6px', color: '#f8fafc', fontFamily: "'JetBrains Mono', monospace", fontSize: '0.85rem', padding: '0.75rem', resize: 'vertical', minHeight: '70px', outline: 'none' }}
                                                    />
                                                </div>
                                                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                                                    <div style={{ fontSize: '0.75rem', color: '#94a3b8', textTransform: 'uppercase', fontWeight: 600 }}>Output</div>
                                                    <div style={{ background: runResult.stderr ? 'rgba(239,68,68,0.05)' : 'rgba(34,197,94,0.05)', border: `1px solid ${runResult.stderr ? 'rgba(239,68,68,0.2)' : 'rgba(34,197,94,0.1)'}`, borderRadius: '6px', fontFamily: "'JetBrains Mono', monospace", fontSize: '0.85rem', padding: '0.75rem', color: runResult.stderr ? 'var(--error)' : 'var(--success)', whiteSpace: 'pre-wrap' }}>
                                                        {runResult.stderr || runResult.stdout || '(no output)'}
                                                    </div>
                                                </div>
                                            </div>
                                        ) : consoleMode === "run" ? (
                                            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', padding: '1.25rem', gap: '1rem' }}>
                                                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                                                    <div style={{ fontSize: '0.75rem', color: '#94a3b8', textTransform: 'uppercase', fontWeight: 600 }}>Custom Input (stdin)</div>
                                                    <textarea
                                                        value={customInput}
                                                        onChange={e => setCustomInput(e.target.value)}
                                                        placeholder="Enter test input here (passed as stdin)..."
                                                        style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '6px', color: '#f8fafc', fontFamily: "'JetBrains Mono', monospace", fontSize: '0.85rem', padding: '0.75rem', resize: 'vertical', minHeight: '100px', outline: 'none' }}
                                                    />
                                                </div>
                                                <p style={{ color: '#64748b', fontSize: '0.85rem' }}>Hit Run to execute against this input.</p>
                                            </div>
                                        ) : submissionResult ? (
                                            <>
                                                {/* Test Case List (Left side of console) */}
                                                <div style={{ width: '120px', borderRight: '1px solid var(--card-border)', display: 'flex', flexDirection: 'column', background: 'rgba(30, 41, 59, 0.3)' }}>
                                                    {submissionResult.results.map((res, idx) => (
                                                        <button
                                                            key={res.testcase_id}
                                                            onClick={() => setActiveTestCase(idx)}
                                                            style={{
                                                                padding: '0.75rem',
                                                                background: activeTestCase === idx ? 'rgba(255,255,255,0.05)' : 'transparent',
                                                                border: 'none',
                                                                borderLeft: activeTestCase === idx ? `3px solid ${res.passed ? 'var(--success)' : 'var(--error)'}` : '3px solid transparent',
                                                                textAlign: 'left',
                                                                display: 'flex',
                                                                alignItems: 'center',
                                                                gap: '0.5rem',
                                                                fontSize: '0.85rem',
                                                                color: activeTestCase === idx ? 'var(--foreground)' : '#94a3b8',
                                                                transition: 'all 0.2s'
                                                            }}
                                                        >
                                                            {res.passed ? <CheckCircle2 size={14} color="var(--success)" /> : <XCircle size={14} color="var(--error)" />}
                                                            Test {idx + 1}
                                                        </button>
                                                    ))}
                                                </div>

                                                {/* Test Case Details (Right side of console) */}
                                                <div style={{ flex: 1, overflowY: 'auto', padding: '1rem 1.5rem', background: 'rgba(10, 10, 15, 0.5)' }}>
                                                    {activeTestCaseData && (
                                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>

                                                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                                                                <div style={{ fontSize: '0.75rem', color: '#94a3b8', textTransform: 'uppercase', fontWeight: 600 }}>Input Data</div>
                                                                <div style={{ background: 'rgba(255,255,255,0.03)', padding: '0.75rem 1rem', borderRadius: '6px', fontFamily: "'JetBrains Mono', monospace", fontSize: '0.85rem', color: '#f8fafc', border: '1px solid rgba(255,255,255,0.05)' }}>
                                                                    {activeTestCaseData.input_data_visible || "Hidden"}
                                                                </div>
                                                            </div>

                                                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                                                                <div style={{ fontSize: '0.75rem', color: '#94a3b8', textTransform: 'uppercase', fontWeight: 600 }}>Expected Output</div>
                                                                <div style={{ background: 'rgba(34, 197, 94, 0.05)', padding: '0.75rem 1rem', borderRadius: '6px', fontFamily: "'JetBrains Mono', monospace", fontSize: '0.85rem', color: 'var(--success)', border: '1px solid rgba(34, 197, 94, 0.1)' }}>
                                                                    {activeTestCaseData.expected_output_visible || "Hidden"}
                                                                </div>
                                                            </div>

                                                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                                                                <div style={{ fontSize: '0.75rem', color: '#94a3b8', textTransform: 'uppercase', fontWeight: 600 }}>Actual Output</div>
                                                                <div style={{ background: activeTestCaseData.passed ? 'rgba(34, 197, 94, 0.05)' : 'rgba(239, 68, 68, 0.05)', padding: '0.75rem 1rem', borderRadius: '6px', fontFamily: "'JetBrains Mono', monospace", fontSize: '0.85rem', color: activeTestCaseData.passed ? 'var(--success)' : 'var(--error)', border: activeTestCaseData.passed ? '1px solid rgba(34, 197, 94, 0.1)' : '1px solid rgba(239, 68, 68, 0.2)' }}>
                                                                    {activeTestCaseData.actual_output || "No output generated"}
                                                                </div>
                                                            </div>

                                                        </div>
                                                    )}
                                                </div>
                                            </>
                                        ) : (
                                            <div style={{ display: 'flex', flex: 1, justifyContent: 'center', alignItems: 'center', color: '#64748b', fontSize: '0.9rem' }}>
                                                Hit Run or Submit to execute your code.
                                            </div>
                                        )}
                                    </div>
                                </Panel>
                            </>
                        )}
                    </PanelGroup>
                </Panel>
            </PanelGroup>
        </main>
    );
}
