import React, { useState } from 'react';

interface SectionProps {
  title: string;
  children: React.ReactNode;
  collapsible?: boolean;
}

const Section: React.FC<SectionProps> = ({ title, children, collapsible = false }) => {
  const [isCollapsed, setIsCollapsed] = useState(false);

  return (
    <section>
      <h2 className="text-3xl font-bold uppercase tracking-widest mb-8 pb-4 border-b-2 border-slate-300 flex items-center justify-between">
        {title}
        {collapsible && (
          <button 
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="text-text-color text-xl focus:outline-none ml-4"
            aria-expanded={!isCollapsed}
            aria-controls={`section-content-${title.replace(/\s/g, '')}`}
          >
            {isCollapsed ? '+' : '-'}
          </button>
        )}
      </h2>
      <div 
        id={`section-content-${title.replace(/\s/g, '')}`}
        className={`transition-all duration-300 ease-in-out overflow-hidden ${isCollapsed ? 'max-h-0 opacity-0' : 'max-h-screen opacity-100'}`}
      >
        {children}
      </div>
    </section>
  );
};

export default Section;