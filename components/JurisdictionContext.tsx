
import React, { createContext, useState, ReactNode } from 'react';

export type Jurisdiction = "Commerce (UCC)" | "Equity (Remedy)" | "Trust (Private Settlement)" | "Common Law (Land)";

type JurisdictionContextType = {
  jurisdiction: Jurisdiction;
  setJurisdiction: (jurisdiction: Jurisdiction) => void;
};

export const JurisdictionContext = createContext<JurisdictionContextType | undefined>(undefined);

type JurisdictionProviderProps = {
  children: ReactNode;
};

export const JurisdictionProvider: React.FC<JurisdictionProviderProps> = ({ children }) => {
  const [jurisdiction, setJurisdiction] = useState<Jurisdiction>('Commerce (UCC)');

  return (
    <JurisdictionContext.Provider value={{ jurisdiction, setJurisdiction }}>
      {children}
    </JurisdictionContext.Provider>
  );
};
