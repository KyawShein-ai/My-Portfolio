import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { lazy, Suspense, useEffect, useState } from 'react';
import { AnimatePresence, MotionConfig, useReducedMotion } from 'framer-motion';
import Navbar from './components/Navbar';
import LoadingScreen from './components/LoadingScreen';
import WelcomeScreen from './components/WelcomeScreen';
import ErrorBoundary from './components/ErrorBoundary';
import Home from './pages/Home';
import About from './pages/About';
import Portfolio from './pages/Portfolio';
import Contact from './pages/Contact';

const ProjectDetail = lazy(() => import('./pages/ProjectDetail'));
const NotFound = lazy(() => import('./pages/NotFound'));

const NAV_OFFSET = 84;

const Footer = () => (
  <footer className="relative z-10 border-t border-white/10 py-6 text-center">
    <p className="text-sm text-muted">
      © {new Date().getFullYear()} Kyaw Shein. All rights reserved.
    </p>
  </footer>
);

const LandingPage = ({ showWelcome, setShowWelcome }) => {
  const location = useLocation();
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const hash = location.hash;
    if (!hash) return undefined;

    let frame = 0;
    let attempts = 0;
    const scrollToHash = () => {
      let section = null;
      try {
        section = document.querySelector(hash);
      } catch {
        return;
      }
      if (!section) {
        if (attempts < 30) {
          attempts += 1;
          frame = window.requestAnimationFrame(scrollToHash);
        }
        return;
      }
      const top = section.getBoundingClientRect().top + window.scrollY - NAV_OFFSET;
      window.scrollTo({ top, behavior: reducedMotion ? 'auto' : 'smooth' });
    };

    frame = window.requestAnimationFrame(scrollToHash);
    return () => window.cancelAnimationFrame(frame);
  }, [location.hash, location.pathname, reducedMotion]);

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
        {showWelcome && !reducedMotion && (
          <WelcomeScreen onLoadingComplete={() => setShowWelcome(false)} />
        )}
      </AnimatePresence>
    </div>
  );
};

function App() {
  const [showWelcome, setShowWelcome] = useState(true);

  return (
    <MotionConfig reducedMotion="user">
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
    </MotionConfig>
  );
}

export default App;
