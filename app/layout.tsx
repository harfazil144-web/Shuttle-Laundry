import type { Metadata } from "next";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
export const metadata: Metadata = { title: "Shuttle Laundry", description: "Real-time laundry tracking system" };
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="id"><body><Navbar/>{children}<Footer/></body></html>}
