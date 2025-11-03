
import React, { useState, useContext } from 'react';
import ReactMarkdown from 'react-markdown';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';
import { LogContext } from './LogContext';
import { JurisdictionContext } from './JurisdictionContext';
import { jsPDF } from "jspdf";
import { AgentContext } from './AgentContext';

const UploadIcon: React.FC = () => (
    <svg className="w-8 h-8 mb-4 text-slate-500" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 20 16">
        <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 13h3a3 3 0 0 0 0-6h-.025A5.56 5.56 0 0 0 16 6.5 5.5 5.5 0 0 0 5.207 5.021C5.137 5.017 5.071 5 5 5a4 4 0 0 0 0 8h2.167M10 15V6m0 0L8 8m2-2 2 2"/>
    </svg>
);

const LoadingSpinner: React.FC = () => (
    <div className="flex justify-center items-center p-8">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-slate-700"></div>
    </div>
);

const fileToGenerativePart = (file: File) => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = (e) => {
            const dataUrl = e.target?.result as string;
            if (!dataUrl) {
                reject(new Error("File is empty or could not be read."));
                return;
            }
            const [header, base64Data] = dataUrl.split(',');
            const mimeType = header.match(/:(.*?);/)?.[1];
            if (!mimeType || !base64Data) {
                reject(new Error("Invalid file format."));
                return;
            }
            resolve({
                data: base64Data,
                mimeType: mimeType,
            });
        };
        reader.onerror = () => {
            reject(new Error("Failed to read the file."));
        };
        reader.readAsDataURL(file);
    });
};


const CreditDispute: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [analysis, setAnalysis] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [affidavit, setAffidavit] = useState<string>('');
  const [isGeneratingAffidavit, setIsGeneratingAffidavit] = useState<boolean>(false);
  const [manualEdit, setManualEdit] = useState<boolean>(false);
  const [exportFormat, setExportFormat] = useState<'.txt' | '.pdf'>('.txt');
  const [includeExtras, setIncludeExtras] = useState<boolean>(true);
  const [escalationDoc, setEscalationDoc] = useState<string>('');
  const [completionAffidavit, setCompletionAffidavit] = useState<string>('');
  const logContext = useContext(LogContext);
  const jurisdictionContext = useContext(JurisdictionContext);
  const agentContext = useContext(AgentContext);


  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files.length > 0) {
      const selectedFile = event.target.files[0];
      const allowedTypes = ['text/plain', 'application/pdf'];
      
      if (!allowedTypes.includes(selectedFile.type)) {
          setError('Unsupported file type. Please upload a .txt or .pdf file.');
          setFile(null);
          setAnalysis('');
          setAffidavit('');
          return;
      }

      setFile(selectedFile);
      setAnalysis('');
      setAffidavit('');
      setError(null);
      logContext?.addLogEntry({ type: 'upload', description: `Uploaded file: ${selectedFile.name}`, metadata: { size: selectedFile.size, type: selectedFile.type } });
      agentContext?.setRemedyState('FILE_UPLOADED');
    }
  };

  const handleAnalyze = async () => {
    if (!file) return;

    setIsLoading(true);
    setError(null);
    setAnalysis('');
    setAffidavit('');
    logContext?.addLogEntry({ type: 'analysis', description: `Started analysis for: ${file.name}` });

    try {
        const filePart = await fileToGenerativePart(file);
        const prompt = `You are an expert in sovereign law, the UCC, and credit reporting laws like the FCRA. Analyze the following credit report document. Identify potential inaccuracies, unverifiable items, and opportunities for lawful dispute. For each item you identify, explain the basis for the dispute from a sovereign perspective and suggest a brief course of action. Format your response in clear, actionable markdown.`;

        const response = await fetch('/api/analyze', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                file: filePart,
                prompt: prompt,
            }),
        });

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const reader = response.body?.getReader();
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
            setAnalysis((prev) => prev + chunk);
        }
        logContext?.addLogEntry({ type: 'analysis', description: `Finished analysis for: ${file.name}`, metadata: { result: analysisResult } });
        agentContext?.setRemedyState('ANALYSIS_COMPLETE');

    } catch (err) {
        console.error("Analysis error:", err);
        setError("Failed to analyze the credit report. Please try again.");
        logContext?.addLogEntry({ type: 'analysis', description: `Failed analysis for: ${file.name}`, metadata: { error: err } });
    } finally {
        setIsLoading(false);
    }
  };
  
  const handleGenerateAffidavit = async () => {
    if (!analysis || !file || !jurisdictionContext) return;

    setIsGeneratingAffidavit(true);
    setError(null);
    const { jurisdiction } = jurisdictionContext;
    logContext?.addLogEntry({ type: 'affidavit', description: `Started affidavit generation for: ${file.name} under ${jurisdiction} jurisdiction` });

    const getJurisdictionPrompt = () => {
        switch (jurisdiction) {
            case "Commerce (UCC)":
                return `Based on the original credit report and the following analysis, draft a formal Commercial Dispute Declaration under UCC and FCRA guidelines. The document should be structured for a commercial administrative process. Structure it as follows:

1.  **Header:** "Commercial Dispute Declaration and Opportunity to Cure".
2.  **Parties:** Clearly identify the Declarant ([Your Name], [Your Address]) and the Respondent (Credit Reporting Agency).
3.  **Numbered Declarations:** Convert each inaccuracy into a numbered statement, citing relevant sections of the FCRA (e.g., "1. The tradeline from [Creditor Name] is disputed pursuant to 15 U.S.C. § 1681i.").
4.  **Demand for Remedy:** Include a clear demand for verification, validation, and removal of unverified information.
5.  **Closing:** End with a closing like "Under penalty of perjury under the laws of the United States of America..." and a signature block.`;
            case "Equity (Remedy)":
                return `Based on the original credit report and the following analysis, draft a formal, legally structured Affidavit of Truth under Equity Jurisdiction. The affidavit should be written from a sovereign perspective, ready for the user to copy, notarize, and send as a lawful dispute instrument. Structure it as follows:

1.  **Jurisdictional Header:** Start with a clear header like "Affidavit of Truth in the Matter of [Your Name]".
2.  **Declarant Metadata:** Include placeholders for the declarant's information: [Your Name], [Your Address], and a statement of sovereign status (e.g., "a living soul, competent to testify").
3.  **Numbered Declarations:** Convert each identified inaccuracy from the analysis into a numbered, declarative statement of fact (e.g., "1. That the alleged tradeline from [Creditor Name] is inaccurate and unverified.").
4.  **Signature Block:** End with a formal signature block including a line for the signature, the printed name, and a notary block with space for the notary's signature, seal, and commission expiry.`;
            case "Trust (Private Settlement)":
                 return `Based on the analysis, draft a private communication for settlement as a Trustee. The tone should be administrative and non-adversarial. Structure it as follows:

1.  **Header:** "Notice of Discrepancy and Offer of Settlement".
2.  **From:** The [Your Name] Trust.
3.  **Body:** Frame the dispute as an accounting error. "An audit of the attached record has revealed discrepancies. We propose a private settlement to correct the record and discharge this matter."
4.  **Closing:** "By: [Your Name], Trustee".`;
            case "Common Law (Land)":
                return `Draft a Declaration in the Nature of an Affidavit from the perspective of a living man/woman on the land. The language should be plain and direct. Structure it as follows:

1.  **Header:** "Declaration of a Living Man/Woman".
2.  **Statement of Status:** "I, [Your Name], one of the people, make this declaration in my own right."
3.  **Body:** Directly state the facts. "The claim made by [Creditor Name] is not known to me. I have no contract with this entity. The record is false."
4.  **Closing:** "By special appearance, without prejudice. All rights reserved."`;
            default:
                return 'Generate a generic dispute letter.';
        }
    };

    try {
        const filePart = await fileToGenerativePart(file);
        const prompt = getJurisdictionPrompt();

        const response = await fetch('/api/generate-affidavit', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                file: filePart,
                analysis: analysis,
                prompt: prompt,
            }),
        });

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const reader = response.body?.getReader();
        if (!reader) {
            throw new Error("Failed to get response reader.");
        }

        const decoder = new TextDecoder();
        const getSignatureBlock = () => {
            switch (jurisdiction) {
                case "Commerce (UCC)":
                    return `\n\nSigned under penalty of perjury, without prejudice, all rights reserved.\nBy: ___________________________\nAuthorized Representative for [NAME IN CAPS]`;
                case "Equity (Remedy)":
                    return `\n\nI declare under divine law and equity that the foregoing is true and correct.\nBy: ___________________________\nLiving Man/Woman: [First-Middle:House of Last]`;
                case "Trust (Private Settlement)":
                    return `\n\nAs Trustee for the Private Trust, I affirm the above as true and complete.\nBy: ___________________________\nTrustee: [Name]`;
                case "Common Law (Land)":
                    return `\n\nBy special appearance, without prejudice. All rights reserved.\n___________________________`;
                default:
                    return '';
            }
        };

        let affidavitResult = '';
        while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            const chunk = decoder.decode(value);
            affidavitResult += chunk;
            setAffidavit((prev) => prev + chunk);
        }

        const finalAffidavit = affidavitResult + getSignatureBlock();
        setAffidavit(finalAffidavit);

        logContext?.addLogEntry({ type: 'affidavit', description: `Finished affidavit generation for: ${file.name}`, metadata: { result: finalAffidavit } });
        agentContext?.setRemedyState('AFFIDAVIT_GENERATED');

    } catch (err) {
        console.error("Affidavit generation error:", err);
        setError("Failed to generate the affidavit. Please try again.");
        logContext?.addLogEntry({ type: 'affidavit', description: `Failed affidavit generation for: ${file.name}`, metadata: { error: err } });
    } finally {
        setIsGeneratingAffidavit(false);
    }
  };

  const handleGenerateEscalation = async (docType: 'Notice of Fault' | 'Notice of Default') => {
    if (!affidavit || !jurisdictionContext) return;

    setIsGeneratingAffidavit(true); // Reuse loading state
    setEscalationDoc('');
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
        const prompt = getEscalationPrompt();
        const response = await fetch('/api/generate-affidavit', { // Reusing the same API endpoint
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                // No file needed, we use the existing affidavit text
                analysis: affidavit, // Sending original affidavit as context
                prompt: prompt,
            }),
        });

        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);

        const reader = response.body?.getReader();
        if (!reader) throw new Error("Failed to get response reader.");

        const decoder = new TextDecoder();
        let result = '';
        while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            const chunk = decoder.decode(value);
            result += chunk;
            setEscalationDoc(prev => prev + chunk);
        }
        logContext?.addLogEntry({ type: 'escalation', description: `Finished generation of ${docType}`, metadata: { result } });
        agentContext?.setRemedyState('ESCALATION_GENERATED');

    } finally {
        setIsGeneratingAffidavit(false);
    }
  };

  const handleGenerateCompletionAffidavit = async () => {
    if (!jurisdictionContext || !file) return;

    setIsGeneratingAffidavit(true);
    setCompletionAffidavit('');
    const { jurisdiction } = jurisdictionContext;
    logContext?.addLogEntry({ type: 'completion', description: `Started generation of Affidavit of Completion.` });

    const prompt = `Draft a ceremonial "Affidavit of Completion." The document should be a formal declaration sealing the entire remedy process. It should include:

1.  **Header:** "Affidavit of Sovereign Completion and Final Record"
2.  **Declarant:** "I, [Name], a living soul, hereby affirm..."
3.  **Body:** A summary of the process undertaken. For example: "...that I have completed the remedy cycle for the matter concerning the instrument known as '${file.name}' under the jurisdiction of ${jurisdiction}. This affidavit affirms my authorship, the lineage of the process (including initial affidavit, analysis, and escalations), and my lawful dominion over this record."
4.  **Closing:** A final, powerful signature block appropriate for a sovereign declaration.`;

    try {
        const response = await fetch('/api/generate-affidavit', { // Reusing the same API endpoint
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ prompt, analysis: affidavit }), // Send original affidavit for context
        });

        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);

        const reader = response.body?.getReader();
        if (!reader) throw new Error("Failed to get response reader.");

        const decoder = new TextDecoder();
        let result = '';
        while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            const chunk = decoder.decode(value);
            result += chunk;
            setCompletionAffidavit(prev => prev + chunk);
        }
        logContext?.addLogEntry({ type: 'completion', description: `Finished generation of Affidavit of Completion.`, metadata: { result } });

    } catch (err) {
        console.error("Completion affidavit generation error:", err);
        setError("Failed to generate the completion affidavit.");
    } finally {
        setIsGeneratingAffidavit(false);
    }
  };



  const copyToClipboard = () => {
      if (affidavit) {
          navigator.clipboard.writeText(affidavit);
          alert("Affidavit copied to clipboard!");
          logContext?.addLogEntry({ type: 'affidavit', description: 'Copied affidavit to clipboard' });
      }
  }

  const downloadAffidavit = () => {
    if (!affidavit || !jurisdictionContext) return;

    const { jurisdiction } = jurisdictionContext;

    if (exportFormat === '.pdf') {
        const doc = new jsPDF();
        doc.setFont("Times", "Normal");
        doc.setFontSize(12);

        let y = 20;

        doc.text("Sovereign Dispute Bundle", 105, y, { align: 'center' });
        y += 10;
        doc.setLineWidth(0.5);
        doc.line(20, y, 190, y);
        y += 10;

        doc.setFontSize(10);
        doc.text(`Jurisdiction: ${jurisdiction}`, 20, y);
        doc.text(`Timestamp: ${new Date().toISOString()}`, 190, y, { align: 'right' });
        y += 15;

        doc.setFontSize(12);
        doc.setFont("Times", "Bold");
        doc.text("Affidavit of Dispute", 20, y);
        y += 10;
        doc.setFont("Times", "Normal");
        const affidavitLines = doc.splitTextToSize(affidavit, 170);
        doc.text(affidavitLines, 20, y);
        y += affidavitLines.length * 5 + 10; // Approximate height

        if (includeExtras) {
            if (y > 250) { // Add new page if content is long
                doc.addPage();
                y = 20;
            }

            if (analysis) {
                doc.setFontSize(12);
                doc.setFont("Times", "Bold");
                doc.text("Analysis Summary", 20, y);
                y += 10;
                doc.setFont("Times", "Normal
                doc.setFontSize(10);
                const analysisLines = doc.splitTextToSize(analysis, 170);
                doc.text(analysisLines, 20, y);
                y += analysisLines.length * 4 + 10;
            }

            if (y > 250) {
                doc.addPage();
                y = 20;
            }

            const getJurisdictionalCommentary = () => {
                switch (jurisdiction) {
                    case "Commerce (UCC)": return "Guidance for UCC operations...";
                    case "Equity (Remedy)": return `Your affidavit is now a declaration of truth...`;
                    case "Trust (Private Settlement)": return "Guidance for private settlement...";
                    case "Common Law (Land)": return "Guidance for common law on the land...";
                    default: return "";
                }
            };

            doc.setFontSize(12);
            doc.setFont("Times", "Bold");
            doc.text("Jurisdictional Commentary", 20, y);
            y += 10;
            doc.setFont("Times", "Normal");
            doc.setFontSize(10);
            const commentaryLines = doc.splitTextToSize(getJurisdictionalCommentary(), 170);
            doc.text(commentaryLines, 20, y);
        }

        doc.save('sovereign_dispute_bundle.pdf');
        logContext?.addLogEntry({ type: 'affidavit', description: `Downloaded bundle as .pdf` });

    } else { // Handle .txt export
        const getJurisdictionalCommentary = () => {
            switch (jurisdiction) {
                case "Commerce (UCC)": return "Guidance for UCC operations...";
                case "Equity (Remedy)": return `Your affidavit is now a declaration of truth. You are not disputing as a consumer—you are asserting remedy as a living man/woman. Consider adding a clause: “I do not consent to corporate jurisdiction.”`;
                case "Trust (Private Settlement)": return "Guidance for private settlement...";
                case "Common Law (Land)": return "Guidance for common law on the land...";
                default: return "";
            }
        };

        let bundleContent = affidavit;

        if (includeExtras) {
            const analysisSummary = analysis ? `--- ANALYSIS SUMMARY ---\n\n${analysis}` : ''
            const commentary = `--- JURISDICTIONAL COMMENTARY (${jurisdiction}) ---\n\n${getJurisdictionalCommentary()}`;
            const timestamp = `--- METADATA ---\n\nExport Timestamp: ${new Date().toISOString()}`;

            bundleContent = `${affidavit}\n\n${analysisSummary}\n\n${commentary}\n\n${timestamp}`;
        }

        const blob = new Blob([bundleContent], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `sovereign_dispute_bundle.txt`;
        link.click();
        URL.revokeObjectURL(url);
        logContext?.addLogEntry({ type: 'affidavit', description: `Downloaded bundle as .txt` });
    }
  }


  return (
    <div className="bg-white/50 border border-slate-200 p-6 rounded-lg shadow-sm space-y-6">
      <div>
        <label htmlFor="file-upload" className="cursor-pointer">
          <div className="flex flex-col items-center justify-center w-full h-48 border-2 border-slate-300 border-dashed rounded-lg bg-slate-50 hover:bg-slate-100 transition-colors">
            <UploadIcon />
            <p className="mb-2 text-sm text-slate-500"><span className="font-semibold">Click to upload</span> or drag and drop</p>
            <p className="text-xs text-slate-500">Upload your credit report (.txt or .pdf)</p>
          </div>
        </label>
        <input id="file-upload" name="file-upload" type="file" className="sr-only" onChange={handleFileChange} accept=".txt,.pdf" />
      </div>

      {file && (
        <div className="text-center p-3 bg-slate-100 border border-slate-200 rounded-lg">
           <p className="text-sm text-slate-800 font-semibold">{file.name}</p>
           <p className="text-xs text-slate-500">
               Type: {file.type} | Size: {(file.size / 1024).toFixed(2)} KB
           </p>
        </div>
      )}

      <div className="text-center">
        <button
          onClick={handleAnalyze}
          disabled={!file || isLoading}
          className="bg-[#1E2A3A] text-white font-bold py-3 px-8 rounded-lg hover:bg-[#3c5472] transition-colors disabled:bg-slate-400 disabled:cursor-not-allowed w-full sm:w-auto"
        >
          {isLoading ? 'Analyzing...' : 'Analyze Credit Report'}
        </button>
      </div>

      {isLoading && <LoadingSpinner />}
      {error && <div className="p-4 text-center text-red-700 bg-red-100 border border-red-300 rounded-lg">{error}</div>}
      
      {analysis && (
        <div className="p-6 bg-white border border-slate-200 rounded-lg prose prose-slate max-w-none">
           <h3 className="text-xl font-bold mb-4">Analysis Results</h3>
           <ReactMarkdown>{analysis}</ReactMarkdown>
           
           <div className="text-center mt-6">
                <button
                    onClick={handleGenerateAffidavit}
                    disabled={isGeneratingAffidavit}
                    className="bg-green-700 text-white font-bold py-3 px-8 rounded-lg hover:bg-green-800 transition-colors disabled:bg-slate-400 disabled:cursor-not-allowed w-full sm:w-auto"
                >
                    {isGeneratingAffidavit ? 'Generating...' : 'Generate Dispute Affidavit'}
                </button>
           </div>
        </div>
      )}

      {isGeneratingAffidavit && <LoadingSpinner />}

      {affidavit && (
          <div className="p-6 bg-white border border-slate-200 rounded-lg space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="text-xl font-bold">Generated Dispute Affidavit</h3>
                <div className="flex items-center">
                    <span className="text-sm mr-2">Manual Edit</span>
                    <label className="relative inline-flex items-center cursor-pointer">
                        <input type="checkbox" checked={manualEdit} onChange={() => setManualEdit(!manualEdit)} className="sr-only peer" />
                        <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                    </label>
                </div>
              </div>

              {manualEdit ? (
                <ReactQuill theme="snow" value={affidavit} onChange={setAffidavit} />
              ) : (
                <textarea
                    readOnly
                    className="w-full h-96 p-3 font-mono text-sm bg-slate-50 border border-slate-300 rounded-md"
                    value={affidavit}
                />
              )}

              <div className="flex justify-center items-center space-x-4 mt-4 p-4 bg-slate-50 rounded-lg border border-slate-200">
                  <div>
                      <label htmlFor="export-format" className="block text-sm font-medium text-slate-700">Export Format</label>
                      <select
                          id="export-format"
                          value={exportFormat}
                          onChange={(e) => setExportFormat(e.target.value as '.txt' | '.pdf')}
                          className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md"
                      >
                          <option value=".txt">.txt</option>
                          <option value=".pdf">.pdf</option>
                      </select>
                  </div>
                  <div className="flex items-center pt-5">
                      <input
                          id="include-extras"
                          type="checkbox"
                          checked={includeExtras}
                          onChange={(e) => setIncludeExtras(e.target.checked)}
                          className="h-4 w-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
                      />
                      <label htmlFor="include-extras" className="ml-2 block text-sm text-slate-900">
                          Include Analysis & Commentary
                      </label>
                  </div>
              </div>

              <div className="text-center space-x-4">
                <button
                    onClick={copyToClipboard}
                    className="bg-blue-600 text-white font-bold py-2 px-6 rounded-lg hover:bg-blue-700 transition-colors"
                >
                    Copy to Clipboard
                </button>
                <button
                    onClick={downloadAffidavit}
                    className="bg-gray-600 text-white font-bold py-2 px-6 rounded-lg hover:bg-gray-700 transition-colors"
                >
                    Download Affidavit
                </button>
              </div>
          </div>
      )}

      {affidavit && !isGeneratingAffidavit && (
        <div className="p-6 bg-white border border-slate-200 rounded-lg space-y-4 mt-6">
            <h3 className="text-xl font-bold">Escalation Protocols</h3>
            <p className="text-sm text-slate-600">If your initial affidavit is ignored or rejected, you can escalate your claim. Select the appropriate response based on the creditor's action (or inaction).</p>
            <div className="flex items-center space-x-4 pt-2">
                <button
                    onClick={() => handleGenerateEscalation('Notice of Fault')}
                    className="bg-amber-600 text-white font-bold py-2 px-6 rounded-lg hover:bg-amber-700 transition-colors"
                >
                    Generate Notice of Fault
                </button>
                <p className="text-xs text-slate-500">Use if creditor fails to rebut your affidavit point-for-point.</p>
            </div>
             <div className="flex items-center space-x-4 pt-2">
                <button
                    onClick={() => handleGenerateEscalation('Notice of Default')}
                    className="bg-red-700 text-white font-bold py-2 px-6 rounded-lg hover:bg-red-800 transition-colors"
                >
                    Generate Notice of Default
                </button>
                <p className="text-xs text-slate-500">Use if creditor fails to respond within the specified time frame.</p>
            </div>
        </div>
      )}

      {escalationDoc && (
          <div className="p-6 bg-white border border-slate-200 rounded-lg space-y-4 mt-6">
              <h3 className="text-xl font-bold">Generated Escalation Document</h3>
              <textarea
                  readOnly
                  className="w-full h-96 p-3 font-mono text-sm bg-slate-50 border border-slate-300 rounded-md"
                  value={escalationDoc}
              />
          </div>
      )}

      {escalationDoc && (
        <div className="p-6 bg-white border border-slate-200 rounded-lg space-y-4 mt-6">
            <h3 className="text-xl font-bold">Final Ascent: Sovereign Seal</h3>
            <p className="text-sm text-slate-600">Generate a final affidavit to affirm your authorship and seal the remedy process.</p>
            <div className="flex items-center space-x-4 pt-2">
                <button
                    onClick={handleGenerateCompletionAffidavit}
                    className="bg-indigo-600 text-white font-bold py-2 px-6 rounded-lg hover:bg-indigo-700 transition-colors"
                >
                    Generate Affidavit of Completion
                </button>
            </div>
        </div>
      )}

      {completionAffidavit && (
            <div className="p-6 bg-white border border-slate-200 rounded-lg space-y-4 mt-6">
                <h3 className="text-xl font-bold">Affidavit of Completion</h3>
                <textarea
                    readOnly
                    className="w-full h-96 p-3 font-mono text-sm bg-slate-50 border border-slate-300 rounded-md"
                    value={completionAffidavit}
                />
            </div>
      )}
    </div>
  );
};

export default CreditDispute;
