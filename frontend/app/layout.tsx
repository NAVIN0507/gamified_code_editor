import React from "react";
import "./globals.css";
import Navbar from "@/components/Navbar";

export const metadata = {
    title: "Gamified Coding Platform",
    description: "Competitive coding with intelligent feedback"
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
    return (
        <html lang="en">
            <body>
                <Navbar />
                {children}
            </body>
        </html>
    );
}
