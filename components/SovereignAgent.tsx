import React, { useContext } from 'react';
import { AgentContext, RemedyState } from './AgentContext';
import { JurisdictionContext } from './JurisdictionContext';

interface AgentCommentary {
    title: string;
    text: string;
    nextStep: string;
}

interface Quote {
    text: string;
    author: string;
    avatar?: string; // Placeholder for avatar/seal image path or component
}

const getAgentCommentary = (state: RemedyState, jurisdiction: string): AgentCommentary => {
    switch (state) {
        case 'IDLE':
            return {
                title: "Welcome, Sovereign",
                text: "Your cockpit is ready. Begin by uploading a credit report or other instrument to analyze for remedy.",
                nextStep: "Upload a document below."
            };
        case 'FILE_UPLOADED':
            return {
                title: "Instrument Uploaded",
                text: "The document is loaded. The next step is to analyze it for potential inaccuracies and opportunities for lawful dispute.",
                nextStep: "Click 'Analyze Credit Report'."
            };
        case 'ANALYSIS_COMPLETE':
            return {
                title: "Analysis Complete",
                text: `The analysis is complete. Now, select your desired jurisdiction (${jurisdiction}) to frame the remedy, then generate the affidavit.`,
                nextStep: "Select a jurisdiction and click 'Generate Dispute Affidavit'."
            };
        case 'AFFIDAVIT_GENERATED':
            return {
                title: "Affidavit Generated",
                text: `Your affidavit under ${jurisdiction} has been drafted. Review, edit if necessary, and then export it for notarization and submission.`,
                nextStep: "If the opposing party fails to respond or rebut, proceed to the Escalation Protocols."
            };
        case 'ESCALATION_GENERATED':
            return {
                title: "Escalation Protocol Activated",
                text: `Your escalation document has been generated. This strengthens your position by formally noting the other party's failure to respond.`,
                nextStep: "Continue to follow the established procedure for submission."
            };
        default:
            return { title: "", text: "", nextStep: "" };
    }
};

const getQuote = (state: RemedyState, jurisdiction: string): Quote | null => {
    switch (state) {
        case 'IDLE':
            return { 
                text: "The journey of a thousand miles begins with a single step, and the journey to sovereign remedy begins with knowledge.", 
                author: "Ancient Proverb",
                avatar: "/path/to/seal-idle.png" // Placeholder
            };
        case 'ANALYSIS_COMPLETE':
            if (jurisdiction.includes("Equity")) {
                return { 
                    text: "Equity is the correction of law where it is defective owing to its universality.", 
                    author: "Aristotle",
                    avatar: "/path/to/seal-equity.png" // Placeholder
                };
            } else if (jurisdiction.includes("Commerce")) {
                return { 
                    text: "Every financial and bureaucratic interaction is a rite of passage.", 
                    author: "Brandon Joe Williams",
                    avatar: "/path/to/brandon-avatar.png" // Placeholder
                };
            }
            return null;
        case 'AFFIDAVIT_GENERATED':
            return { 
                text: "You don’t pay debt—you discharge it.", 
                author: "David Straight",
                avatar: "/path/to/david-avatar.png" // Placeholder
            };
        default:
            return null;
    }
};

const SovereignAgent: React.FC = () => {
  const agentContext = useContext(AgentContext);
  const jurisdictionContext = useContext(JurisdictionContext);

  if (!agentContext || !jurisdictionContext) {
    return null;
  }

  const { remedyState } = agentContext;
  const { jurisdiction } = jurisdictionContext;
  const { title, text, nextStep } = getAgentCommentary(remedyState, jurisdiction);
  const currentQuote = getQuote(remedyState, jurisdiction);

  return (
    <div className="bg-primary/50 border border-primary p-6 rounded-lg shadow-sm space-y-4">
        <h3 className="text-xl font-bold text-text-color">Sovereign Agent</h3>
        <div className="p-4 bg-accent/20 border border-accent rounded-lg">
            <h4 className="font-bold text-accent">{title}</h4>
            <p className="text-text-color mt-1">{text}</p>
            <p className="text-sm text-accent mt-3 font-semibold">Next Step: <span className="font-normal">{nextStep}</span></p>
        </div>

        {currentQuote && (
            <div className="relative p-4 bg-card-bg-color border border-card-border-color rounded-lg shadow-inner mt-4 flex items-start space-x-3">
                {currentQuote.avatar && (
                    <img src={currentQuote.avatar} alt="Author Avatar" className="w-10 h-10 rounded-full flex-shrink-0" />
                )}
                <div>
                    <p className="italic text-text-color">"{currentQuote.text}"</p>
                    <p className="text-sm font-semibold text-text-color mt-2">— {currentQuote.author}</p>
                </div>
            </div>
        )}
    </div>
  );
};

export default SovereignAgent;