import React, { createContext, useState, ReactNode } from 'react';

export type RemedyState = 
  | 'IDLE'
  | 'FILE_UPLOADED'
  | 'ANALYSIS_COMPLETE'
  | 'AFFIDAVIT_GENERATED'
  | 'ESCALATION_GENERATED';

type AgentContextType = {
  remedyState: RemedyState;
  setRemedyState: (state: RemedyState) => void;
};

export const AgentContext = createContext<AgentContextType | undefined>(undefined);

type AgentProviderProps = {
  children: ReactNode;
};

export const AgentProvider: React.FC<AgentProviderProps> = ({ children }) => {
  const [remedyState, setRemedyState] = useState<RemedyState>('IDLE');

  return (
    <AgentContext.Provider value={{ remedyState, setRemedyState }}>
      {children}
    </AgentContext.Provider>
  );
};
