import { Link } from "wouter";
import { Building2 } from "lucide-react";
import { cn } from "@/lib/utils";

export function Navbar() {
  const handleDummyClick = (e: React.MouseEvent) => {
    e.preventDefault();
    // Do nothing for dummy links
  };

  const navLinks = [
    { name: "製品情報", href: "#" },
    { name: "事例紹介", href: "#" },
    { name: "企業情報", href: "#" },
    { name: "採用情報", href: "#" },
  ];

  return (
    <header className="fixed top-0 inset-x-0 z-50 glass-panel border-b border-white/20 h-20 flex items-center">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full flex items-center justify-between">
        {/* Logo */}
        <Link 
          href="/" 
          className="flex items-center gap-2 group transition-transform duration-200 hover:scale-105"
        >
          <div className="w-10 h-10 bg-primary text-white rounded-xl flex items-center justify-center shadow-lg shadow-primary/20">
            <Building2 className="w-6 h-6" />
          </div>
          <span className="font-display font-bold text-xl text-foreground tracking-tight">
            デモ株式会社
          </span>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-8">
          {navLinks.map((link) => (
            <a
              key={link.name}
              href={link.href}
              onClick={handleDummyClick}
              className={cn(
                "text-sm font-medium text-muted-foreground hover:text-primary transition-colors duration-200",
                "relative after:absolute after:bottom-0 after:left-0 after:h-[2px] after:w-0 after:bg-primary after:transition-all after:duration-300 hover:after:w-full"
              )}
            >
              {link.name}
            </a>
          ))}
          <Link
            href="/chat"
            className="px-5 py-2.5 rounded-full bg-primary/10 text-primary font-semibold text-sm hover:bg-primary hover:text-white transition-all duration-300 shadow-sm"
          >
            OB/OG訪問
          </Link>
        </nav>

        {/* Mobile Menu Button (visual only for dummy) */}
        <button 
          onClick={handleDummyClick}
          className="md:hidden p-2 text-muted-foreground hover:text-foreground"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>
      </div>
    </header>
  );
}
