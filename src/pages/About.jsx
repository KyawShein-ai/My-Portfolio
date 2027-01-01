import { memo, useEffect, useMemo, useState } from 'react';
import { FileText, Code, Award, Calendar } from 'lucide-react';
import { motion } from 'framer-motion';
import DroppingPhoto from '../components/DroppingPhoto';
import { readStoredArray } from '../utils/readStoredArray';
import { loadPortfolio } from '../utils/earlyData';

const StatCard = memo(({ icon: Icon, value, label, delay }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    whileInView={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.5, delay }}
    viewport={{ once: true }}
    className="glass-enhanced rounded-2xl p-6 group card-hover"
  >
    <div className="flex items-center justify-between mb-4">
      <Icon className="w-12 h-12 group-hover:scale-110 transition-transform" style={{ color: '#8B5CF6' }} />
      <span className="text-4xl font-bold gradient-text">{value}</span>
    </div>
    <p className="text-gray-400 text-sm uppercase tracking-wide">{label}</p>
  </motion.div>
));

StatCard.displayName = 'StatCard';

const About = () => {
  const [projectCount, setProjectCount] = useState(() => readStoredArray('projects').length);
  const [certificateCount, setCertificateCount] = useState(() => readStoredArray('certificates').length);
  const [statsLoaded, setStatsLoaded] = useState(() => (
    readStoredArray('projects').length > 0 || readStoredArray('certificates').length > 0
  ));

  useEffect(() => {
    let active = true;

    loadPortfolio()
      .then(([projectsResponse, certificatesResponse]) => {
        if (!active) return;
        if (!projectsResponse.error) {
          setProjectCount((projectsResponse.data || []).length);
        }
        if (!certificatesResponse.error) {
          setCertificateCount((certificatesResponse.data || []).length);
        }
        setStatsLoaded(true);
      })
      .catch(() => {
        if (active) setStatsLoaded(true);
      });

    return () => {
      active = false;
    };
  }, []);

  const stats = useMemo(() => {
    const startYear = 2022;
    const currentYear = new Date().getFullYear();
    const experience = currentYear - startYear;
    const projectsValue = projectCount > 0 ? projectCount : (statsLoaded ? 0 : 10);
    const certificatesValue = certificateCount > 0 ? certificateCount : (statsLoaded ? 0 : 5);

    return [
      { icon: Code, value: String(projectsValue), label: 'Projects Completed', delay: 0.2 },
      { icon: Award, value: String(certificatesValue), label: 'Certificates', delay: 0.3 },
      { icon: Calendar, value: String(experience || 3), label: 'Years Experience', delay: 0.4 },
    ];
  }, [projectCount, certificateCount, statsLoaded]);

  return (
    <section id="about" className="min-h-screen py-20 px-6 sm:px-8 lg:px-12 relative z-10">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h2 className="text-4xl md:text-5xl font-bold mb-4 gradient-text">
            About Me
          </h2>
          <p className="mx-auto max-w-2xl text-lg leading-relaxed text-gray-300">
            Computer Science Student, Aspiring IT Professional, Technology Enthusiast, Problem Solver, Team Player
          </p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center mb-16">
          {/* Dropping Photo Animation */}
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
            className="relative flex min-h-[36rem] items-start justify-center pt-2 sm:min-h-[38rem]"
          >
            <DroppingPhoto />
          </motion.div>

          {/* About Content */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
            className="space-y-6"
          >
            <h3 className="text-3xl font-bold text-white">
              Hello, I&apos;m <span className="gradient-text">Kyaw Shein</span>
            </h3>
            <p className="leading-relaxed text-gray-300">
            I&apos;m a final-year Computer Science student at the University of Computer Studies (Monywa), with a strong academic foundation in Computer Science and hands-on experience in software development.
            Throughout my university journey, I have worked on various academic projects and participated in hackathons, taking on both team leadership and collaborative roles.
            </p>
            <p className="leading-relaxed text-gray-300">
            My technical background includes programming and application development using technologies such as HTML, CSS, JavaScript, Java, PHP, C#, Kotlin, and Flutter.
            These experiences have helped me develop problem-solving, teamwork, and technical skills.
            </p>
            <p className="leading-relaxed text-gray-300">
            Beyond software development, I am increasingly interested in Cloud Engineering and DevOps, particularly cloud infrastructure, system administration, networking, and automation.
            I am eager to expand my technical capabilities, learn industry-relevant technologies, and gain practical experience in a professional IT environment through an internship opportunity.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 pt-4">
              <a
                href="https://drive.usercontent.google.com/download?id=1EmKEp7wYKeqm1lpXw4rogTmxFqZEFrxc&export=download"
                download="Kyaw-Shein-CV.pdf"
                className="w-full sm:w-auto px-6 py-3 rounded-lg font-medium transition-all duration-300 hover:scale-105 flex items-center justify-center gap-2"
                style={{
                  background: 'linear-gradient(135deg, #8B5CF6, #10B981)',
                  boxShadow: '0 4px 20px rgba(139, 92, 246, 0.3)'
                }}
                onMouseEnter={(e) => e.currentTarget.style.boxShadow = '0 8px 30px rgba(139, 92, 246, 0.5)'}
                onMouseLeave={(e) => e.currentTarget.style.boxShadow = '0 4px 20px rgba(139, 92, 246, 0.3)'}
              >
                <FileText className="w-5 h-5" />
                Download CV
              </a>
              <a
                href="#portfolio"
                className="w-full sm:w-auto px-6 py-3 glass-enhanced rounded-lg font-medium transition-all duration-300 hover:scale-105 flex items-center justify-center"
                style={{ border: '1px solid rgba(139, 92, 246, 0.3)' }}
                onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(139, 92, 246, 0.1)'}
                onMouseLeave={(e) => e.currentTarget.style.background = 'rgba(255, 255, 255, 0.03)'}
              >
                View Projects
              </a>
            </div>
          </motion.div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {stats.map((stat) => (
            <StatCard key={stat.label} {...stat} />
          ))}
        </div>

      </div>
    </section>
  );
};

export default memo(About);
