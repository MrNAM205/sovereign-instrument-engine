
import React, { useContext } from 'react';
import { JurisdictionContext, Jurisdiction } from './JurisdictionContext';

const JurisdictionSelector: React.FC = () => {
  const context = useContext(JurisdictionContext);

  if (!context) {
    return null;
  }

  const { jurisdiction, setJurisdiction } = context;

  const jurisdictions: Jurisdiction[] = ["Commerce (UCC)", "Equity (Remedy)", "Trust (Private Settlement)", "Common Law (Land)"];

  const getJurisdictionClass = (currentJurisdiction: Jurisdiction) => {
    switch (currentJurisdiction) {
      case "Commerce (UCC)":
        return "jurisdiction-commerce";
      case "Equity (Remedy)":
        return "jurisdiction-equity";
      case "Trust (Private Settlement)":
        return "jurisdiction-trust";
      default:
        return "";
    }
  };

  return (
    <div className="flex items-center space-x-2">
        <label htmlFor="jurisdiction-select" className="text-sm font-medium text-text-color">Jurisdiction:</label>
        <select
            id="jurisdiction-select"
            value={jurisdiction}
            onChange={(e) => setJurisdiction(e.target.value as Jurisdiction)}
            className={`block w-full pl-3 pr-10 py-2 text-base border-primary focus:outline-none focus:ring-accent focus:border-accent sm:text-sm rounded-md ${getJurisdictionClass(jurisdiction)}`}
        >
            {jurisdictions.map((j) => (
                <option key={j} value={j}>{j}</option>
            ))}
        </select>
    </div>
  );
};

export default JurisdictionSelector;
