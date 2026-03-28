"use client";

import Editor from "@monaco-editor/react";

type Props = {
    language: string;
    value: string;
    onChange: (value: string | undefined) => void;
};

export default function MonacoEditor({ language, value, onChange }: Props) {
    return (
        <div style={{
            border: "1px solid var(--card-border)",
            borderRadius: "12px",
            overflow: "hidden",
            boxShadow: "0 10px 30px rgba(0,0,0,0.3)",
            display: "flex",
            flexDirection: "column",
            height: "100%",
            minHeight: "450px"
        }}>
            <div style={{
                background: 'rgba(15, 20, 30, 0.95)',
                padding: '0.6rem 1rem',
                borderBottom: '1px solid var(--card-border)',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                fontSize: '0.85rem',
                color: '#94a3b8',
                fontWeight: 600
            }}>
                <div style={{ display: 'flex', gap: '6px' }}>
                    <div style={{ width: 12, height: 12, borderRadius: '50%', background: '#ff5f56' }} />
                    <div style={{ width: 12, height: 12, borderRadius: '50%', background: '#ffbd2e' }} />
                    <div style={{ width: 12, height: 12, borderRadius: '50%', background: '#27c93f' }} />
                </div>
                <span style={{ marginLeft: '0.5rem' }}>main.{language === 'python' ? 'py' : language}</span>
            </div>
            <div style={{ flex: 1, position: 'relative' }}>
                <Editor
                    height="100%"
                    defaultLanguage={language}
                    value={value}
                    onChange={onChange}
                    theme="vs-dark"
                    options={{
                        minimap: { enabled: false },
                        fontSize: 14,
                        fontFamily: "'JetBrains Mono', 'Menlo', 'Monaco', 'Courier New', monospace",
                        padding: { top: 16 },
                        scrollBeyondLastLine: false,
                        smoothScrolling: true,
                        cursorBlinking: "smooth",
                        cursorSmoothCaretAnimation: "on",
                        formatOnPaste: true,
                        lineHeight: 24,
                        renderLineHighlight: 'all'
                    }}
                    loading={<div style={{ padding: '2rem', textAlign: 'center', color: '#94a3b8' }}>Initializing editor...</div>}
                />
            </div>
        </div>
    );
}
