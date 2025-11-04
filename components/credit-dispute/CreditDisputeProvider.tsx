
import React, { useReducer, ReactNode } from 'react';
import { creditDisputeReducer, initialState } from './CreditDisputeReducer';
import { CreditDisputeStateContext, CreditDisputeDispatchContext } from './CreditDisputeContext';

interface CreditDisputeProviderProps {
  children: ReactNode;
}

const CreditDisputeProvider: React.FC<CreditDisputeProviderProps> = ({ children }) => {
  const [state, dispatch] = useReducer(creditDisputeReducer, initialState);

  return (
    <CreditDisputeStateContext.Provider value={state}>
      <CreditDisputeDispatchContext.Provider value={dispatch}>
        {children}
      </CreditDisputeDispatchContext.Provider>
    </CreditDisputeStateContext.Provider>
  );
};

export default CreditDisputeProvider;
