import React, { useContext } from 'react';
import { AgentContext, RemedyState } from './AgentContext';
import { JurisdictionContext } from './JurisdictionContext';

const getAgentCommentary = (state: RemedyState, jurisdiction: string) => {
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
}

const SovereignAgent: React.FC = () => {
  const agentContext = useContext(AgentContext);
  const jurisdictionContext = useContext(JurisdictionContext);

  if (!agentContext || !jurisdictionContext) {
    return null;
  }

  const { remedyState } = agentContext;
  const { jurisdiction } = jurisdictionContext;
  const { title, text, nextStep } = getAgentCommentary(remedyState, jurisdiction);

  return (
    <div className="bg-white/50 border border-slate-200 p-6 rounded-lg shadow-sm space-y-4">
        <h3 className="text-xl font-bold text-slate-800">Sovereign Agent</h3>
        <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <h4 className="font-bold text-blue-800">{title}</h4>
            <p className="text-blue-900 mt-1">{text}</p>
            <p className="text-sm text-blue-700 mt-3 font-semibold">Next Step: <span className="font-normal">{nextStep}</span></p>
        </div>
    </div>
  );
};

export default SovereignAgent;
