import React, { useReducer, useContext } from 'react';
import { creditDisputeReducer, initialState } from './credit-dispute/CreditDisputeReducer';
import { CreditDisputeStateContext, CreditDisputeDispatchContext } from './credit-dispute/CreditDisputeContext';
import FileUpload from './credit-dispute/FileUpload';
import AnalysisDisplay from './credit-dispute/AnalysisDisplay';
import AffidavitDisplay from './credit-dispute/AffidavitDisplay';
import EscalationProtocols from './credit-dispute/EscalationProtocols';
import { analyzeCreditReport, generateAffidavit } from './credit-dispute/api'; // MODIFIED IMPORT
import { LogContext } from './LogContext';
import { JurisdictionContext } from './JurisdictionContext';
import { AgentContext } from './AgentContext';

const LoadingSpinner: React.FC = () => (
  <div className="flex justify-center items-center p-8">
    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
  </div>
);

const CreditDispute: React.FC = () => {
  const [state, dispatch] = useReducer(creditDisputeReducer, initialState);
  const logContext = useContext(LogContext);
  const jurisdictionContext = useContext(JurisdictionContext);
  const agentContext = useContext(AgentContext);

  const handleAnalyze = async () => {
    if (!state.file) return;

    dispatch({ type: 'SET_LOADING', payload: true });
    dispatch({ type: 'SET_ERROR', payload: null });
    dispatch({ type: 'SET_ANALYSIS', payload: '' });
    dispatch({ type: 'SET_AFFIDAVIT', payload: '' });
    logContext?.addLogEntry({ type: 'analysis', description: `Started analysis for: ${state.file.name}` });

    try {
      const reader = await analyzeCreditReport(state.file, `You are an expert in sovereign law, the UCC, and credit reporting laws like the FCRA. Analyze the following credit report document. Identify potential inaccuracies, unverifiable items, and opportunities for lawful dispute. For each item you identify, explain the basis for the dispute from a sovereign perspective and suggest a brief course of action. Format your response in clear, actionable markdown.`);

      if (!reader) {
        throw new Error("Failed to get response reader.");
      }

      const decoder = new TextDecoder();
      let analysisResult = '';
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value);
        analysisResult += chunk;
        dispatch({ type: 'SET_ANALYSIS', payload: analysisResult });
      }
      logContext?.addLogEntry({ type: 'analysis', description: `Finished analysis for: ${state.file.name}`, metadata: { result: analysisResult } });
      agentContext?.setRemedyState('ANALYSIS_COMPLETE');
    } catch (err: any) {
      console.error("Analysis error:", err);
      dispatch({ type: 'SET_ERROR', payload: "Failed to analyze the credit report. Please try again." });
      logContext?.addLogEntry({ type: 'analysis', description: `Failed analysis for: ${state.file.name}`, metadata: { error: err.message } });
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  };

  const handleGenerateAffidavit = async () => {
    if (!state.analysis || !state.file || !jurisdictionContext) return;

    dispatch({ type: 'SET_GENERATING_AFFIDAVIT', payload: true });
    dispatch({ type: 'SET_ERROR', payload: null });
    const { jurisdiction } = jurisdictionContext;
    logContext?.addLogEntry({ type: 'affidavit', description: `Started affidavit generation for: ${state.file.name} under ${jurisdiction} jurisdiction` });

    const getJurisdictionPrompt = () => {
      switch (jurisdiction) {
        case "Commerce (UCC)":
          return `Based on the original credit report and the following analysis, draft a formal Commercial Dispute Declaration under UCC and FCRA guidelines. The document should be structured for a commercial administrative process. Structure it as follows:\n\n1.  **Header:** "Commercial Dispute Declaration and Opportunity to Cure".\n2.  **Parties:** Clearly identify the Declarant ([Your Name], [Your Address]) and the Respondent (Credit Reporting Agency).\n3.  **Numbered Declarations:** Convert each inaccuracy into a numbered statement, citing relevant sections of the FCRA (e.g., "1. The tradeline from [Creditor Name] is disputed pursuant to 15 U.S.C. § 1681i.").\n4.  **Demand for Remedy:** Include a clear demand for verification, validation, and removal of unverified information.\n5.  **Closing:** End with a closing like "Under penalty of perjury under the laws of the United States of America..." and a signature block.`;
        case "Equity (Remedy)":
          return `Based on the original credit report and the following analysis, draft a formal, legally structured Affidavit of Truth under Equity Jurisdiction. The affidavit should be written from a sovereign perspective, ready for the user to copy, notarize, and send as a lawful dispute instrument. Structure it as follows:\n\n1.  **Jurisdictional Header:** Start with a clear header like "Affidavit of Truth in the Matter of [Your Name]".\n2.  **Declarant Metadata:** Include placeholders for the declarant's information: [Your Name], [Your Address], and a statement of sovereign status (e.g., "a living soul, competent to testify").\n3.  **Numbered Declarations:** Convert each identified inaccuracy from the analysis into a numbered, declarative statement of fact (e.g., "1. That the alleged tradeline from [Creditor Name] is inaccurate and unverified.").\n4.  **Signature Block:** End with a formal signature block including a line for the signature, the printed name, and a notary block with space for the notary's signature, seal, and commission expiry.`;
        case "Trust (Private Settlement)":
          return `Based on the analysis, draft a private communication for settlement as a Trustee. The tone should be administrative and non-adversarial. Structure it as follows:\n\n1.  **Header:** "Notice of Discrepancy and Offer of Settlement".\n2.  **From:** The [Your Name] Trust.\n3.  **Body:** Frame the dispute as an accounting error. "An audit of the attached record has revealed discrepancies. We propose a private settlement to correct the record and discharge this matter.".\n4.  **Closing:** "By: [Your Name], Trustee".`;
        case "Common Law (Land)":
          return `Draft a Declaration in the Nature of an Affidavit from the perspective of a living man/woman on the land. The language should be plain and direct. Structure it as follows:\n\n1.  **Header:** "Declaration of a Living Man/Woman".\n2.  **Statement of Status:** "I, [Your Name], one of the people, make this declaration in my own right.".\n3.  **Body:** Directly state the facts. "The claim made by [Creditor Name] is not known to me. I have no contract with this entity. The record is false.".\n4.  **Closing:** "By special appearance, without prejudice. All rights reserved."`
        default:
          return 'Generate a generic dispute letter.';
      }
    };

    try {
      const reader = await generateAffidavit(state.file, state.analysis, getJurisdictionPrompt());

      if (!reader) {
        throw new Error("Failed to get response reader.");
      }

      const decoder = new TextDecoder();
      let affidavitResult = '';
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value);
        affidavitResult += chunk;
        dispatch({ type: 'SET_AFFIDAVIT', payload: affidavitResult });
      }

      logContext?.addLogEntry({ type: 'affidavit', description: `Finished affidavit generation for: ${state.file.name}`, metadata: { result: affidavitResult } });
      agentContext?.setRemedyState('AFFIDAVIT_GENERATED');
    } catch (err: any) {
      console.error("Affidavit generation error:", err);
      dispatch({ type: 'SET_ERROR', payload: "Failed to generate the affidavit. Please try again." });
      logContext?.addLogEntry({ type: 'affidavit', description: `Failed affidavit generation for: ${state.file.name}`, metadata: { error: err.message } });
    } finally {
      dispatch({ type: 'SET_GENERATING_AFFIDAVIT', payload: false });
    }
  };

  return (
    <CreditDisputeStateContext.Provider value={state}>
      <CreditDisputeDispatchContext.Provider value={dispatch}>
        <div className="bg-primary/50 border border-primary p-6 rounded-lg shadow-sm space-y-6">
          <FileUpload />

          <div className="text-center">
            <button
              onClick={handleAnalyze}
              disabled={!state.file || state.isLoading}
              className="bg-primary text-white font-bold py-3 px-8 rounded-lg hover:bg-secondary transition-colors disabled:bg-primary disabled:cursor-not-allowed w-full sm:w-auto"
            >
              {state.isLoading ? 'Analyzing...' : 'Analyze Credit Report'}
            </button>
          </div>

          {state.isLoading && <LoadingSpinner />}
          {state.error && <div className="p-4 text-center text-red-300 bg-red-900 border border-red-700 rounded-lg">{state.error}</div>}

          <AnalysisDisplay onGenerateAffidavit={handleGenerateAffidavit} />

          {state.isGeneratingAffidavit && <LoadingSpinner />}

          <AffidavitDisplay />

          <EscalationProtocols />
        </div>
      </CreditDisputeDispatchContext.Provider>
    </CreditDisputeStateContext.Provider>
  );
};

export default CreditDispute;
