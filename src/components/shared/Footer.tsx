import Link from "next/link";
import BrandLogo from "./BrandLogo";

const Footer = () => {
    return (
        <footer className="border-t border-slate-800 bg-slate-900">
            <div className="container mx-auto flex flex-col items-center gap-4 px-4 py-10 text-center">
                <Link href="/" className="w-fit">
                    <BrandLogo />
                </Link>

                <p className="max-w-md text-sm leading-6 text-slate-400">
                    Making healthcare more accessible through seamless
                    doctor appointments and digital healthcare solutions.
                </p>

                <nav className="flex flex-wrap items-center justify-center gap-4">
                    <Link
                        href="/"
                        className="text-sm text-slate-300 transition-colors hover:text-blue-400"
                    >
                        Home
                    </Link>

                    <span className="size-1 rounded-full bg-slate-600" />

                    <Link
                        href="/consultation"
                        className="text-sm text-slate-300 transition-colors hover:text-blue-400"
                    >
                        Consultation
                    </Link>
                </nav>
            </div>

            <div className="border-t border-slate-800 bg-slate-950 px-4 py-5 text-center">
                <p className="text-xs leading-5 text-slate-400">
                    © {new Date().getFullYear()} Tarevia Healthcare
                    Technologies. All rights reserved.
                </p>
            </div>
        </footer>
    );
};

export default Footer;