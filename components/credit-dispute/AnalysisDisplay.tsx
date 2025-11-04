
import React, { useContext } from 'react';
import ReactMarkdown from 'react-markdown';
import { CreditDisputeDispatchContext, CreditDisputeStateContext } from './CreditDisputeContext';

interface AnalysisDisplayProps {
  onGenerateAffidavit: () => void;
}

const AnalysisDisplay: React.FC<AnalysisDisplayProps> = ({ onGenerateAffidavit }) => {
  const state = useContext(CreditDisputeStateContext);
  const dispatch = useContext(CreditDisputeDispatchContext);

  if (!state || !dispatch) {
    return null;
  }

  const { analysis, isGeneratingAffidavit } = state;

  if (!analysis) {
    return null;
  }

  return (
    <div className="p-6 bg-bg-color border border-primary rounded-lg prose prose-invert max-w-none">
      <h3 className="text-xl font-bold mb-4">Analysis Results</h3>
      <ReactMarkdown>{analysis}</ReactMarkdown>

      <div className="text-center mt-6">
        <button
          onClick={onGenerateAffidavit}
          disabled={isGeneratingAffidavit}
          className="bg-secondary text-white font-bold py-3 px-8 rounded-lg hover:bg-secondary transition-colors disabled:bg-primary disabled:cursor-not-allowed w-full sm:w-auto"
        >
          {isGeneratingAffidavit ? 'Generating...' : 'Generate Dispute Affidavit'}
        </button>
      </div>
    </div>
  );
};

export default AnalysisDisplay;
