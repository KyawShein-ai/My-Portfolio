import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { motion, useReducedMotion, useScroll } from 'framer-motion';

const NAV_OFFSET = 84;

const navItems = [
  { href: '#home', label: 'Home' },
  { href: '#about', label: 'About' },
  { href: '#portfolio', label: 'Portfolio' },
  { href: '#contact', label: 'Contact' },
];

const Navbar = () => {
    const location = useLocation();
    const { scrollYProgress } = useScroll();
    const reducedMotion = useReducedMotion();
    const isHome = location.pathname === '/';
    const [isOpen, setIsOpen] = useState(false);
    const [scrolled, setScrolled] = useState(false);
    const [visibleSection, setVisibleSection] = useState("home");
    const activeSection = isHome ? visibleSection : 'portfolio';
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
        // Tab switches and async content can change the page height without scrolling.
        if (typeof ResizeObserver === 'undefined') return undefined;
        const observer = new ResizeObserver(() => {
            const range = document.documentElement.scrollHeight - window.innerHeight;
            scrollYProgress.set(range > 0 ? Math.min(1, Math.max(0, window.scrollY / range)) : 0);
        });
        observer.observe(document.body);
        return () => observer.disconnect();
    }, [scrollYProgress]);

    useEffect(() => {
        if (!isHome || typeof IntersectionObserver === 'undefined') return undefined;
        const sections = navItems.map(({ href }) => document.querySelector(href)).filter(Boolean);
        let observer;
        const watchSections = () => {
            observer?.disconnect();
            // A narrow reading line works even for sections taller than the viewport.
            const height = window.innerHeight;
            const line = Math.min(height - 1, Math.max(NAV_OFFSET + 1, Math.round(height * 0.25)));
            observer = new IntersectionObserver((entries) => {
                const current = entries.find((entry) => entry.isIntersecting);
                if (current) setVisibleSection(current.target.id);
            }, { rootMargin: `-${line}px 0px -${height - line - 1}px 0px` });
            sections.forEach((section) => observer.observe(section));
        };
        watchSections();
        window.addEventListener('resize', watchSections);
        return () => {
            window.removeEventListener('resize', watchSections);
            observer.disconnect();
        };
    }, [isHome]);

    useEffect(() => {
        if (!isOpen) {
            document.body.style.overflow = 'unset';
            return undefined;
        }
        document.body.style.overflow = 'hidden';
        return () => {
            document.body.style.overflow = 'unset';
        };
    }, [isOpen]);

    const sectionTo = (href) => (isHome ? href : `/${href}`);

    const scrollToSection = (e, href) => {
        if (!isHome) {
            setIsOpen(false);
            return;
        }
        e.preventDefault();
        const section = document.querySelector(href);
        if (section) {
            const top = section.getBoundingClientRect().top + window.scrollY - NAV_OFFSET;
            window.scrollTo({
                top: top,
                behavior: reducedMotion ? "auto" : "smooth"
            });
        }
        setIsOpen(false);
    };

    return (
        <motion.nav
            layoutRoot
            className="fixed top-0 z-50 w-full transition-colors duration-300"
            style={{
                backgroundColor: isOpen
                    ? '#1A1232'
                    : scrolled
                    ? (isCompact ? 'rgba(18, 14, 34, 0.96)' : 'rgba(18, 14, 34, 0.82)')
                    : 'transparent',
                backdropFilter: scrolled && !isCompact ? 'blur(12px)' : 'none',
                WebkitBackdropFilter: scrolled && !isCompact ? 'blur(12px)' : 'none',
                borderBottom: scrolled ? '1px solid rgba(255, 255, 255, 0.08)' : 'none'
            }}
        >
            <div className="px-6 sm:px-8 lg:px-12">
                <div className="max-w-7xl mx-auto">
                <div className="flex items-center justify-between h-16">
                    {/* Logo */}
                    <div className="flex-shrink-0">
                        <Link
                            to={sectionTo("#home")}
                            onClick={(e) => scrollToSection(e, "#home")}
                            className="text-xl font-bold tracking-tight gradient-text"
                        >
                            KYAWSHEIN
                        </Link>
                    </div>
        
                    {/* Desktop Navigation */}
                    <div className="hidden md:block">
                        <div className="ml-8 flex items-center space-x-8">
                            {navItems.map((item) => (
                                <Link
                                    key={item.label}
                                    to={sectionTo(item.href)}
                                    onClick={(e) => scrollToSection(e, item.href)}
                                    aria-current={activeSection === item.href.substring(1) ? 'location' : undefined}
                                    className="relative px-1 py-2 text-sm font-medium text-body transition-colors hover:text-accent-hover aria-[current=location]:text-heading"
                                >
                                    {item.label}
                                    {activeSection === item.href.substring(1) && (
                                        <motion.span
                                            aria-hidden="true"
                                            layoutId="nav-indicator"
                                            transition={reducedMotion ? { duration: 0 } : { type: 'spring', stiffness: 380, damping: 32 }}
                                            className="absolute inset-x-0 bottom-0 h-0.5 rounded-full bg-accent"
                                        />
                                    )}
                                </Link>
                            ))}
                        </div>
                    </div>
        
                    {/* Mobile Menu Button */}
                    <div className="md:hidden">
                        <button
                            type="button"
                            onClick={() => setIsOpen(!isOpen)}
                            aria-label={isOpen ? "Close menu" : "Open menu"}
                            aria-expanded={isOpen}
                            className={`relative p-2 text-body hover:text-heading transition-transform duration-300 ease-in-out transform ${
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

                {/* Mobile Menu */}
                <div
                    className={`md:hidden transition-all duration-300 ease-in-out ${
                        isOpen
                            ? "max-h-screen opacity-100"
                            : "max-h-0 opacity-0 overflow-hidden pointer-events-none"
                    }`}
                    aria-hidden={!isOpen}
                >
                    <div className="flex flex-col items-start py-6 space-y-4">
                        {navItems.map((item, index) => (
                            <Link
                                key={item.label}
                                to={sectionTo(item.href)}
                                tabIndex={isOpen ? 0 : -1}
                                onClick={(e) => scrollToSection(e, item.href)}
                                className={`relative inline-block px-4 py-3 text-lg font-medium transition-all duration-300 ease ${
                                    activeSection === item.href.substring(1)
                                        ? "font-semibold text-accent-hover"
                                        : "text-body hover:text-heading"
                                }`}
                                style={{
                                    transitionDelay: `${index * 100}ms`,
                                    transform: isOpen || reducedMotion ? "translateX(0)" : "translateX(50px)",
                                    opacity: isOpen ? 1 : 0,
                                }}
                            >
                                {item.label}
                                <span
                                    className={`absolute bottom-1 left-4 right-4 h-0.5 bg-accent transform origin-left transition-transform duration-300 ${
                                        activeSection === item.href.substring(1)
                                            ? "scale-x-100"
                                            : "scale-x-0"
                                    }`}
                                />
                            </Link>
                        ))}
                    </div>
                </div>
                </div>
            </div>
            <motion.div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-0.5 origin-left bg-gradient-to-r from-accent to-status opacity-75"
                style={{ scaleX: scrollYProgress }}
            />
        </motion.nav>
    );
};

export default Navbar;
