import React from 'react';

const SplineBackground = () => {
  return (
    <div className="fixed inset-0 w-full h-full overflow-hidden pointer-events-none z-0">
      {/* Spline 3D Background with very low transparency */}
      <div 
        className="w-full h-full opacity-5"
        style={{
          background: `
            linear-gradient(135deg, 
              rgba(14, 165, 233, 0.03) 0%, 
              rgba(59, 130, 246, 0.02) 25%, 
              rgba(147, 51, 234, 0.02) 50%, 
              rgba(236, 72, 153, 0.02) 75%, 
              rgba(14, 165, 233, 0.03) 100%
            )
          `,
          backgroundSize: '400% 400%',
          animation: 'gradientShift 20s ease infinite'
        }}
      />
      
      {/* Subtle geometric patterns for depth */}
      <div 
        className="absolute inset-0 opacity-10"
        style={{
          backgroundImage: `
            radial-gradient(circle at 20% 80%, rgba(14, 165, 233, 0.1) 0%, transparent 50%),
            radial-gradient(circle at 80% 20%, rgba(59, 130, 246, 0.1) 0%, transparent 50%),
            radial-gradient(circle at 40% 40%, rgba(147, 51, 234, 0.1) 0%, transparent 50%)
          `,
          backgroundSize: '600px 600px, 800px 800px, 400px 400px',
          animation: 'float 25s ease-in-out infinite'
        }}
      />
    </div>
  );
};

export default SplineBackground;
