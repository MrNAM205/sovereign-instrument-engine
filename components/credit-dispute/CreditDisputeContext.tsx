
import { createContext, Dispatch } from 'react';
import { CreditDisputeState, CreditDisputeAction } from './types';

export const CreditDisputeStateContext = createContext<CreditDisputeState | undefined>(undefined);
export const CreditDisputeDispatchContext = createContext<Dispatch<CreditDisputeAction> | undefined>(undefined);

