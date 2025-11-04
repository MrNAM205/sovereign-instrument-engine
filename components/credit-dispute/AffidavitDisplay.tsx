

import React, { useContext } from 'react';
import ReactQuill from 'react-quill';
import { CreditDisputeDispatchContext, CreditDisputeStateContext } from './CreditDisputeContext';
import { LogContext } from '../LogContext';
import { jsPDF } from 'jspdf';
import { JurisdictionContext } from '../JurisdictionContext';
import JurisdictionalOverlay from '../JurisdictionalOverlay';

const AffidavitDisplay: React.FC = () => {
  const state = useContext(CreditDisputeStateContext);
  const dispatch = useContext(CreditDisputeDispatchContext);
  const logContext = useContext(LogContext);
  const jurisdictionContext = useContext(JurisdictionContext);

  if (!state || !dispatch || !jurisdictionContext) {
    return null;
  }

  const { affidavit, manualEdit, exportFormat, includeExtras, analysis } = state;
  const { jurisdiction } = jurisdictionContext;

  const copyToClipboard = () => {
    if (affidavit) {
      navigator.clipboard.writeText(affidavit);
      alert("Affidavit copied to clipboard!");
      logContext?.addLogEntry({ type: 'affidavit', description: 'Copied affidavit to clipboard' });
    }
  }

  const downloadAffidavit = () => {
    if (!affidavit) return;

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
          doc.setFont("Times", "Normal");
          doc.setFontSize(10);
          const analysisLines = doc.splitTextToSize(analysis, 170);
          doc.text(analysisLines, 20, y);
          y += analysisLines.length * 4 + 10;
        }
      }

      doc.save('sovereign_dispute_bundle.pdf');
      logContext?.addLogEntry({ type: 'affidavit', description: `Downloaded bundle as .pdf` });

    } else { // Handle .txt export
      let bundleContent = affidavit;

      if (includeExtras) {
        const analysisSummary = analysis ? `--- ANALYSIS SUMMARY ---\n\n${analysis}` : ''
        const timestamp = `--- METADATA ---\n\nExport Timestamp: ${new Date().toISOString()}`;

        bundleContent = `${affidavit}\n\n${analysisSummary}\n\n${timestamp}`;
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

  if (!affidavit) {
    return null;
  }

  return (
    <div className="p-6 bg-bg-color border border-primary rounded-lg space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-xl font-bold">Generated Dispute Affidavit</h3>
        <div className="flex items-center">
          <span className="text-sm mr-2">Manual Edit</span>
          <label className="relative inline-flex items-center cursor-pointer">
            <input type="checkbox" checked={manualEdit} onChange={() => dispatch({ type: 'SET_MANUAL_EDIT', payload: !manualEdit })} className="sr-only peer" />
            <div className="w-11 h-6 bg-primary peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-accent rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-accent after:border-primary after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-secondary"></div>
          </label>
        </div>
      </div>

      {manualEdit ? (
        <ReactQuill theme="snow" value={affidavit} onChange={(value) => dispatch({ type: 'SET_AFFIDAVIT', payload: value })} />
      ) : (
        <textarea
          readOnly
          className="w-full h-96 p-3 font-mono text-sm bg-bg-color border border-primary rounded-md"
          value={affidavit}
        />
      )}

      <div className="flex justify-center items-center space-x-4 mt-4 p-4 bg-bg-color rounded-lg border border-primary">
        <div>
          <label htmlFor="export-format" className="block text-sm font-medium text-text-color">Export Format</label>
          <select
            id="export-format"
            value={exportFormat}
            onChange={(e) => dispatch({ type: 'SET_EXPORT_FORMAT', payload: e.target.value as '.txt' | '.pdf' })}
            className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-primary focus:outline-none focus:ring-accent focus:border-accent sm:text-sm rounded-md"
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
            onChange={(e) => dispatch({ type: 'SET_INCLUDE_EXTRAS', payload: e.target.checked })}
            className="h-4 w-4 text-accent border-primary rounded focus:ring-accent"
          />
          <label htmlFor="include-extras" className="ml-2 block text-text-color">
            Include Analysis & Commentary
          </label>
        </div>
      </div>

      <div className="text-center space-x-4">
        <button
          onClick={copyToClipboard}
          className="bg-accent text-white font-bold py-2 px-6 rounded-lg hover:bg-accent transition-colors"
        >
          Copy to Clipboard
        </button>
        <button
          onClick={downloadAffidavit}
          className="bg-primary text-white font-bold py-2 px-6 rounded-lg hover:bg-primary transition-colors"
        >
          Download Affidavit
        </button>
      </div>
    </div>
  );
};

export default AffidavitDisplay;
