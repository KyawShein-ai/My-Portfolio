import { useEffect, useMemo, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { supabase } from '../config/supabase';
import { ArrowLeft, Github, Code, Layers, Star, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { parseList, parseProjectImages } from '../utils/parseList';
import { hideBrokenImage, safeHttpUrl, safeImageSrc, showLoadedImage } from '../utils/safeUrl';

const ProjectDetail = () => {
  const { id } = useParams();
  const reducedMotion = useReducedMotion();
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [isFullScreen, setIsFullScreen] = useState(false);
  const [fullScreenIndex, setFullScreenIndex] = useState(0);
  const [visibleThumbCount, setVisibleThumbCount] = useState(0);
  const [painted, setPainted] = useState({ projectId: null, slides: [] });

  // Fetch project data
  useEffect(() => {
    let active = true;

    const fetchProject = async () => {
      try {
        const { data, error } = await supabase
          .from('projects')
          .select('id, "Title", "Description", "Img", "Github", "TechStack", "Features", "Images"')
          .eq('id', id)
          .single();

        if (error) throw error;
        if (active) setProject(data);
      } catch (error) {
        console.error('Error fetching project:', error);
        if (active) setProject(null);
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchProject();
    return () => {
      active = false;
    };
  }, [id]);

  useEffect(() => {
    if (project?.Title) {
      document.title = `${project.Title} | Kyaw Shein`;
    }
  }, [project]);

  useEffect(() => {
    return () => {
      document.title = 'Kyaw Shein';
    };
  }, []);

  const images = useMemo(
    () => parseProjectImages(project).map(safeImageSrc).filter(Boolean),
    [project],
  );

  const activeIndex = images.length ? currentImageIndex % images.length : 0;
  const upcomingIndex = images.length > 1 ? (activeIndex + 1) % images.length : activeIndex;
  const currentSrc = images[activeIndex] || '';
  let paintedSlides = painted.slides;
  if (painted.projectId !== id) {
    paintedSlides = currentSrc ? [currentSrc] : [];
    setPainted({ projectId: id, slides: paintedSlides });
  } else if (currentSrc && painted.slides[painted.slides.length - 1] !== currentSrc) {
    paintedSlides = [...painted.slides, currentSrc].slice(-2);
    setPainted({ projectId: id, slides: paintedSlides });
  } else if (!currentSrc && painted.slides.length > 0) {
    paintedSlides = [];
    setPainted({ projectId: id, slides: [] });
  }

  useEffect(() => {
    setVisibleThumbCount(images.length ? 1 : 0);
  }, [images]);

  useEffect(() => {
    if (visibleThumbCount >= images.length) return undefined;
    const timer = window.setTimeout(() => {
      setVisibleThumbCount((count) => Math.min(count + 1, images.length));
    }, 400);
    return () => window.clearTimeout(timer);
  }, [visibleThumbCount, images.length]);

  useEffect(() => {
    if (images.length < 2) return undefined;
    const upcoming = new Image();
    upcoming.decoding = 'async';
    upcoming.src = images[upcomingIndex];
    return undefined;
  }, [images, upcomingIndex]);

  useEffect(() => {
    if (!isFullScreen || images.length < 2) return undefined;
    const upcoming = new Image();
    upcoming.decoding = 'async';
    upcoming.src = images[(fullScreenIndex + 1) % images.length];
    return undefined;
  }, [isFullScreen, fullScreenIndex, images]);

  // Auto-scroll main carousel
  useEffect(() => {
    if (reducedMotion || images.length <= 1) return;

    const interval = setInterval(() => {
      setCurrentImageIndex((prevIndex) => (prevIndex + 1) % images.length);
    }, 3000);

    return () => clearInterval(interval);
  }, [images, reducedMotion]);

  // Auto-scroll fullscreen carousel
  useEffect(() => {
    if (reducedMotion || !isFullScreen || images.length <= 1) return;

    const interval = setInterval(() => {
      setFullScreenIndex((prevIndex) => (prevIndex + 1) % images.length);
    }, 3000);

    return () => clearInterval(interval);
  }, [isFullScreen, images, reducedMotion]);

  useEffect(() => {
    if (!isFullScreen) return undefined;
    const onKey = (event) => {
      if (event.key === 'Escape') setIsFullScreen(false);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [isFullScreen]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center relative">
        <div className="aurora-bg" />
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-white/10 border-t-accent"></div>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="min-h-screen flex items-center justify-center relative">
        <div className="aurora-bg" />
        <div className="text-center relative z-10">
          <h2 className="text-2xl font-bold gradient-text mb-4">Project not found</h2>
          <Link to="/" className="hover:underline text-accent hover:text-accent-hover">
            Go back home
          </Link>
        </div>
      </div>
    );
  }

  const techStack = parseList(project.TechStack);
  const features = parseList(project.Features);
  const codeUrl = safeHttpUrl(project.Github);

  const nextImage = () => {
    setCurrentImageIndex((prevIndex) => (prevIndex + 1) % images.length);
  };

  const prevImage = () => {
    setCurrentImageIndex((prevIndex) => (prevIndex - 1 + images.length) % images.length);
  };

  const openFullScreen = (index) => {
    setFullScreenIndex(index);
    setIsFullScreen(true);
  };

  const closeFullScreen = () => {
    setIsFullScreen(false);
  };

  const nextFullScreenImage = () => {
    setFullScreenIndex((prevIndex) => (prevIndex + 1) % images.length);
  };

  const prevFullScreenImage = () => {
    setFullScreenIndex((prevIndex) => (prevIndex - 1 + images.length) % images.length);
  };

  return (
    <div className="relative min-h-screen px-6 py-20 sm:px-8 lg:px-12">
      <div className="aurora-bg" />
      <div className="max-w-7xl mx-auto relative z-10">
        {/* Back Button */}
        <Link
          to="/#portfolio"
          className="inline-flex items-center gap-2 text-body hover:text-accent-hover transition-colors mb-8"
          data-aos="fade-right"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>Back to projects</span>
        </Link>

        {/* Project Header */}
        <div className={codeUrl ? 'mb-6' : 'mb-12'}>
          <h1 className="text-4xl md:text-5xl font-bold gradient-text mb-4" data-aos="fade-up">
            {project.Title}
          </h1>
          <p className="text-lg leading-relaxed text-body" data-aos="fade-up" data-aos-delay="100">
            {project.Description}
          </p>
        </div>

        {codeUrl && (
          <div className="flex flex-wrap gap-4 mb-12" data-aos="fade-up">
            <a
              href={codeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="action-primary px-6 py-3 rounded-lg font-semibold motion-safe:hover:scale-105 transition flex items-center gap-2"
            >
              <Github className="w-5 h-5" />
              View on Github
            </a>
          </div>
        )}

        {/* Project Image Carousel */}
        {images.length > 0 && (
          <div className="mb-12" data-aos="fade-up" data-aos-delay="200">
            <div className="relative rounded-2xl overflow-hidden group">
              {/* Main Image Display */}
              <div
                className="relative aspect-video bg-gradient-to-br from-accent/10 to-midnight-900"
                onClick={() => openFullScreen(currentImageIndex)}
              >
                {paintedSlides.map((src) => (
                  <img
                    key={src}
                    src={src}
                    alt={`${project.Title || 'Project'} - Image ${activeIndex + 1}`}
                    className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-300 ${src === currentSrc ? 'z-10 cursor-pointer opacity-100' : 'pointer-events-none opacity-0'}`}
                    width="1280"
                    height="720"
                    loading={src === currentSrc ? 'eager' : 'lazy'}
                    fetchpriority={src === currentSrc ? 'high' : 'low'}
                    decoding="async"
                    onError={hideBrokenImage}
                  />
                ))}
                  
                  {/* Click to enlarge hint */}
                  <div className="absolute inset-0 bg-black/0 hover:bg-black/30 transition-all duration-300 flex items-center justify-center cursor-pointer">
                    <span className="text-white opacity-0 group-hover:opacity-100 transition-opacity duration-300 text-sm bg-black/50 px-4 py-2 rounded-lg">
                      Click to enlarge
                    </span>
                  </div>
              </div>

              {/* Navigation Arrows - Only show if multiple images */}
              {images.length > 1 && (
                <>
                  <button
                    onClick={(e) => { e.stopPropagation(); prevImage(); }}
                    className="absolute left-4 top-1/2 -translate-y-1/2 p-3 glass rounded-full hover:bg-white/20 transition-all z-10"
                    aria-label="Previous image"
                  >
                    <ChevronLeft className="w-6 h-6 text-white" />
                  </button>
                  <button
                    onClick={(e) => { e.stopPropagation(); nextImage(); }}
                    className="absolute right-4 top-1/2 -translate-y-1/2 p-3 glass rounded-full hover:bg-white/20 transition-all z-10"
                    aria-label="Next image"
                  >
                    <ChevronRight className="w-6 h-6 text-white" />
                  </button>

                  {/* Image Counter */}
                  <div className="absolute bottom-4 right-4 px-3 py-1 glass rounded-full text-white text-sm">
                    {currentImageIndex + 1} / {images.length}
                  </div>
                </>
              )}
            </div>

            <p className="mt-3 text-center text-sm text-body sm:hidden">
              Tap the image to enlarge
            </p>

            {/* Thumbnail Navigation - Only show if multiple images */}
            {images.length > 1 && (
              <div className="flex gap-2 mt-4 overflow-x-auto pb-2">
                {images.map((img, index) => (
                  <button
                    key={index}
                    onClick={() => setCurrentImageIndex(index)}
                    className={`flex-shrink-0 w-20 h-20 rounded-lg overflow-hidden border-2 transition-all`}
                    style={{
                      borderColor: index === currentImageIndex ? '#8B7CFF' : 'transparent',
                      transform: !reducedMotion && index === currentImageIndex ? 'scale(1.05)' : 'scale(1)',
                      opacity: index === currentImageIndex ? 1 : 0.6
                    }}
                  >
                    {index < visibleThumbCount ? (
                      <img
                        src={img}
                        alt={`Thumbnail ${index + 1}`}
                        className="h-full w-full object-cover"
                        width="80"
                        height="80"
                        loading="lazy"
                        decoding="async"
                        fetchpriority="low"
                        onError={hideBrokenImage}
                      />
                    ) : (
                      <span className="block h-full w-full bg-white/5" aria-hidden="true" />
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <div 
            className="glass-enhanced p-6 rounded-xl card-hover"
            data-aos="fade-up"
            data-aos-delay="100"
          >
            <div className="flex items-center gap-4">
              <div className="p-3 bg-accent/10 rounded-lg">
                <Code className="w-6 h-6 text-accent-hover" />
              </div>
              <div>
                <div className="text-3xl font-bold text-prestige">{techStack.length}</div>
                <div className="text-sm text-body">Total Technology</div>
              </div>
            </div>
          </div>

          <div 
            className="glass-enhanced p-6 rounded-xl card-hover"
            data-aos="fade-up"
            data-aos-delay="200"
          >
            <div className="flex items-center gap-4">
              <div className="p-3 bg-accent/10 rounded-lg">
                <Layers className="w-6 h-6 text-accent-hover" />
              </div>
              <div>
                <div className="text-3xl font-bold text-prestige">{features.length}</div>
                <div className="text-sm text-body">Key Features</div>
              </div>
            </div>
          </div>

          <div 
            className="glass-enhanced p-6 rounded-xl card-hover"
            data-aos="fade-up"
            data-aos-delay="300"
          >
            <div className="flex items-center gap-4">
              <div className="p-3 bg-accent/10 rounded-lg">
                <Star className="w-6 h-6 text-accent-hover" />
              </div>
              <div>
                <div className="text-3xl font-bold text-prestige">{images.length}</div>
                <div className="text-sm text-body">Project Images</div>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Key Features */}
          {features.length > 0 && (
            <div data-aos="fade-up" data-aos-delay="100">
              <div className="flex items-center gap-3 mb-6">
                <Star className="w-6 h-6 text-prestige" />
                <h3 className="text-2xl font-bold text-heading">Key Features</h3>
              </div>
              <div className="space-y-4">
                {features.map((feature, i) => (
                  <div
                    key={i}
                    className="glass-enhanced p-4 rounded-xl transition-all"
                  >
                    <div className="flex items-start gap-3">
                      <div className="mt-1 w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 bg-status/10">
                        <span className="text-status text-sm font-bold">✓</span>
                      </div>
                      <p className="text-body leading-relaxed">{feature}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Technologies Used */}
          {techStack.length > 0 && (
            <div data-aos="fade-up" data-aos-delay="200">
              <div className="flex items-center gap-3 mb-6">
                <Code className="w-6 h-6 text-accent-hover" />
                <h3 className="text-2xl font-bold text-heading">Technologies Used</h3>
              </div>
              <div className="glass-enhanced p-6 rounded-xl">
                <div className="flex flex-wrap gap-3">
                  {techStack.map((tech, i) => (
                    <div
                      key={i}
                      className="px-4 py-2 rounded-lg text-sm font-medium text-violet-200 bg-accent/10 border border-accent/20 motion-safe:hover:scale-105 transition-transform"
                    >
                      <Code className="w-4 h-4 inline mr-2" />
                      {tech}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Fullscreen Image Modal */}
      <AnimatePresence>
        {isFullScreen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/95 flex flex-col items-center justify-center gap-3 p-4 sm:flex sm:items-center sm:justify-center"
            role="dialog"
            aria-modal="true"
            aria-label="Fullscreen image gallery"
            onClick={closeFullScreen}
          >
            {/* Close Button */}
            <button
              onClick={closeFullScreen}
              className="absolute top-4 right-4 p-3 glass rounded-full hover:bg-white/20 transition-all z-50"
              aria-label="Close fullscreen"
            >
              <X className="w-6 h-6 text-white" />
            </button>

            {/* Navigation Arrows */}
            {images.length > 1 && (
              <>
                <button
                  onClick={(e) => { e.stopPropagation(); prevFullScreenImage(); }}
                  className="absolute left-4 top-1/2 hidden -translate-y-1/2 p-4 glass rounded-full hover:bg-white/20 transition-all z-50 sm:block"
                  aria-label="Previous image"
                >
                  <ChevronLeft className="w-8 h-8 text-white" />
                </button>
                <button
                  onClick={(e) => { e.stopPropagation(); nextFullScreenImage(); }}
                  className="absolute right-4 top-1/2 hidden -translate-y-1/2 p-4 glass rounded-full hover:bg-white/20 transition-all z-50 sm:block"
                  aria-label="Next image"
                >
                  <ChevronRight className="w-8 h-8 text-white" />
                </button>
              </>
            )}

            {/* Image Counter */}
            {images.length > 1 && (
              <div className="absolute top-4 left-1/2 -translate-x-1/2 px-4 py-2 glass rounded-full text-white">
                {fullScreenIndex + 1} / {images.length}
              </div>
            )}

            {/* Main Image - Smaller Size */}
            <div
              className="mx-auto w-full max-h-[52vh] max-w-4xl sm:max-h-[70vh]"
              onClick={(event) => event.stopPropagation()}
            >
              {images[fullScreenIndex] ? (
                <img
                  src={images[fullScreenIndex]}
                  alt={`${project.Title || 'Project'} - Fullscreen ${fullScreenIndex + 1}`}
                  className="mx-auto max-h-[52vh] w-full rounded-xl object-contain sm:max-h-[70vh]"
                  loading="eager"
                  fetchpriority="high"
                  decoding="async"
                  onLoad={showLoadedImage}
                  onError={hideBrokenImage}
                />
              ) : null}
            </div>

            {images.length > 1 && (
              <div className="flex items-center justify-center gap-4 sm:hidden">
                <button
                  type="button"
                  onClick={(e) => { e.stopPropagation(); prevFullScreenImage(); }}
                  className="p-3 glass rounded-full hover:bg-white/20 transition-all"
                  aria-label="Previous image"
                >
                  <ChevronLeft className="w-6 h-6 text-white" />
                </button>
                <button
                  type="button"
                  onClick={(e) => { e.stopPropagation(); nextFullScreenImage(); }}
                  className="p-3 glass rounded-full hover:bg-white/20 transition-all"
                  aria-label="Next image"
                >
                  <ChevronRight className="w-6 h-6 text-white" />
                </button>
              </div>
            )}

            {/* Thumbnail Strip at bottom */}
            {images.length > 1 && (
              <div className="relative mt-1 flex max-w-xl gap-2 overflow-x-auto rounded-xl p-2 glass sm:absolute sm:bottom-4 sm:left-1/2 sm:mt-0 sm:-translate-x-1/2">
                {images.map((img, index) => (
                  <button
                    key={index}
                    onClick={(e) => { e.stopPropagation(); setFullScreenIndex(index); }}
                    className="flex-shrink-0 w-16 h-16 rounded-lg overflow-hidden border-2 transition-all"
                    style={{
                      borderColor: index === fullScreenIndex ? '#8B7CFF' : 'transparent',
                      transform: !reducedMotion && index === fullScreenIndex ? 'scale(1.1)' : 'scale(1)',
                      opacity: index === fullScreenIndex ? 1 : 0.5
                    }}
                  >
                    {index < visibleThumbCount ? (
                      <img
                        src={img}
                        alt={`Thumbnail ${index + 1}`}
                        className="h-full w-full object-cover"
                        width="80"
                        height="80"
                        loading="lazy"
                        decoding="async"
                        fetchpriority="low"
                        onError={hideBrokenImage}
                      />
                    ) : (
                      <span className="block h-full w-full bg-white/5" aria-hidden="true" />
                    )}
                  </button>
                ))}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ProjectDetail;
