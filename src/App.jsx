import { BrowserRouter, Link, Routes, Route, useLocation } from 'react-router-dom';
import { lazy, Suspense, useEffect, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import Navbar from './components/Navbar';
import LoadingScreen from './components/LoadingScreen';
import WelcomeScreen from './components/WelcomeScreen';
import ErrorBoundary from './components/ErrorBoundary';
import Home from './pages/Home';
import About from './pages/About';
import Portfolio from './pages/Portfolio';
import Contact from './pages/Contact';
import './index.css';

const ProjectDetail = lazy(() => import('./pages/ProjectDetail'));
const NotFound = lazy(() => import('./pages/NotFound'));

const NAV_OFFSET = 84;
const CONTACT_EMAIL = 'kyawshein8844@gmail.com';
const LINKEDIN_URL = 'https://www.linkedin.com/in/kyaw-shein-324598400/';

const Footer = () => (
  <footer className="relative z-10 border-t border-white/10 py-6 text-center">
    <p className="text-sm text-gray-400">
      © {new Date().getFullYear()} Kyaw Shein. All rights reserved.
    </p>
    <div className="mt-3 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-sm">
      <Link to="/#portfolio" className="text-gray-300 transition-colors hover:text-white">
        Portfolio
      </Link>
      <a href={`mailto:${CONTACT_EMAIL}`} className="text-gray-300 transition-colors hover:text-white">
        {CONTACT_EMAIL}
      </a>
      <a
        href={LINKEDIN_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="text-gray-300 transition-colors hover:text-white"
      >
        LinkedIn
      </a>
    </div>
  </footer>
);

const LandingPage = ({ showWelcome, setShowWelcome }) => {
  const location = useLocation();

  useEffect(() => {
    const hash = location.hash;
    if (!hash) return undefined;

    let frame = 0;
    let attempts = 0;
    const scrollToHash = () => {
      const section = document.querySelector(hash);
      if (!section) {
        if (attempts < 30) {
          attempts += 1;
          frame = window.requestAnimationFrame(scrollToHash);
        }
        return;
      }
      const top = section.getBoundingClientRect().top + window.scrollY - NAV_OFFSET;
      window.scrollTo({ top, behavior: 'smooth' });
    };

    frame = window.requestAnimationFrame(scrollToHash);
    return () => window.cancelAnimationFrame(frame);
  }, [location.hash, location.pathname]);

  return (
    <div className="min-h-screen relative">
      <div className="aurora-bg" />
      <Navbar />
      <Home />
      <About />
      <Portfolio />
      <Contact />
      <Footer />
      <AnimatePresence>
        {showWelcome && (
          <WelcomeScreen onLoadingComplete={() => setShowWelcome(false)} />
        )}
      </AnimatePresence>
    </div>
  );
};

function App() {
  const [showWelcome, setShowWelcome] = useState(true);

  return (
    <ErrorBoundary>
    <BrowserRouter
      future={{
        v7_startTransition: true,
        v7_relativeSplatPath: true,
      }}
    >
      <Routes>
        <Route
          path="/"
          element={<LandingPage showWelcome={showWelcome} setShowWelcome={setShowWelcome} />}
        />
        <Route
          path="/project/:id"
          element={
            <>
              <Navbar />
              <Suspense fallback={<LoadingScreen />}>
                <ProjectDetail />
              </Suspense>
              <Footer />
            </>
          }
        />
        <Route
          path="*"
          element={
            <Suspense fallback={<LoadingScreen />}>
              <NotFound />
            </Suspense>
          }
        />
      </Routes>
    </BrowserRouter>
    </ErrorBoundary>
  );
}

export default App;
