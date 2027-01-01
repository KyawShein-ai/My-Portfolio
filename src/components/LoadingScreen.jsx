const LoadingScreen = () => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-midnight-950">
      <div className="text-center">
        <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-white/10 border-t-accent mb-4"></div>
        <p className="text-body">Loading...</p>
      </div>
    </div>
  );
};

export default LoadingScreen;
