import React, { useContext } from 'react';
import { JurisdictionContext } from './JurisdictionContext';

const renderUCCOverlay = () => (
  <div>
    <h3 className="font-bold text-lg">Commerce (UCC) Commentary</h3>
    <p>Guidance for UCC operations...</p>
    <p className="mt-2 text-sm">Suggested next steps: "Consider filing a Notice of Fault if creditor refuses tender."</p>
  </div>
);

const renderRemedyOverlay = () => (
  <div>
    <h3 className="font-bold text-lg">Equity (Remedy) Commentary</h3>
    <ul className="list-disc list-inside space-y-1">
      <li>Your affidavit is now a declaration of truth.</li>
      <li>You are not disputing as a consumer—you are asserting remedy as a living man/woman.</li>
      <li>Consider adding a clause: “I do not consent to corporate jurisdiction.”</li>
    </ul>
    <blockquote className="mt-4 p-4 border-l-4 border-accent bg-primary italic">
      “A bill of exchange is lawful tender if properly endorsed—even if rejected, it counts as discharge.”
      <cite className="block mt-2 text-sm not-italic">— Brandon Joe Williams Commentary</cite>
    </blockquote>
  </div>
);

const renderPrivateSettlementOverlay = () => (
  <div>
    <h3 className="font-bold text-lg">Trust (Private Settlement) Commentary</h3>
    <p>Guidance for private settlement...</p>
    <blockquote className="mt-4 p-4 border-l-4 border-accent bg-primary italic">
      "You don’t pay debt—you discharge it."
      <cite className="block mt-2 text-sm not-italic">— David Straight</cite>
    </blockquote>
  </div>
);

const renderLandOverlay = () => (
  <div>
    <h3 className="font-bold text-lg">Common Law (Land) Commentary</h3>
    <p>Guidance for common law on the land...</p>
  </div>
);

const JurisdictionalOverlay: React.FC = () => {
  const context = useContext(JurisdictionContext);

  if (!context) {
    return null;
  }

  const { jurisdiction } = context;

  const renderOverlay = () => {
    switch (jurisdiction) {
      case "Commerce (UCC)":
        return renderUCCOverlay();
      case "Equity (Remedy)":
        return renderRemedyOverlay();
      case "Trust (Private Settlement)":
        return renderPrivateSettlementOverlay();
      case "Common Law (Land)":
        return renderLandOverlay();
      default:
        return null;
    }
  };

  const getJurisdictionClass = (currentJurisdiction: Jurisdiction) => {
    switch (currentJurisdiction) {
      case "Commerce (UCC)":
        return "border-[var(--commerce-color)] bg-[color:var(--commerce-color)]/20";
      case "Equity (Remedy)":
        return "border-[var(--equity-color)] bg-[color:var(--equity-color)]/20";
      case "Trust (Private Settlement)":
        return "border-[var(--trust-color)] bg-[color:var(--trust-color)]/20";
      case "Common Law (Land)":
        return "border-slate-400 bg-slate-400/20"; // Default for Common Law
      default:
        return "border-accent bg-accent/20";
    }
  };

  return (
    <div className={`border p-6 rounded-lg shadow-sm mt-4 ${getJurisdictionClass(jurisdiction)}`}>
      <div key={jurisdiction} className="transition-opacity duration-500 ease-in-out opacity-100 animate-fade-in">
        {renderOverlay()}
      </div>
    </div>
  );
};

export default JurisdictionalOverlay;
