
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
    <div className="bg-white/50 border border-slate-200 p-6 rounded-lg shadow-sm space-y-6">
      <h3 className="text-xl font-bold">Remedy Logbook</h3>
      {log.length === 0 ? (
        <p className="text-slate-500">No remedy events recorded yet.</p>
      ) : (
        <div className="space-y-4">
          {log.map((event) => (
            <div key={event.id} className="flex items-start space-x-4 p-4 bg-slate-50 rounded-lg border border-slate-200">
                <div className="text-2xl">{eventIcons[event.type]}</div>
                <div className="flex-grow">
                    <p className="font-semibold text-slate-800">{event.description}</p>
                    <p className="text-xs text-slate-500">{new Date(event.timestamp).toLocaleString()}</p>
                    {event.metadata && (
                        <div className="text-xs text-slate-600 mt-2 p-2 bg-slate-100 rounded">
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
