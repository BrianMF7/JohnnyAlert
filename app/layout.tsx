import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

//Font for the whole page
const  campusfont = Inter({
  subsets: ["latin"],
});

//Brian set the tab name to campus watch
export const metadata: Metadata = {
  title: "Campus watch",
  description: "See what is happening on the Queens campus",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={campusfont.className}>
      <body className="m-0  bg-white  text-[#172823]">{children}</body>
    </html>
  );
        }
