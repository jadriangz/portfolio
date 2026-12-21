import { Geist_Mono, Hanken_Grotesk } from "next/font/google";

const sans = Hanken_Grotesk({ variable: "--font-hanken", subsets: ["latin"] });
// Only for code inside the cases: not worth delaying the first render.
const mono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"], preload: false });

export const fontVariables = `${sans.variable} ${mono.variable}`;
