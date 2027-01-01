import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

const WelcomeScreen = ({ onLoadingComplete }) => {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const duration = 2000;
    const intervalMs = 20;
    const increment = (intervalMs / duration) * 100;
    let progressValue = 0;
    let completeTimer = 0;

    const timer = setInterval(() => {
      progressValue = Math.min(progressValue + increment, 100);
      setProgress(progressValue);
      if (progressValue >= 100) {
        clearInterval(timer);
        completeTimer = window.setTimeout(onLoadingComplete, 300);
      }
    }, intervalMs);

    return () => {
      clearInterval(timer);
      if (completeTimer) window.clearTimeout(completeTimer);
    };
  }, [onLoadingComplete]);

  return (
    <motion.div
      variants={{
        enter: { opacity: 1 },
        show: { opacity: 1 },
        hide: { opacity: 1, transition: { duration: 0.4, when: 'afterChildren' } },
      }}
      initial="enter"
      animate="show"
      exit="hide"
      className="fixed inset-0 z-[9999] h-full w-full"
    >
      <div className="absolute inset-0 z-0" style={{ backgroundColor: '#0F0A1E' }} aria-hidden="true" />
      <motion.div
        variants={{
          enter: { scale: 0.5, opacity: 0 },
          show: { scale: 1, opacity: 1, transition: { duration: 0.5 } },
          hide: { opacity: 0, transition: { duration: 0.3 } },
        }}
        className="relative z-10 flex h-full w-full flex-col items-center justify-center px-6 text-center"
      >
        <h1 className="mb-4 max-w-[92vw] text-4xl font-bold leading-tight tracking-[-0.04em] text-balance sm:text-5xl md:text-7xl bg-gradient-to-r from-heading to-accent bg-clip-text text-transparent">
          Welcome To My Portfolio
        </h1>
        <p className="mb-8 text-lg leading-relaxed text-body">Loading portfolio...</p>
        
        {/* Progress Bar */}
        <div className="w-64 h-2 bg-midnight-800 rounded-full overflow-hidden mx-auto">
          <motion.div
            className="h-full bg-gradient-to-r from-accent to-status"
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.1 }}
          />
        </div>
        
        <p className="text-muted text-sm tabular-nums mt-4">{Math.round(progress)}%</p>
      </motion.div>
    </motion.div>
  );
};

export default WelcomeScreen;
