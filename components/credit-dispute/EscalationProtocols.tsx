import React, { useContext } from 'react';
import { CreditDisputeDispatchContext, CreditDisputeStateContext } from './CreditDisputeContext';
import { LogContext } from '../LogContext';
import { JurisdictionContext } from '../JurisdictionContext';
import { AgentContext } from '../AgentContext';
import { generateEscalation, generateCompletionAffidavit } from './api';

const EscalationProtocols: React.FC = () => { // MODIFIED: Removed props
  const state = useContext(CreditDisputeStateContext);
  const dispatch = useContext(CreditDisputeDispatchContext);
  const logContext = useContext(LogContext); // ADDED
  const jurisdictionContext = useContext(JurisdictionContext); // ADDED
  const agentContext = useContext(AgentContext); // ADDED

  if (!state || !dispatch || !jurisdictionContext || !agentContext) { // MODIFIED: Added context checks
    return null;
  }

  const { affidavit, escalationDoc, completionAffidavit, isGeneratingAffidavit } = state;

  const handleGenerateEscalation = async (docType: 'Notice of Fault' | 'Notice of Default') => {
    if (!state.affidavit || !jurisdictionContext) return;

    dispatch({ type: 'SET_GENERATING_AFFIDAVIT', payload: true }); // Reuse loading state
    dispatch({ type: 'SET_ESCALATION_DOC', payload: '' });
    const { jurisdiction } = jurisdictionContext;
    logContext?.addLogEntry({ type: 'escalation', description: `Started generation of ${docType} under ${jurisdiction}` });

    const getEscalationPrompt = () => {
      const baseIntro = `You are an expert in sovereign law. Based on the user's original affidavit (provided below) and the principles of the selected jurisdiction (${jurisdiction}), draft a formal ${docType}.`;

      switch (docType) {
        case 'Notice of Fault':
          return `${baseIntro} The Notice of Fault should declare that the recipient has failed to rebut the points in the original affidavit and is now in fault. It should grant them a short period (e.g., 3-5 days) to cure the fault before a Notice of Default is issued. Reference the original affidavit's claims as unrebutted.`;
        case 'Notice of Default':
          return `${baseIntro} The Notice of Default should declare that the recipient has failed to respond to or cure the claims made in the previous notices (Affidavit and Notice of Fault). It should state that their silence is acquiescence and that a default judgment is now entered.`;
      }
    };

    try {
      const reader = await generateEscalation(state.affidavit, getEscalationPrompt());

      if (!reader) {
        throw new Error("Failed to get response reader.");
      }

      let result = '';
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = new TextDecoder().decode(value);
        result += chunk;
        dispatch({ type: 'SET_ESCALATION_DOC', payload: result });
      }
      logContext?.addLogEntry({ type: 'escalation', description: `Finished generation of ${docType}`, metadata: { result } });
      agentContext?.setRemedyState('ESCALATION_GENERATED');
    } catch (err: any) {
      console.error("Escalation generation error:", err);
      dispatch({ type: 'SET_ERROR', payload: "Failed to generate the escalation document. Please try again." });
      logContext?.addLogEntry({ type: 'escalation', description: `Failed escalation generation for: ${docType}`, metadata: { error: err.message } });
    } finally {
      dispatch({ type: 'SET_GENERATING_AFFIDAVIT', payload: false });
    }
  };

  const handleGenerateCompletionAffidavit = async () => {
    if (!jurisdictionContext || !state.file) return;

    dispatch({ type: 'SET_GENERATING_AFFIDAVIT', payload: true });
    dispatch({ type: 'SET_COMPLETION_AFFIDAVIT', payload: '' });
    const { jurisdiction } = jurisdictionContext;
    logContext?.addLogEntry({ type: 'completion', description: `Started generation of Affidavit of Completion.` });

    const prompt = `Draft a ceremonial "Affidavit of Completion." The document should be a formal declaration sealing the entire remedy process. It should include:

1.  **Header:** "Affidavit of Sovereign Completion and Final Record"
2.  **Declarant:** "I, [Name], a living soul, hereby affirm..."
3.  **Body:** A summary of the process undertaken. For example: "...that I have completed the remedy cycle for the matter concerning the instrument known as '${state.file.name}' under the jurisdiction of ${jurisdiction}. This affidavit affirms my authorship, the lineage of the process (including initial affidavit, analysis, and escalations), and my lawful dominion over this record."
4.  **Closing:** A final, powerful signature block appropriate for a sovereign declaration.`;

    try {
      const reader = await generateCompletionAffidavit(state.affidavit, prompt);

      if (!reader) {
        throw new Error("Failed to get response reader.");
      }

      let result = '';
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = new TextDecoder().decode(value);
        result += chunk;
        dispatch({ type: 'SET_COMPLETION_AFFIDAVIT', payload: result });
      }
      logContext?.addLogEntry({ type: 'completion', description: `Finished generation of Affidavit of Completion.`, metadata: { result } });
    } catch (err: any) {
      console.error("Completion affidavit generation error:", err);
      dispatch({ type: 'SET_ERROR', payload: "Failed to generate the completion affidavit." });
      logContext?.addLogEntry({ type: 'completion', description: `Failed completion affidavit generation`, metadata: { error: err.message } });
    } finally {
      dispatch({ type: 'SET_GENERATING_AFFIDAVIT', payload: false });
    }
  };

  if (!affidavit) {
    return null;
  }

  return (
    <>
      {!isGeneratingAffidavit && (
        <div className="p-6 bg-bg-color border border-primary rounded-lg space-y-4 mt-6">
          <h3 className="text-xl font-bold">Escalation Protocols</h3>
          <p className="text-sm text-text-color">If your initial affidavit is ignored or rejected, you can escalate your claim. Select the appropriate response based on the creditor's action (or inaction).</p>
          <div className="flex items-center space-x-4 pt-2">
            <button
              onClick={() => handleGenerateEscalation('Notice of Fault')}
              className="bg-secondary text-white font-bold py-2 px-6 rounded-lg hover:bg-secondary transition-colors"
            >
              Generate Notice of Fault
            </button>
            <p className="text-xs text-text-color">Use if creditor fails to rebut your affidavit point-for-point.</p>
          </div>
          <div className="flex items-center space-x-4 pt-2">
            <button
              onClick={() => handleGenerateEscalation('Notice of Default')}
              className="bg-red-500 text-white font-bold py-2 px-6 rounded-lg hover:bg-red-600 transition-colors"
            >
              Generate Notice of Default
            </button>
            <p className="text-xs text-text-color">Use if creditor fails to respond within the specified time frame.</p>
          </div>
        </div>
      )}

      {escalationDoc && (
        <div className="p-6 bg-bg-color border border-primary rounded-lg space-y-4 mt-6">
          <h3 className="text-xl font-bold">Generated Escalation Document</h3>
          <textarea
            readOnly
            className="w-full h-96 p-3 font-mono text-sm bg-bg-color border border-primary rounded-md"
            value={escalationDoc}
          />
        </div>
      )}

      {escalationDoc && (
        <div className="p-6 bg-bg-color border border-primary rounded-lg space-y-4 mt-6">
          <h3 className="text-xl font-bold">Final Ascent: Sovereign Seal</h3>
          <p className="text-sm text-text-color">Generate a final affidavit to affirm your authorship and seal the remedy process.</p>
          <div className="flex items-center space-x-4 pt-2">
            <button
              onClick={handleGenerateCompletionAffidavit}
              className="bg-accent text-white font-bold py-2 px-6 rounded-lg hover:bg-accent transition-colors"
            >
              Generate Affidavit of Completion
            </button>
          </div>
        </div>
      )}

      {completionAffidavit && (
        <div className="p-6 bg-bg-color border border-primary rounded-lg space-y-4 mt-6">
          <h3 className="text-xl font-bold">Affidavit of Completion</h3>
          <textarea
            readOnly
            className="w-full h-96 p-3 font-mono text-sm bg-bg-color border border-primary rounded-md"
            value={completionAffidavit}
          />
        </div>
      )}
    </>
  );
};

export default EscalationProtocols;