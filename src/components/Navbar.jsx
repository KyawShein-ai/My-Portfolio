import { useState, useEffect } from 'react';
import { Menu, X } from 'lucide-react';

const navItems = [
  { href: '#home', label: 'Home' },
  { href: '#about', label: 'About' },
  { href: '#portfolio', label: 'Portfolio' },
  { href: '#contact', label: 'Contact' },
];

const Navbar = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [scrolled, setScrolled] = useState(false);
    const [activeSection, setActiveSection] = useState("home");
    const [isCompact, setIsCompact] = useState(() => window.matchMedia('(max-width: 767px)').matches);

    useEffect(() => {
        const media = window.matchMedia('(max-width: 767px)');
        const onChange = () => setIsCompact(media.matches);
        media.addEventListener('change', onChange);
        return () => media.removeEventListener('change', onChange);
    }, []);

    useEffect(() => {
        let frame = 0;
        const handleScroll = () => {
            if (frame) return;
            frame = window.requestAnimationFrame(() => {
                frame = 0;
                const nextScrolled = window.scrollY > 20;
                setScrolled((prev) => (prev === nextScrolled ? prev : nextScrolled));
            });
        };

        window.addEventListener("scroll", handleScroll, { passive: true });
        handleScroll();
        return () => {
            window.removeEventListener("scroll", handleScroll);
            if (frame) window.cancelAnimationFrame(frame);
        };
    }, []);

    useEffect(() => {
        if (typeof IntersectionObserver === 'undefined') return undefined;
        let sectionObserver;
        const visible = new Map();
        const watchSections = () => {
            const sections = navItems
                .map((item) => document.querySelector(item.href))
                .filter(Boolean);
            if (sections.length < navItems.length) return false;
            sectionObserver = new IntersectionObserver((entries) => {
                entries.forEach((entry) => {
                    visible.set(entry.target.id, entry.isIntersecting ? entry.intersectionRatio : 0);
                });
                let bestId = '';
                let bestRatio = 0;
                visible.forEach((ratio, id) => {
                    if (ratio > bestRatio) {
                        bestRatio = ratio;
                        bestId = id;
                    }
                });
                if (bestId) setActiveSection((prev) => (prev === bestId ? prev : bestId));
            }, { rootMargin: '-20% 0px -55% 0px', threshold: [0.15, 0.4, 0.75] });
            sections.forEach((section) => sectionObserver.observe(section));
            return true;
        };

        if (watchSections()) return () => sectionObserver.disconnect();

        const domObserver = new MutationObserver(() => {
            if (watchSections()) domObserver.disconnect();
        });
        domObserver.observe(document.body, { childList: true, subtree: true });
        return () => {
            domObserver.disconnect();
            if (sectionObserver) sectionObserver.disconnect();
        };
    }, []);

    useEffect(() => {
        if (isOpen) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = 'unset';
        }
    }, [isOpen]);

    const scrollToSection = (e, href) => {
        e.preventDefault();
        const section = document.querySelector(href);
        if (section) {
            const top = section.offsetTop - 100;
            window.scrollTo({
                top: top,
                behavior: "smooth"
            });
        }
        setIsOpen(false);
    };

    return (
        <nav
            className="fixed top-0 z-50 w-full transition-colors duration-300"
            style={{
                backgroundColor: isOpen
                    ? '#1A1232'
                    : scrolled
                    ? (isCompact ? 'rgba(26, 18, 50, 0.96)' : 'rgba(26, 18, 50, 0.8)')
                    : 'transparent',
                backdropFilter: scrolled && !isCompact ? 'blur(12px)' : 'none',
                WebkitBackdropFilter: scrolled && !isCompact ? 'blur(12px)' : 'none',
                borderBottom: scrolled ? '1px solid rgba(139, 92, 246, 0.1)' : 'none'
            }}
        >
            <div className="mx-auto px-[5%] sm:px-[5%] lg:px-[10%]">
                <div className="flex items-center justify-between h-16">
                    {/* Logo */}
                    <div className="flex-shrink-0">
                        <a
                            href="#home"
                            onClick={(e) => scrollToSection(e, "#home")}
                            className="text-xl font-bold"
                            style={{
                                background: 'linear-gradient(135deg, #A78BFA, #10B981)',
                                WebkitBackgroundClip: 'text',
                                WebkitTextFillColor: 'transparent',
                                backgroundClip: 'text'
                            }}
                        >
                            KYAWSHEIN
                        </a>
                    </div>
        
                    {/* Desktop Navigation */}
                    <div className="hidden md:block">
                        <div className="ml-8 flex items-center space-x-8">
                            {navItems.map((item) => (
                                <a
                                    key={item.label}
                                    href={item.href}
                                    onClick={(e) => scrollToSection(e, item.href)}
                                    className="group relative px-1 py-2 text-sm font-medium"
                                >
                                    <span
                                        className={`relative z-10 transition-colors duration-300 ${
                                            activeSection === item.href.substring(1)
                                                ? "font-semibold"
                                                : "text-slate-300 group-hover:text-white"
                                        }`}
                                        style={activeSection === item.href.substring(1) ? {
                                            background: 'linear-gradient(135deg, #A78BFA, #10B981)',
                                            WebkitBackgroundClip: 'text',
                                            WebkitTextFillColor: 'transparent',
                                            backgroundClip: 'text'
                                        } : {}}
                                    >
                                        {item.label}
                                    </span>
                                    <span
                                        className={`absolute bottom-0 left-0 w-full h-0.5 transform origin-left transition-transform duration-300 ${
                                            activeSection === item.href.substring(1)
                                                ? "scale-x-100"
                                                : "scale-x-0 group-hover:scale-x-100"
                                        }`}
                                        style={{ background: 'linear-gradient(90deg, #8B5CF6, #10B981)' }}
                                    />
                                </a>
                            ))}
                        </div>
                    </div>
        
                    {/* Mobile Menu Button */}
                    <div className="md:hidden">
                        <button
                            onClick={() => setIsOpen(!isOpen)}
                            className={`relative p-2 text-slate-300 hover:text-white transition-transform duration-300 ease-in-out transform ${
                                isOpen ? "rotate-90 scale-125" : "rotate-0 scale-100"
                            }`}
                        >
                            {isOpen ? (
                                <X className="w-6 h-6" />
                            ) : (
                                <Menu className="w-6 h-6" />
                            )}
                        </button>
                    </div>
                </div>
            </div>
        
            {/* Mobile Menu */}
            <div
                className={`md:hidden transition-all duration-300 ease-in-out ${
                    isOpen
                        ? "max-h-screen opacity-100"
                        : "max-h-0 opacity-0 overflow-hidden"
                }`}
            >
                <div className="px-4 py-6 space-y-4">
                    {navItems.map((item, index) => (
                        <a
                            key={item.label}
                            href={item.href}
                            onClick={(e) => scrollToSection(e, item.href)}
                            className={`block px-4 py-3 text-lg font-medium transition-all duration-300 ease ${
                                activeSection === item.href.substring(1)
                                    ? "font-semibold"
                                    : "text-slate-300 hover:text-white"
                            }`}
                            style={{
                                ...(activeSection === item.href.substring(1) ? {
                                    background: 'linear-gradient(135deg, #A78BFA, #10B981)',
                                    WebkitBackgroundClip: 'text',
                                    WebkitTextFillColor: 'transparent',
                                    backgroundClip: 'text'
                                } : {}),
                                transitionDelay: `${index * 100}ms`,
                                transform: isOpen ? "translateX(0)" : "translateX(50px)",
                                opacity: isOpen ? 1 : 0,
                            }}
                        >
                            {item.label}
                        </a>
                    ))}
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
