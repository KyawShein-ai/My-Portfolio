import { useState, useEffect, useCallback, useRef, memo, lazy, Suspense } from 'react';
import { Github, Linkedin, Mail, ArrowRight, Code2 } from 'lucide-react';
import { motion } from 'framer-motion';

const OrbitingSkills = lazy(() => import('../components/OrbitingSkills'));

// Memoized components for better performance
const SocialLink = memo(({ icon: Icon, href, label }) => (
  <a
    href={href}
    target="_blank"
    rel="noopener noreferrer"
    aria-label={label}
    className="group relative p-3 glass rounded-xl hover:bg-white/10 transition-all duration-300"
  >
    <Icon className="w-5 h-5 text-gray-400 group-hover:text-white transition-colors" />
    </a>
));

SocialLink.displayName = 'SocialLink';

const TechBadge = memo(({ tech }) => (
  <span className="px-4 py-2 glass rounded-full text-sm text-gray-300 hover:bg-white/10 transition-all">
    {tech}
  </span>
));

TechBadge.displayName = 'TechBadge';

const TYPING_WORDS = ['Software Development','Computer Science', 'IT Infrastructure', 'Problem Solver','Team Player'];

const Home = () => {
  const [text, setText] = useState('');
  const [isTyping, setIsTyping] = useState(true);
  const [wordIndex, setWordIndex] = useState(0);
  const [charIndex, setCharIndex] = useState(0);
  const [showScene, setShowScene] = useState(false);
  const pauseTimeoutRef = useRef(null);

  const techStack = ['HTML', 'CSS', 'Java', 'JavaScript', 'PHP', 'C#', 'React Native', 'Kotlin', 'Flutter', 'Android'];

  useEffect(() => {
    const media = window.matchMedia('(min-width: 1024px)');
    const update = () => setShowScene(media.matches);
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);

  const handleTyping = useCallback(() => {
    const word = TYPING_WORDS[wordIndex];
    if (isTyping) {
      if (charIndex < word.length) {
        setText((prev) => prev + word[charIndex]);
        setCharIndex((prev) => prev + 1);
      } else if (pauseTimeoutRef.current === null) {
        pauseTimeoutRef.current = setTimeout(() => {
          pauseTimeoutRef.current = null;
          setIsTyping(false);
        }, 2000);
      }
    } else if (charIndex > 0) {
      setText((prev) => prev.slice(0, -1));
      setCharIndex((prev) => prev - 1);
    } else {
      setWordIndex((prev) => (prev + 1) % TYPING_WORDS.length);
      setIsTyping(true);
    }
  }, [charIndex, isTyping, wordIndex]);

  useEffect(() => {
    const timeout = setTimeout(handleTyping, isTyping ? 100 : 50);
    return () => clearTimeout(timeout);
  }, [handleTyping, isTyping]);

  useEffect(() => {
    return () => {
      if (pauseTimeoutRef.current !== null) {
        clearTimeout(pauseTimeoutRef.current);
        pauseTimeoutRef.current = null;
      }
    };
  }, []);

  return (
    <section
      id="home"
      className="min-h-screen flex items-center justify-center px-6 sm:px-8 lg:px-12 pt-16 relative overflow-hidden z-10"
    >
      {/* Floating orbs */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
        <div className="absolute top-1/4 -left-48 w-96 h-96 rounded-full blur-3xl opacity-80"
             style={{ background: 'radial-gradient(circle, rgba(139, 92, 246, 0.2), transparent)' }}></div>
        <div className="absolute bottom-1/4 -right-48 w-96 h-96 rounded-full blur-3xl opacity-80"
             style={{ background: 'radial-gradient(circle, rgba(16, 185, 129, 0.15), transparent)' }}></div>
      </div>

      <div className="max-w-7xl mx-auto w-full relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          {/* Left Column - Content */}
          <div className="space-y-6 text-center lg:text-left">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="inline-block"
            >
              <span className="px-4 py-2 glass-enhanced rounded-full text-sm font-medium inline-flex items-center gap-2"
                    style={{ color: '#A78BFA' }}>
                <Code2 className="w-4 h-4" />
                Innovation for future!
              </span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold leading-tight"
            >
              <br />
              <span className="gradient-text">Kyaw Shein</span>
            </motion.h1>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.4 }}
              className="h-8 flex items-center justify-center lg:justify-start"
            >
              <span className="text-xl md:text-2xl text-gray-300 font-light">
                {text}
              </span>
              <span className="w-0.5 h-6 ml-1 animate-blink" style={{ backgroundColor: '#8B5CF6' }}></span>
            </motion.div>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.6 }}
              className="mx-auto max-w-xl text-base leading-relaxed text-gray-300 md:text-lg lg:mx-0"
            >
              I have developed a range of academic and practical projects using technologies such as HTML, CSS, JavaScript, Java, PHP, C#, React Native, Kotlin, Node.js and Flutter.
              Throughout my Computer Science studies, I have gained experience in software development, problem-solving, and collaborative project work, including participating in hackathons as both a team leader and team member.
              As a final-year Computer Science student, I am continuously expanding my technical knowledge and exploring areas beyond software development, particularly Cloud Engineering and DevOps. 
              I am eager to apply my existing technical foundation, strengthen my practical skills, and gain real-world industry experience through an internship opportunity.

            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.8 }}
              className="flex flex-wrap gap-3 justify-center lg:justify-start"
            >
              {techStack.map((tech) => (
                <TechBadge key={tech} tech={tech} />
              ))}
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 1 }}
              className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start w-full sm:w-auto"
            >
              <a href="#portfolio" className="group w-full sm:w-auto">
                <button className="relative px-8 py-3 rounded-lg font-medium transition-all duration-300 hover:scale-105 flex items-center justify-center gap-2 w-full sm:w-auto"
                        style={{
                          background: 'linear-gradient(135deg, #8B5CF6, #10B981)',
                          boxShadow: '0 4px 20px rgba(139, 92, 246, 0.3)'
                        }}
                        onMouseEnter={(e) => e.currentTarget.style.boxShadow = '0 8px 30px rgba(139, 92, 246, 0.5), 0 4px 15px rgba(16, 185, 129, 0.3)'}
                        onMouseLeave={(e) => e.currentTarget.style.boxShadow = '0 4px 20px rgba(139, 92, 246, 0.3)'}>
                  View Projects
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </button>
              </a>
              <a href="#contact" className="w-full sm:w-auto">
                <button className="px-8 py-3 glass-enhanced rounded-lg font-medium transition-all duration-300 hover:scale-105 w-full sm:w-auto"
                        style={{ border: '1px solid rgba(139, 92, 246, 0.3)' }}
                        onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(139, 92, 246, 0.1)'}
                        onMouseLeave={(e) => e.currentTarget.style.background = 'rgba(255, 255, 255, 0.03)'}>
                  Contact Me
                </button>
              </a>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 1.2 }}
              className="flex gap-4 justify-center lg:justify-start pt-4"
            >
              <SocialLink icon={Github} href="https://github.com/KyawShein-ai" label="GitHub" />
              <SocialLink icon={Linkedin} href="https://www.linkedin.com/in/kyaw-shein-324598400/?lipi=urn%3Ali%3Apage%3Ad_flagship3_profile_view_base_contact_details%3BMEzaE%2FYCRYuj0PvnB%2BtNHA%3D%3D" label="LinkedIn" />
              <SocialLink icon={Mail} href="mailto:kyawshein8844@gmail.com" label="Email" />
            </motion.div>
          </div>

          {/* Right Column - 3D Orbiting Skills Animation */}
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="relative hidden lg:flex items-center justify-center"
          >
            {/* Circular Container */}
            <div className="relative w-[700px] h-[700px] rounded-full overflow-hidden"
                 style={{
                   background: 'radial-gradient(circle, rgba(139, 92, 246, 0.1) 0%, rgba(16, 185, 129, 0.05) 50%, transparent 100%)',
                   border: '2px solid rgba(139, 92, 246, 0.2)',
                   boxShadow: '0 0 60px rgba(139, 92, 246, 0.3), inset 0 0 60px rgba(16, 185, 129, 0.1)'
                 }}>
              {showScene ? (
                <Suspense
                  fallback={
                    <div
                      className="h-full w-full animate-pulse rounded-full"
                      style={{ background: 'radial-gradient(circle, rgba(139, 92, 246, 0.18), transparent 70%)' }}
                      aria-hidden="true"
                    />
                  }
                >
                  <OrbitingSkills profileImage="/profile.jpg" />
                </Suspense>
              ) : (
                <div
                  className="h-full w-full rounded-full"
                  style={{ background: 'radial-gradient(circle, rgba(139, 92, 246, 0.18), transparent 70%)' }}
                  aria-hidden="true"
                />
              )}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default memo(Home);
