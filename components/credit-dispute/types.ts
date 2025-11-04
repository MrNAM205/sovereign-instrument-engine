
export type CreditDisputeState = {
  file: File | null;
  analysis: string;
  isLoading: boolean;
  error: string | null;
  affidavit: string;
  isGeneratingAffidavit: boolean;
  manualEdit: boolean;
  exportFormat: '.txt' | '.pdf';
  includeExtras: boolean;
  escalationDoc: string;
  completionAffidavit: string;
};

export type CreditDisputeAction =
  | { type: 'SET_FILE'; payload: File | null }
  | { type: 'SET_ANALYSIS'; payload: string }
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_ERROR'; payload: string | null }
  | { type: 'SET_AFFIDAVIT'; payload: string }
  | { type: 'SET_GENERATING_AFFIDAVIT'; payload: boolean }
  | { type: 'SET_MANUAL_EDIT'; payload: boolean }
  | { type: 'SET_EXPORT_FORMAT'; payload: '.txt' | '.pdf' }
  | { type: 'SET_INCLUDE_EXTRAS'; payload: boolean }
  | { type: 'SET_ESCALATION_DOC'; payload: string }
  | { type: 'SET_COMPLETION_AFFIDAVIT'; payload: string }
  | { type: 'RESET_STATE' };

