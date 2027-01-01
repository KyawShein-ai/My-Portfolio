import { useState, useEffect, useCallback, useRef, memo } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import { Github, Code, Award, Boxes, Eye, ChevronDown, X } from 'lucide-react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { parseList } from '../utils/parseList';
import { readStoredArray, writeStoredArray } from '../utils/readStoredArray';
import { hideBrokenImage, markCompleteImage, safeHttpUrl, safeImageSrc, showLoadedImage } from '../utils/safeUrl';
import { loadPortfolio } from '../utils/earlyData';

const ProjectCard = memo(({ project, index }) => {
  const techItems = parseList(project.TechStack);
  const imageSrc = safeImageSrc(project.Img);
  const codeUrl = safeHttpUrl(project.Github);
  return (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    whileInView={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.4, delay: Math.min(index, 2) * 0.05 }}
    viewport={{ once: true, margin: '80px' }}
    className="glass-enhanced rounded-2xl overflow-hidden group card-hover flex h-full flex-col"
  >
    <div className="aspect-video overflow-hidden bg-gradient-to-br from-accent/10 to-midnight-900">
      {imageSrc ? (
        <img
          src={imageSrc}
          alt={project.Title || 'Project'}
          className="project-cover h-full w-full object-cover"
          width="640"
          height="360"
          loading={index === 0 ? 'eager' : 'lazy'}
          fetchpriority={index === 0 ? 'high' : 'low'}
          decoding="async"
          data-reveal=""
          ref={markCompleteImage}
          onLoad={showLoadedImage}
          onError={hideBrokenImage}
        />
      ) : (
        <div className="w-full h-full flex items-center justify-center">
          <span className="text-muted text-6xl">🚀</span>
        </div>
      )}
    </div>
    <div className="flex flex-1 flex-col gap-4 p-6 relative z-10">
      <h3 className="text-xl font-bold text-heading group-hover:gradient-text transition-colors line-clamp-2">
        {project.Title}
      </h3>
      <p className="text-body line-clamp-2">{project.Description}</p>
      
      {techItems.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {techItems.slice(0, 3).map((tech, i) => (
            <span
              key={i}
              className="px-3 py-1 text-xs bg-accent/10 text-violet-200 rounded-full"
            >
              {tech}
            </span>
          ))}
          {techItems.length > 3 && (
            <span className="px-3 py-1 text-xs bg-accent/10 text-violet-200 rounded-full">
              +{techItems.length - 3}
            </span>
          )}
        </div>
      )}
      
      <div className="mt-auto flex gap-3 pt-2">
        {/* View Details Button */}
        <Link
          to={`/project/${project.id}`}
          className="action-primary flex-auto px-3 py-2 rounded-lg text-sm font-semibold motion-safe:hover:scale-105 transition flex items-center justify-center gap-2"
        >
          <Eye className="w-4 h-4" />
          View Details
        </Link>
        
        {/* Code button */}
        {codeUrl && (
          <a
            href={codeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-auto px-3 py-2 glass-enhanced border-accent/30 hover:border-accent-hover text-heading rounded-lg text-sm font-medium transition-colors flex items-center justify-center gap-2"
          >
            <Github className="w-4 h-4" />
            Code
          </a>
        )}
      </div>
    </div>
  </motion.div>
  );
});

ProjectCard.displayName = 'ProjectCard';

// Tech Stack Icons Data
const techStacks = [
  { icon: 'html.svg', language: 'HTML' },
  { icon: 'css.svg', language: 'CSS' },
  { icon: 'javascript.svg', language: 'JavaScript' },
  { icon: 'reactjs.svg', language: 'ReactJS' },
  { icon: 'bootstrap.svg', language: 'Bootstrap' },
  { icon: 'php.svg', language: 'PHP' },
  { icon: 'csharp.svg', language: 'C#' },
  { icon: 'java.svg', language: 'Java' },
  { icon: 'mysql.svg', language: 'MySQL' },
  { icon: 'xampp.svg', language: 'XAMPP' },
  { icon: 'github.svg', language: 'GitHub' },
  { icon: 'git.svg', language: 'Git' },
  { icon: 'flutter.svg', language: 'Flutter' },
  { icon: 'kotlin.svg', language: 'Kotlin' },
  { icon: 'supabase.svg', language: 'Supabase' },
  { icon: 'firebase.svg', language: 'Firebase' },
  { icon: 'vercel.svg', language: 'Vercel' },
  { icon: 'mongodb.svg', language: 'MongoDB' },
];

const TechStackCard = memo(({ stack }) => (
  <motion.div
    initial={{ opacity: 0, scale: 0.8 }}
    whileInView={{ opacity: 1, scale: 1 }}
    viewport={{ once: true }}
    className="glass-enhanced rounded-2xl p-6 flex flex-col items-center justify-center gap-4 group card-hover"
  >
    <div className="w-16 h-16 flex items-center justify-center">
      <img
        src={`/${stack.icon}`}
        alt={stack.language}
        className="h-12 w-12 object-contain"
        width="48"
        height="48"
        loading="lazy"
        decoding="async"
        onError={(e) => {
          e.target.style.display = 'none';
          e.target.nextSibling.style.display = 'block';
        }}
      />
      <span className="text-4xl hidden">🔧</span>
    </div>
    <p className="text-sm font-medium text-body group-hover:text-heading transition-colors">
      {stack.language}
    </p>
  </motion.div>
));

TechStackCard.displayName = 'TechStackCard';

const CertificateCard = memo(({ img, index, onPreview }) => {
  const imageSrc = safeImageSrc(img);
  if (!imageSrc) return null;
  return (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    whileInView={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.4, delay: Math.min(index, 2) * 0.05 }}
    viewport={{ once: true, margin: '80px' }}
    className="glass rounded-2xl overflow-hidden border-prestige/20 hover:border-prestige/60 transition-colors duration-300"
  >
    <button
      type="button"
      onClick={(event) => onPreview(imageSrc, event.currentTarget)}
      className="block w-full cursor-zoom-in"
      aria-label={`Enlarge certificate ${index + 1}`}
    >
      <img
        src={imageSrc}
        alt={`Certificate ${index + 1}`}
        className="aspect-[4/3] w-full bg-black/20 object-contain"
        width="640"
        height="480"
        loading="lazy"
        decoding="async"
        data-reveal=""
        ref={markCompleteImage}
        onLoad={showLoadedImage}
        onError={hideBrokenImage}
      />
    </button>
  </motion.div>
  );
});

CertificateCard.displayName = 'CertificateCard';

const Portfolio = () => {
  const reducedMotion = useReducedMotion();
  const [activeTab, setActiveTab] = useState('projects');
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [projects, setProjects] = useState(() => readStoredArray('projects'));
  const [certificates, setCertificates] = useState(() => readStoredArray('certificates'));
  const [loading, setLoading] = useState(() => readStoredArray('projects').length === 0);
  const [previewSrc, setPreviewSrc] = useState('');
  const closePreviewRef = useRef(null);
  const previewTriggerRef = useRef(null);
  const dropdownRef = useRef(null);

  const tabs = [
    { id: 'projects', label: 'Projects', icon: Code },
    { id: 'certificates', label: 'Certificates', icon: Award },
    { id: 'techstack', label: 'Tech Stack', icon: Boxes },
  ];

  const activeTabData = tabs.find(tab => tab.id === activeTab);

  const handleTabChange = (tabId) => {
    setActiveTab(tabId);
    setIsDropdownOpen(false);
    setPreviewSrc('');
  };

  const openCertificate = useCallback((src, trigger) => {
    previewTriggerRef.current = trigger;
    setPreviewSrc(src);
  }, []);

  const fetchData = useCallback(async (isCurrent) => {
    try {
      const [projectsResponse, certificatesResponse] = await loadPortfolio();

      if (projectsResponse.error) throw projectsResponse.error;
      if (certificatesResponse.error) throw certificatesResponse.error;
      if (!isCurrent()) return;

      const nextProjects = projectsResponse.data || [];
      const nextCertificates = certificatesResponse.data || [];
      setProjects(nextProjects);
      setCertificates(nextCertificates);
      writeStoredArray('projects', nextProjects);
      writeStoredArray('certificates', nextCertificates);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      if (isCurrent()) setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetchData(() => active);
    return () => {
      active = false;
    };
  }, [fetchData]);

  useEffect(() => {
    if (!isDropdownOpen) return undefined;
    const onPointerDown = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsDropdownOpen(false);
      }
    };
    const onKey = (event) => {
      if (event.key === 'Escape') setIsDropdownOpen(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('click', onPointerDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('click', onPointerDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [isDropdownOpen]);

  useEffect(() => {
    if (!previewSrc) return undefined;
    const onKey = (event) => {
      if (event.key === 'Escape') setPreviewSrc('');
    };
    document.addEventListener('keydown', onKey);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closePreviewRef.current?.focus();
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [previewSrc]);

  return (
    <section id="portfolio" className="min-h-screen py-20 px-6 sm:px-8 lg:px-12 relative z-10">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h2 className="text-4xl md:text-5xl font-bold gradient-text mb-4">
            Portfolio Showcase
          </h2>
          <p className="mx-auto max-w-2xl text-lg leading-relaxed text-body">
            Academic and practical projects.
            <br />
            Each one solves a real challenge.
          </p>
        </motion.div>

        {/* Main Layout with Sidebar */}
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Sidebar Navigation - Desktop */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
            className="hidden lg:block lg:w-64 flex-shrink-0"
          >
            <motion.div layoutRoot className="glass-enhanced rounded-2xl p-4 sticky top-24">
              <div className="space-y-2">
                {tabs.map((tab) => {
                  const Icon = tab.icon;
                  const isActive = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => handleTabChange(tab.id)}
                      aria-pressed={isActive}
                      className={`relative isolate w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-colors duration-200 ${
                        isActive
                          ? 'text-heading'
                          : 'text-body hover:text-heading hover:bg-white/5'
                      }`}
                    >
                      {isActive && (
                        <motion.span
                          aria-hidden="true"
                          layoutId="portfolio-tab"
                          transition={reducedMotion ? { duration: 0 } : { type: 'spring', stiffness: 420, damping: 34 }}
                          className="pointer-events-none absolute inset-0 -z-10 rounded-xl border border-accent/40 bg-accent/15"
                        />
                      )}
                      <Icon className="w-5 h-5" />
                      <span className="font-medium">{tab.label}</span>
                    </button>
                  );
                })}
              </div>
            </motion.div>
          </motion.div>

          {/* Dropdown Navigation - Mobile */}
          <div ref={dropdownRef} className="lg:hidden relative">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
          >
            <button
              type="button"
              onClick={() => setIsDropdownOpen(!isDropdownOpen)}
              aria-expanded={isDropdownOpen}
              aria-haspopup="listbox"
              className="w-full glass-enhanced border-accent/20 rounded-xl px-6 py-4 flex items-center justify-between text-heading hover:bg-white/5 transition-colors"
            >
              <div className="flex items-center gap-3">
                {activeTabData && (
                  <>
                    <activeTabData.icon className="w-5 h-5" />
                    <span className="font-medium">{activeTabData.label}</span>
                  </>
                )}
              </div>
              <ChevronDown
                className={`w-5 h-5 transition-transform duration-300 ${
                  isDropdownOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            <AnimatePresence>
              {isDropdownOpen && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.2 }}
                  className="absolute top-full left-0 right-0 mt-2 glass-enhanced border-accent/20 rounded-xl p-2 z-50 shadow-xl"
                >
                  {tabs.map((tab) => {
                    const Icon = tab.icon;
                    const isActive = activeTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        onClick={() => handleTabChange(tab.id)}
                        className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 ${
                          isActive
                            ? 'text-heading bg-accent/15'
                            : 'text-body hover:text-heading hover:bg-white/5'
                        }`}
                      >
                        <Icon className="w-5 h-5" />
                        <span className="font-medium">{tab.label}</span>
                      </button>
                    );
                  })}
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
          </div>

          {/* Content Area */}
          <div className="flex-1">
            <AnimatePresence mode="wait">
              {/* Projects Tab */}
              {activeTab === 'projects' && (
                <motion.div
                  key="projects"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.3 }}
                >
                  {loading ? (
                    <div className="flex items-center justify-center py-20">
                      <div className="animate-spin rounded-full h-12 w-12 border-4 border-white/10 border-t-accent"></div>
                    </div>
                  ) : projects.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 gap-6 items-stretch">
                      {projects.map((project, index) => (
                        <ProjectCard key={project.id} project={project} index={index} />
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-20 glass-enhanced rounded-2xl">
                      <p className="text-body text-lg">
                        Projects will appear here soon.
                      </p>
                    </div>
                  )}
                </motion.div>
              )}

              {/* Certificates Tab */}
              {activeTab === 'certificates' && (
                <motion.div
                  key="certificates"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.3 }}
                >
                  {loading ? (
                    <div className="flex items-center justify-center py-20">
                      <div className="animate-spin rounded-full h-12 w-12 border-4 border-white/10 border-t-accent"></div>
                    </div>
                  ) : certificates.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 gap-6">
                      {certificates.map((cert, index) => (
                        <CertificateCard key={cert.id} img={cert.Img} index={index} onPreview={openCertificate} />
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-20 glass-enhanced rounded-2xl">
                      <p className="text-body text-lg">
                        Certificates will appear here soon.
                      </p>
                    </div>
                  )}
                </motion.div>
              )}

              {/* Tech Stack Tab */}
              {activeTab === 'techstack' && (
                <motion.div
                  key="techstack"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.3 }}
                >
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
                    {techStacks.map((stack) => (
                      <TechStackCard key={stack.language} stack={stack} />
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
      {createPortal(
        <AnimatePresence onExitComplete={() => previewTriggerRef.current?.focus({ preventScroll: true })}>
          {previewSrc && (
            <motion.div
              key={previewSrc}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: reducedMotion ? 0 : 0.2 }}
              className="fixed inset-0 z-[80] flex items-center justify-center bg-black/90 px-4 pb-4 pt-20 sm:p-4"
              role="dialog"
              aria-modal="true"
              aria-label="Certificate preview"
              onClick={() => setPreviewSrc('')}
            >
              <button
                ref={closePreviewRef}
                type="button"
                onClick={() => setPreviewSrc('')}
                className="absolute right-4 top-4 z-10 rounded-full bg-white/10 p-3 text-heading hover:text-accent-hover"
                aria-label="Close certificate preview"
              >
                <X className="h-6 w-6" />
              </button>
              <motion.img
                initial={{ scale: reducedMotion ? 1 : 0.96 }}
                animate={{ scale: 1 }}
                exit={{ scale: reducedMotion ? 1 : 0.96, transition: { duration: reducedMotion ? 0 : 0.16 } }}
                transition={{ type: 'spring', stiffness: 320, damping: 28 }}
                src={previewSrc}
                alt="Certificate preview"
                className="max-h-[calc(100vh-6.5rem)] max-w-full object-contain sm:max-h-[85vh] ring-1 ring-prestige/30"
                loading="eager"
                fetchpriority="high"
                decoding="async"
                onClick={(event) => event.stopPropagation()}
                onError={hideBrokenImage}
              />
            </motion.div>
          )}
        </AnimatePresence>,
        document.body,
      )}
    </section>
  );
};

export default Portfolio;
