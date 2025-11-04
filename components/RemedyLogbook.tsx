
import React, { useContext } from 'react';
import { LogContext, RemedyEvent } from './LogContext';

const eventIcons = {
    upload: '📄',
    analysis: '🔬',
    affidavit: '🖋️',
    dispute: '⚖️',
    note: '📝',
};

const RemedyLogbook: React.FC = () => {
  const context = useContext(LogContext);

  if (!context) {
    return <div>Loading Logbook...</div>;
  }

  const { log } = context;

  return (
    <div className="bg-primary/50 border border-primary p-6 rounded-lg shadow-sm space-y-6">
      <h3 className="text-xl font-bold">Remedy Logbook</h3>
      {log.length === 0 ? (
        <p className="text-text-color">No remedy events recorded yet.</p>
      ) : (
        <div className="space-y-4">
          {log.map((event) => (
            <div key={event.id} className="flex items-start space-x-4 p-4 bg-bg-color rounded-lg border border-primary">
                <div className="text-2xl">{eventIcons[event.type]}</div>
                <div className="flex-grow">
                    <p className="font-semibold text-text-color">{event.description}</p>
                    <p className="text-xs text-text-color">{new Date(event.timestamp).toLocaleString()}</p>
                    {event.metadata && (
                        <div className="text-xs text-text-color mt-2 p-2 bg-primary rounded">
                            <pre className="whitespace-pre-wrap font-mono">{JSON.stringify(event.metadata, null, 2)}</pre>
                        </div>
                    )}
                </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default RemedyLogbook;
