
import React, { useContext } from 'react';
import { CreditDisputeDispatchContext, CreditDisputeStateContext } from './CreditDisputeContext';
import { LogContext } from '../LogContext';
import { AgentContext } from '../AgentContext';

const UploadIcon: React.FC = () => (
    <svg className="w-8 h-8 mb-4 text-text-color" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 20 16">
        <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 13h3a3 3 0 0 0 0-6h-.025A5.56 5.56 0 0 0 16 6.5 5.5 5.5 0 0 0 5.207 5.021C5.137 5.017 5.071 5 5 5a4 4 0 0 0 0 8h2.167M10 15V6m0 0L8 8m2-2 2 2"/>
    </svg>
);

const FileUpload: React.FC = () => {
  const dispatch = useContext(CreditDisputeDispatchContext);
  const state = useContext(CreditDisputeStateContext);
  const logContext = useContext(LogContext);
  const agentContext = useContext(AgentContext);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files.length > 0) {
      const selectedFile = event.target.files[0];
      const allowedTypes = ['text/plain', 'application/pdf'];

      if (!allowedTypes.includes(selectedFile.type)) {
        dispatch?.({ type: 'SET_ERROR', payload: 'Unsupported file type. Please upload a .txt or .pdf file.' });
        dispatch?.({ type: 'SET_FILE', payload: null });
        return;
      }

      dispatch?.({ type: 'SET_FILE', payload: selectedFile });
      dispatch?.({ type: 'SET_ERROR', payload: null });
      logContext?.addLogEntry({ type: 'upload', description: `Uploaded file: ${selectedFile.name}`, metadata: { size: selectedFile.size, type: selectedFile.type } });
      agentContext?.setRemedyState('FILE_UPLOADED');
    }
  };

  return (
    <div>
      <label htmlFor="file-upload" className="cursor-pointer">
        <div className="flex flex-col items-center justify-center w-full h-48 border-2 border-primary border-dashed rounded-lg bg-bg-color hover:bg-primary transition-colors">
          <UploadIcon />
          <p className="mb-2 text-sm text-text-color"><span className="font-semibold">Click to upload</span> or drag and drop</p>
          <p className="text-xs text-text-color">Upload your credit report (.txt or .pdf)</p>
        </div>
      </label>
      <input id="file-upload" name="file-upload" type="file" className="sr-only" onChange={handleFileChange} accept=".txt,.pdf" />

      {state?.file && (
        <div className="text-center p-3 mt-4 bg-bg-color border border-primary rounded-lg">
          <p className="text-sm text-text-color font-semibold">{state.file.name}</p>
          <p className="text-xs text-text-color">
            Type: {state.file.type} | Size: {(state.file.size / 1024).toFixed(2)} KB
          </p>
        </div>
      )}
    </div>
  );
};

export default FileUpload;
