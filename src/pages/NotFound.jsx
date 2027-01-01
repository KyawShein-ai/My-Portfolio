import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Home } from 'lucide-react';

const NotFound = () => {
  useEffect(() => {
    document.title = 'Page Not Found | Kyaw Shein';
    return () => {
      document.title = 'Kyaw Shein';
    };
  }, []);

  return (
    <div className="min-h-screen bg-midnight-950 flex items-center justify-center px-6">
      <div className="text-center">
        <h1 className="text-9xl font-bold gradient-text mb-4">404</h1>
        <h2 className="text-3xl font-bold text-white mb-4">Page Not Found</h2>
        <p className="mx-auto mb-8 max-w-md leading-relaxed text-gray-300">
          The page you&apos;re looking for doesn&apos;t exist or has been moved.
        </p>
        <Link
          to="/"
          className="px-8 py-3 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg font-medium transition-all duration-300 hover:scale-105 hover:shadow-lg flex items-center justify-center gap-2 mx-auto w-fit"
        >
          <Home className="w-5 h-5" />
          Back to Home
        </Link>
      </div>
    </div>
  );
};

export default NotFound;
