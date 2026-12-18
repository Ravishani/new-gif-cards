import { Montserrat } from "next/font/google";
import "./globals.css";
import ConditionalHeader from "./components/ConditionalHeader";
import ConditionalFooter from "./components/ConditionalFooter";

const montserrat = Montserrat({
    variable: "--font-montserrat",
    subsets: ["latin"],
    display: "swap",
});

export const metadata = {
    title: "Gift Card",
    description: "Discover thoughtful gifting experiences.",
};

export default function RootLayout({ children }) {
    return (
        <html
            lang="en"
            data-scroll-behavior="smooth"
            className={`${montserrat.variable} h-full antialiased`}
        >
            <body className="min-h-full flex flex-col font-sans">
                <ConditionalHeader />
                {children}
                <ConditionalFooter />
            </body>
        </html>
    );
}