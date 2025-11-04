
import { CreditDisputeState, CreditDisputeAction } from './types';

export const initialState: CreditDisputeState = {
  file: null,
  analysis: '',
  isLoading: false,
  error: null,
  affidavit: '',
  isGeneratingAffidavit: false,
  manualEdit: false,
  exportFormat: '.txt',
  includeExtras: true,
  escalationDoc: '',
  completionAffidavit: '',
};

export const creditDisputeReducer = (state: CreditDisputeState, action: CreditDisputeAction): CreditDisputeState => {
  switch (action.type) {
    case 'SET_FILE':
      return { ...state, file: action.payload };
    case 'SET_ANALYSIS':
      return { ...state, analysis: action.payload };
    case 'SET_LOADING':
      return { ...state, isLoading: action.payload };
    case 'SET_ERROR':
      return { ...state, error: action.payload };
    case 'SET_AFFIDAVIT':
      return { ...state, affidavit: action.payload };
    case 'SET_GENERATING_AFFIDAVIT':
      return { ...state, isGeneratingAffidavit: action.payload };
    case 'SET_MANUAL_EDIT':
      return { ...state, manualEdit: action.payload };
    case 'SET_EXPORT_FORMAT':
      return { ...state, exportFormat: action.payload };
    case 'SET_INCLUDE_EXTRAS':
      return { ...state, includeExtras: action.payload };
    case 'SET_ESCALATION_DOC':
      return { ...state, escalationDoc: action.payload };
    case 'SET_COMPLETION_AFFIDAVIT':
      return { ...state, completionAffidavit: action.payload };
    case 'RESET_STATE':
      return initialState;
    default:
      return state;
  }
};

