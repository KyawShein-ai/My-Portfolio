import { motion, useMotionValue, useReducedMotion, useTransform, useSpring } from 'framer-motion';
import { useEffect, useState, useRef } from 'react';

const DroppingPhoto = () => {
  const reducedMotion = useReducedMotion();
  const [startAnimation, setStartAnimation] = useState(reducedMotion);
  const [isHovered, setIsHovered] = useState(false);
  const [inView, setInView] = useState(true);
  const [prefersCoarse] = useState(() => window.matchMedia('(pointer: coarse)').matches);
  const containerRef = useRef(null);
  const idleMotion = inView && !reducedMotion;
  const canTilt = !prefersCoarse && !reducedMotion;
  
  // Mouse tracking
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  
  // Transform mouse position to rotation and movement - Enhanced for more realistic interaction
  const rotateX = useTransform(mouseY, [-300, 300], [25, -25]);
  const rotateY = useTransform(mouseX, [-300, 300], [-25, 25]);
  const moveX = useTransform(mouseX, [-300, 300], [-20, 20]);
  const moveY = useTransform(mouseY, [-300, 300], [-15, 15]);
  
  // Additional transforms for more dynamic movement
  const skewX = useTransform(mouseX, [-300, 300], [-5, 5]);
  const skewY = useTransform(mouseY, [-300, 300], [-3, 3]);
  const scale = useTransform(mouseX, [-300, 300], [0.95, 1.05]);
  
  // Smooth springs for more natural movement - Adjusted for liveliness
  const springX = useSpring(moveX, { stiffness: 150, damping: 15 });
  const springY = useSpring(moveY, { stiffness: 150, damping: 15 });
  const springRotateX = useSpring(rotateX, { stiffness: 120, damping: 18 });
  const springRotateY = useSpring(rotateY, { stiffness: 120, damping: 18 });
  const springSkewX = useSpring(skewX, { stiffness: 100, damping: 20 });
  const springSkewY = useSpring(skewY, { stiffness: 100, damping: 20 });
  const springScale = useSpring(scale, { stiffness: 200, damping: 25 });

  useEffect(() => {
    const timer = setTimeout(() => {
      setStartAnimation(true);
    }, 500);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    const node = containerRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') return undefined;
    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { rootMargin: '120px' },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  // Enhanced mouse move handler for more responsive tracking
  const handleMouseMove = (e) => {
    if (!canTilt || !containerRef.current) return;
    
    const rect = containerRef.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    
    // Calculate distance from center with enhanced sensitivity
    const x = (e.clientX - centerX) * 1.2; // Amplify movement
    const y = (e.clientY - centerY) * 1.2;
    
    mouseX.set(x);
    mouseY.set(y);
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    // Reset to center position
    mouseX.set(0);
    mouseY.set(0);
  };

  return (
    <div 
      ref={containerRef}
      className="relative w-full h-full flex items-center justify-center"
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setIsHovered(canTilt)}
      onMouseLeave={handleMouseLeave}
      style={{ perspective: '1000px' }}
    >
      {/* Connecting Line from Top - Realistic String */}
      <motion.div
        initial={reducedMotion ? false : { height: 0, opacity: 0 }}
        animate={startAnimation ? { height: '180px', opacity: 1 } : {}}
        transition={{ duration: 1.2, ease: "easeOut" }}
        className="absolute top-0 left-1/2 transform -translate-x-1/2 z-10"
        style={{ 
          top: '-80px',
          x: springX,
        }}
      >
        {/* Main String */}
        <div className="relative w-1 h-full">
          {/* String Shadow */}
          <div className="absolute inset-0 w-1 bg-gradient-to-b from-cosmic-700 to-cosmic-600 rounded-full shadow-lg" />
          {/* String Highlight */}
          <div className="absolute left-0 top-0 w-0.5 h-full bg-gradient-to-b from-prestige/60 to-prestige rounded-full" />
          {/* String Shine Effect */}
          <motion.div
            animate={idleMotion ? { opacity: [0.3, 0.7, 0.3] } : { opacity: 0.4 }}
            transition={idleMotion ? { duration: 2, repeat: Infinity } : { duration: 0.2 }}
            className="absolute left-0.5 top-0 w-px h-full bg-prestige/60 rounded-full"
          />
        </div>
      </motion.div>
      
      {/* 3D Dropping Photo Container */}
      <motion.div
        initial={reducedMotion ? false : { y: -400, opacity: 0, rotateZ: -10 }}
        animate={startAnimation ? { y: 0, opacity: 1, rotateZ: 0 } : {}}
        transition={{ 
          duration: 2, 
          delay: 0.3,
          type: "spring",
          stiffness: 80,
          damping: 12
        }}
        style={!canTilt ? undefined : {
          x: springX,
          y: springY,
          rotateX: springRotateX,
          rotateY: springRotateY,
          skewX: springSkewX,
          skewY: springSkewY,
          scale: springScale,
          transformStyle: 'preserve-3d'
        }}
        className="relative z-20"
      >
        {/* Enhanced Floating Animation */}
        <motion.div
          animate={idleMotion ? {
            y: [-8, 8, -8],
            rotateZ: [-2, 2, -2],
            x: [-3, 3, -3]
          } : { y: 0, rotateZ: 0, x: 0 }}
          transition={idleMotion ? {
            duration: 6,
            repeat: Infinity,
            ease: "easeInOut",
            times: [0, 0.5, 1]
          } : { duration: 0.2 }}
        >
          {/* Photo Frame with Enhanced 3D Effect */}
          <motion.div
            whileHover={!canTilt ? undefined : {
              scale: 1.08,
              rotateZ: 2,
              transition: { type: "spring", stiffness: 400, damping: 10 }
            }}
            className="relative w-72 h-96 transform-gpu"
            style={{ 
              transformStyle: 'preserve-3d',
              transformOrigin: 'center center'
            }}
          >
            {/* Frame Shadow (3D Depth) */}
            <div className="absolute inset-0 translate-x-2 translate-y-2 rounded-2xl bg-black/40 shadow-lg" />
            
            {/* Main Photo Frame */}
            <div className="relative h-full w-full rounded-2xl border border-white/10 bg-gradient-to-br from-accent/20 to-midnight-900 p-4 shadow-xl transform-gpu">
              {/* Frame Inner Shadow */}
              <div className="absolute inset-3 rounded-xl shadow-inner bg-gradient-to-br from-accent/10 to-transparent" />
              
              {/* Photo Container */}
              <div className="w-full h-full rounded-xl overflow-hidden relative bg-midnight-950">
                <img
                  src="/profile.jpg"
                  alt="Kyaw Shein"
                  className="h-full w-full object-cover transition-transform duration-500"
                  width="640"
                  height="800"
                  loading="lazy"
                  fetchpriority="low"
                  decoding="async"
                  data-reveal=""
                  ref={(image) => {
                    if (image?.complete && image.naturalWidth > 0) image.dataset.loaded = '1';
                  }}
                  onLoad={(event) => {
                    event.currentTarget.dataset.loaded = '1';
                  }}
                  onError={(event) => {
                    event.currentTarget.style.visibility = 'hidden';
                  }}
                  style={{
                    transform: isHovered ? 'scale(1.05)' : 'scale(1)'
                  }}
                />
                
                {/* 3D Overlay Effects */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-heading/10" />
                <div className="absolute inset-0 bg-gradient-to-br from-transparent via-transparent to-midnight-900/15" />
                
                {/* Enhanced Interactive Light Effect */}
                <motion.div
                  className="absolute inset-0"
                  animate={isHovered ? { opacity: 0.6 } : { opacity: 0.2 }}
                  transition={{ duration: 0.4 }}
                >
                  <motion.div
                    className="absolute h-40 w-40 rounded-full bg-[radial-gradient(circle,rgba(169,155,255,0.18),transparent_70%)]"
                    style={{
                      left: springRotateY,
                      top: springRotateX,
                      x: '50%',
                      y: '50%',
                      transform: 'translate(-50%, -50%)'
                    }}
                  />
                </motion.div>
                
                {/* Name Tag with 3D Effect */}
                <motion.div
                  initial={reducedMotion ? false : { y: 20, opacity: 0, z: 0 }}
                  animate={startAnimation ? { y: 0, opacity: 1, z: 10 } : {}}
                  transition={{ duration: 0.6, delay: 2 }}
                  className="absolute bottom-4 left-4 right-4"
                  style={{ transform: 'translateZ(10px)' }}
                >
                  <div className="relative overflow-hidden rounded-lg border border-prestige/35 bg-[rgba(8,6,16,0.78)] p-4 shadow-lg">
                    <h3 className="text-heading font-bold text-xl mb-1">Kyaw Shein</h3>
                    <p className="text-status text-sm font-medium">Aspiring IT Professional</p>
                    {/* Shine effect on name tag */}
                    <motion.div
                      className="absolute inset-0 bg-gradient-to-r from-transparent via-prestige/10 to-transparent rounded-lg"
                      animate={idleMotion ? { x: [-100, 200] } : { x: 0 }}
                      transition={idleMotion ? { duration: 3, repeat: Infinity, delay: 3 } : { duration: 0.2 }}
                    />
                  </div>
                </motion.div>
              </div>
              
            </div>
          </motion.div>
        </motion.div>
      </motion.div>
      
      
      {/* Interactive Glow Effect */}
      <motion.div
        className="absolute inset-0 pointer-events-none"
        animate={isHovered ? { 
          background: 'radial-gradient(circle at 50% 50%, rgba(139, 124, 255, 0.1), transparent 70%)'
        } : {}}
        transition={{ duration: 0.5 }}
      />
    </div>
  );
};

export default DroppingPhoto;