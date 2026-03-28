"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Eye, PlusCircle, Trash2, XCircle } from "lucide-react";

export default function TeacherDashboard() {
    const router = useRouter();
    const [students, setStudents] = useState([]);
    const [loading, setLoading] = useState(false);
    
    // Problem form state
    const [title, setTitle] = useState("");
    const [desc, setDesc] = useState("");
    const [diff, setDiff] = useState("Easy");
    const [tags, setTags] = useState("");
    const [constraints, setConstraints] = useState("");
    
    // Multiple Test Cases State
    const [testCases, setTestCases] = useState([{ input: "", output: "" }]);

    // Modals
    const [selectedStudent, setSelectedStudent] = useState<any>(null);
    const [studentSubs, setStudentSubs] = useState<any[]>([]);

    useEffect(() => {
        const token = localStorage.getItem("token");
        if (!token) {
            router.push("/login");
            return;
        }

        fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:8000'}/teacher/students`, {
            headers: { "Authorization": `Bearer ${token}` }
        })
        .then(res => {
            if (!res.ok) throw new Error("Not authorized");
            return res.json();
        })
        .then(data => setStudents(data))
        .catch(err => {
            console.error(err);
            router.push("/login");
        });
    }, []);

    const handleCreateProblem = async (e: React.FormEvent) => {
        e.preventDefault();
        const token = localStorage.getItem("token");
        setLoading(true);
        
        try {
            const problemRes = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:8000'}/teacher/problems`, {
                method: "POST",
                headers: { 
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },
                body: JSON.stringify({
                    title,
                    description: desc,
                    difficulty: diff,
                    tags: tags.split(",").map(t => t.trim()),
                    constraints
                })
            });

            if (!problemRes.ok) throw new Error("Failed to create problem");
            const prob = await problemRes.json();
            
            // Upload multiple test cases in parallel
            await Promise.all(testCases.map((tc) => {
                if (!tc.input.trim() || !tc.output.trim()) return Promise.resolve();
                return fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:8000'}/teacher/problems/${prob.id}/testcases`, {
                    method: "POST",
                    headers: { 
                        "Content-Type": "application/json",
                        "Authorization": `Bearer ${token}`
                    },
                    body: JSON.stringify({
                        input_data: tc.input,
                        expected_output: tc.output,
                        is_hidden: false
                    })
                });
            }));
            
            alert("Problem and Test Cases created successfully!");
            setTitle(""); setDesc(""); setTags(""); setConstraints(""); 
            setTestCases([{ input: "", output: "" }]);
        } catch (err) {
            alert(err);
        } finally {
            setLoading(false);
        }
    };

    const handleTestCaseChange = (index: number, field: "input" | "output", value: string) => {
        const newTC = [...testCases];
        newTC[index][field] = value;
        setTestCases(newTC);
    };

    const removeTestCase = (index: number) => {
        if (testCases.length === 1) return;
        setTestCases(testCases.filter((_, i) => i !== index));
    };

    const fetchStudentSubmissions = async (studentId: number) => {
        const token = localStorage.getItem("token");
        const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:8000'}/teacher/students/${studentId}/submissions`, {
            headers: { "Authorization": `Bearer ${token}` }
        });
        if (res.ok) {
            const data = await res.json();
            setStudentSubs(data);
        } else {
            console.error("Failed to load submissions");
        }
    };

    return (
        <main style={{ padding: '2rem', display: 'flex', gap: '2rem', flexWrap: 'wrap' }}>
            <div style={{ flex: '1 1 500px', background: 'var(--card-bg)', padding: '2rem', borderRadius: '12px', border: '1px solid var(--card-border)' }}>
                <h2>Create Problem</h2>
                <form onSubmit={handleCreateProblem} style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '1rem' }}>
                    <input type="text" placeholder="Title" required value={title} onChange={e => setTitle(e.target.value)} style={{ padding: '0.8rem', borderRadius: '8px', border: '1px solid var(--card-border)', background: 'rgba(0,0,0,0.2)', color: 'white' }} />
                    <textarea placeholder="Description" required value={desc} onChange={e => setDesc(e.target.value)} rows={4} style={{ padding: '0.8rem', borderRadius: '8px', border: '1px solid var(--card-border)', background: 'rgba(0,0,0,0.2)', color: 'white' }} />
                    
                    <select value={diff} onChange={e => setDiff(e.target.value)} style={{ padding: '0.8rem', borderRadius: '8px', border: '1px solid var(--card-border)', background: 'rgba(0,0,0,0.2)', color: 'white' }}>
                        <option>Easy</option>
                        <option>Medium</option>
                        <option>Hard</option>
                    </select>
                    
                    <input type="text" placeholder="Tags (comma separated)" required value={tags} onChange={e => setTags(e.target.value)} style={{ padding: '0.8rem', borderRadius: '8px', border: '1px solid var(--card-border)', background: 'rgba(0,0,0,0.2)', color: 'white' }} />
                    <textarea placeholder="Constraints" required value={constraints} onChange={e => setConstraints(e.target.value)} rows={2} style={{ padding: '0.8rem', borderRadius: '8px', border: '1px solid var(--card-border)', background: 'rgba(0,0,0,0.2)', color: 'white' }} />
                    
                    <div style={{ borderTop: '1px solid var(--card-border)', paddingTop: '1rem', marginTop: '0.5rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                            <h4 style={{ margin: 0 }}>Test Cases</h4>
                            <button type="button" onClick={() => setTestCases([...testCases, { input: "", output: "" }])} style={{ background: 'transparent', border: 'none', color: 'var(--primary)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.2rem', fontSize: '0.9rem' }}>
                                <PlusCircle size={14} /> Add Case
                            </button>
                        </div>
                        {testCases.map((tc, idx) => (
                            <div key={idx} style={{ background: 'rgba(255,255,255,0.02)', padding: '1rem', borderRadius: '8px', marginBottom: '1rem', border: '1px solid rgba(255,255,255,0.05)' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', fontSize: '0.85rem', color: '#aaa' }}>
                                    <span>Case {idx + 1}</span>
                                    {testCases.length > 1 && (
                                        <button type="button" onClick={() => removeTestCase(idx)} style={{ background: 'transparent', border: 'none', color: 'var(--error)', cursor: 'pointer' }}><Trash2 size={14} /></button>
                                    )}
                                </div>
                                <textarea placeholder="Input Data" required value={tc.input} onChange={e => handleTestCaseChange(idx, 'input', e.target.value)} rows={2} style={{ width: '100%', marginBottom: '0.5rem', padding: '0.8rem', borderRadius: '8px', border: '1px solid var(--card-border)', background: 'rgba(0,0,0,0.2)', color: 'white' }} />
                                <textarea placeholder="Expected Output" required value={tc.output} onChange={e => handleTestCaseChange(idx, 'output', e.target.value)} rows={2} style={{ width: '100%', padding: '0.8rem', borderRadius: '8px', border: '1px solid var(--card-border)', background: 'rgba(0,0,0,0.2)', color: 'white' }} />
                            </div>
                        ))}
                    </div>

                    <button type="submit" disabled={loading} className="primary-button" style={{ padding: '0.8rem', borderRadius: '8px', opacity: loading ? 0.7 : 1 }}>{loading ? "Uploading..." : "Publish Problem"}</button>
                </form>
            </div>

            <div style={{ flex: '1 1 400px', background: 'var(--card-bg)', padding: '2rem', borderRadius: '12px', border: '1px solid var(--card-border)' }}>
                <h2>Student Progress</h2>
                <div style={{ marginTop: '1rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    {students.map((st: any) => (
                        <div key={st.student_id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem', background: 'rgba(255,255,255,0.05)', borderRadius: '8px' }}>
                            <div>
                                <h4 style={{ margin: 0 }}>{st.name}</h4>
                                <small style={{ color: '#aaa' }}>{st.email}</small>
                                <div style={{ fontSize: '0.85rem', marginTop: '0.5rem', color: '#888' }}>
                                    <span style={{ color: 'var(--success)' }}>{st.passed_submissions} Passed</span> | {st.total_submissions} Attempts
                                </div>
                            </div>
                            <button className="secondary-button" onClick={() => { setSelectedStudent(st); fetchStudentSubmissions(st.student_id); }} style={{ padding: '0.4rem 1rem', fontSize: '0.85rem' }}>
                                <Eye size={16} /> View
                            </button>
                        </div>
                    ))}
                    {students.length === 0 && <p style={{ color: '#888' }}>No students in your organization yet.</p>}
                </div>
            </div>

            {/* Submissions Modal */}
            {selectedStudent && (
                <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100 }}>
                    <div style={{ background: 'var(--card-bg)', border: '1px solid var(--card-border)', borderRadius: '12px', padding: '2rem', width: '90%', maxWidth: '600px', maxHeight: '80vh', overflowY: 'auto' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                            <h3 style={{ margin: 0 }}>{selectedStudent.name}'s Submissions</h3>
                            <button onClick={() => setSelectedStudent(null)} style={{ background: 'transparent', border: 'none', color: '#aaa', cursor: 'pointer' }}><XCircle size={24} /></button>
                        </div>
                        
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                            {studentSubs.length === 0 ? (
                                <p style={{ color: '#888' }}>No submissions yet.</p>
                            ) : studentSubs.map((sub: any, idx: number) => (
                                <div key={idx} style={{ 
                                    padding: '1rem', 
                                    borderRadius: '8px', 
                                    border: `1px solid ${sub.verdict === 'CORRECT' ? 'rgba(34, 197, 94, 0.3)' : 'rgba(239, 68, 68, 0.3)'}`,
                                    background: sub.verdict === 'CORRECT' ? 'rgba(34, 197, 94, 0.05)' : 'rgba(239, 68, 68, 0.05)',
                                    display: 'flex',
                                    justifyContent: 'space-between'
                                }}>
                                    <div>
                                        <div style={{ fontWeight: 600, color: '#f8fafc' }}>Problem ID: {sub.problem_id}</div>
                                        <div style={{ fontSize: '0.85rem', color: '#aaa', marginTop: '0.2rem' }}>{new Date(sub.created_at).toLocaleString()}</div>
                                    </div>
                                    <div style={{ fontWeight: 700, color: sub.verdict === 'CORRECT' ? 'var(--success)' : 'var(--error)' }}>
                                        {sub.verdict}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}
        </main>
    );
}
