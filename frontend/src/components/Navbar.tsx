"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

export default function Navbar() {
  const pathname = usePathname();

  const links = [
    { href: "/", label: "Dashboard" },
    { href: "/signals", label: "Signals" },
    { href: "/trades", label: "Trades" },
    { href: "/learning", label: "Learning" },
  ];

  return (
    <nav className="border-b border-white/10 bg-deep/80 backdrop-blur-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <span className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-neon-cyan to-neon-pink">
                TRADING BOT 3.0
              </span>
            </div>
            <div className="hidden md:block">
              <div className="ml-10 flex items-baseline space-x-4">
                {links.map((link) => {
                  const isActive = pathname === link.href;
                  return (
                    <Link
                      key={link.href}
                      href={link.href}
                      className={`px-3 py-2 rounded-md text-sm font-medium transition-all duration-300 ${
                        isActive
                          ? "bg-neon-cyan/10 text-neon-cyan shadow-[0_0_10px_rgba(0,245,255,0.2)] border border-neon-cyan/30"
                          : "text-gray-300 hover:text-white hover:bg-white/5"
                      }`}
                    >
                      {link.label}
                    </Link>
                  );
                })}
              </div>
            </div>
          </div>
          <div>
            <div className="h-2 w-2 rounded-full bg-neon-green/50 animate-pulse"></div>
          </div>
        </div>
      </div>
    </nav>
  );
}
