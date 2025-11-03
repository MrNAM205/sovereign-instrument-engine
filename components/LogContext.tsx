
import React, { createContext, useState, useEffect, ReactNode } from 'react';

export type RemedyEvent = {
  id: string;
  type: "upload" | "analysis" | "affidavit" | "dispute" | "note";
  timestamp: string;
  description: string;
  metadata?: Record<string, any>;
};

type LogContextType = {
  log: RemedyEvent[];
  addLogEntry: (entry: Omit<RemedyEvent, 'id' | 'timestamp'>) => void;
};

export const LogContext = createContext<LogContextType | undefined>(undefined);

type LogProviderProps = {
  children: ReactNode;
};

export const LogProvider: React.FC<LogProviderProps> = ({ children }) => {
  const [log, setLog] = useState<RemedyEvent[]>(() => {
    try {
      const localData = window.localStorage.getItem('remedyLog');
      return localData ? JSON.parse(localData) : [];
    } catch (error) {
      console.error("Error reading from localStorage", error);
      return [];
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem('remedyLog', JSON.stringify(log));
    } catch (error) {
      console.error("Error writing to localStorage", error);
    }
  }, [log]);

  const addLogEntry = (entry: Omit<RemedyEvent, 'id' | 'timestamp'>) => {
    const newEntry: RemedyEvent = {
      ...entry,
      id: new Date().toISOString() + Math.random().toString(36).substr(2, 9),
      timestamp: new Date().toISOString(),
    };
    setLog((prevLog) => [newEntry, ...prevLog]);
  };

  return (
    <LogContext.Provider value={{ log, addLogEntry }}>
      {children}
    </LogContext.Provider>
  );
};
