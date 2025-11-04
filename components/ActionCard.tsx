import React from 'react';

interface ActionButton {
  label: string;
  onClick: () => void;
  className?: string;
}

interface ActionCardProps {
  title: string;
  summary: string;
  jurisdictionTag?: string;
  actions?: ActionButton[];
}

const ActionCard: React.FC<ActionCardProps> = ({ title, summary, jurisdictionTag, actions }) => {
  return (
    <div className="bg-card-bg-color border border-card-border-color p-6 rounded-lg shadow-md hover:shadow-lg transition-shadow duration-300 h-full flex flex-col">
      <h3 className="font-bold text-xl text-text-color mb-2">{title}</h3>
      <p className="text-text-color text-sm flex-grow mb-4">{summary}</p>
      {jurisdictionTag && (
        <span className="inline-block bg-primary text-white text-xs font-semibold px-3 py-1 rounded-full mb-4 self-start">
          {jurisdictionTag}
        </span>
      )}
      {actions && actions.length > 0 && (
        <div className="flex space-x-2 mt-auto">
          {actions.map((action, index) => (
            <button
              key={index}
              onClick={action.onClick}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-colors duration-200 
                         ${action.className || 'bg-secondary text-white hover:bg-opacity-80'}`}
            >
              {action.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default ActionCard;