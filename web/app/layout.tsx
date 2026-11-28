import type { Metadata } from "next";
import SmoothScroll from "@/components/SmoothScroll";
import "./globals.css";

export const metadata: Metadata = { title: "CarBase", description: "Every kind of car, in one place." };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <SmoothScroll />
        <nav className="nav">
          <a href="#hero">CarBase</a>
          <div><a href="#classes">Classes</a><a href="#about">About</a><a href="#contact">Contact</a></div>
        </nav>
        {children}
      </body>
    </html>
  );
}
