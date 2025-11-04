import React, { useState } from 'react';
import { GoogleGenAI } from "@google/genai";
import EndorsementModal from './EndorsementModal';

interface Step {
  id: string;
  title: string;
  description?: string;
  icon: string; // Using string for now, could be React component or more complex type
  content?: React.ReactNode; // Optional content for the step
  status: 'completed' | 'pending' | 'failed';
  timestamp?: Date;
}

const remedySteps: Step[] = [
  {
    id: 'upload',
    title: 'Instrument Intake',
    icon: '⬆️',
    description: 'Upload or input the financial instrument for analysis.',
    content: (
      <p>This is the initial phase where the financial instrument is received and prepared for processing. You can upload a document or manually input the instrument details.</p>
    ),
    status: 'completed',
    timestamp: new Date('2025-10-26T10:00:00Z'),
  },
  {
    id: 'analyze',
    title: 'Parse Type',
    icon: '🔍',
    description: 'System parses instrument type (bearer/order) and details.',
    content: (
      <p>The system analyzes the instrument to determine its type (e.g., bearer, order) and extracts key information such as parties involved, amounts, and dates.</p>
    ),
    status: 'completed',
    timestamp: new Date('2025-10-26T10:15:00Z'),
  },
  {
    id: 'endorse',
    title: 'Endorsement Engine',
    icon: '📝',
    description: 'Apply suitable endorsement (Blank, Special, Restrictive, Qualified).',
    status: 'pending',
    timestamp: new Date('2025-10-26T10:30:00Z'),
  },
  {
    id: 'tender',
    title: 'Tender Tracker',
    icon: '📜',
    description: 'Log the offer of payment and track creditor response.',
    content: (
      <div className="mt-2 text-sm text-text-color">
        <ul className="list-disc list-inside space-y-1">
          <li>Offer Logged: Records the details of the tender made.</li>
          <li>Rejection Noted: Documents instances where the tender was rejected.</li>
        </ul>
      </div>
    ),
    status: 'pending',
  },
  {
    id: 'fault',
    title: 'Notice of Fault',
    icon: '⚠️',
    description: 'If rejected, issue a notice of fault to establish legal standing.',
    content: (
      <p>If the tender is rejected, a formal Notice of Fault can be generated to establish legal standing and document the non-acceptance.</p>
    ),
    status: 'pending',
  },
  {
    id: 'jurisdiction',
    title: 'Jurisdiction Overlay',
    icon: '⚖️',
    description: 'Route logic based on land/air/water domains and equity remedy.',
    content: (
      <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mt-2 text-sm">
        <div className="bg-amber-100 p-2 rounded text-text-color">Land → Common Law</div>
        <div className="bg-sky-100 p-2 rounded text-text-color">Air → Trust Law</div>
        <div className="bg-blue-100 p-2 rounded text-text-color">Water → Contract Law</div>
        <div className="bg-green-100 p-2 rounded text-text-color">Equity → Remedy Path</div>
      </div>
    ),
    status: 'pending',
  },
  {
    id: 'discharge_completion',
    title: 'Discharge Logger',
    icon: '✅',
    description: 'Record lawful discharge, settlement, or preservation of tender.',
    content: (
      <div className="mt-2 text-sm text-text-color">
        <ul className="list-disc list-inside space-y-1">
          <li>Accepted → Discharged: The instrument is successfully discharged.</li>
          <li>Rejected → Tender Preserved: The lawful offer is preserved despite rejection.</li>
          <li>Compromised → Settled: A settlement has been reached.</li>
        </ul>
      </div>
    ),
    status: 'pending',
  },
  {
    id: 'commentary',
    title: 'Commentary Overlay',
    icon: '💬',
    description: 'Integrates teachings from Brandon and David to guide AI reflection and user education.',
    content: (
      <p>This section provides integrated teachings and commentary from sovereign experts to guide the AI's reflection and enhance user understanding.</p>
    ),
    status: 'pending',
  },
];

const RemedyStepper: React.FC = () => {
  const [activeStep, setActiveStep] = useState<string>(remedySteps[0].id);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedEndorsement, setSelectedEndorsement] = useState<string | null>(null);
  const [endorsementExplanation, setEndorsementExplanation] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleLearnMore = async (endorsementType: string) => {
    setSelectedEndorsement(endorsementType);
    setIsModalOpen(true);
    setIsLoading(true);
    setError(null);
    setEndorsementExplanation('');

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const prompt = `Explain a '${endorsementType}' endorsement on a negotiable instrument according to the UCC. What are its implications? Explain it clearly and concisely for someone studying sovereign remedy.`;
      
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
      });

      setEndorsementExplanation(response.text);
    } catch (err) {
      console.error("Gemini API error:", err);
      setError('Failed to load explanation. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setSelectedEndorsement(null);
    setEndorsementExplanation('');
    setError(null);
  };

  const endorsementTypes = ['Blank', 'Special', 'Restrictive', 'Qualified'];

  return (
    <>
      <div className="flex flex-col items-center w-full">
        <div className="w-full overflow-x-auto p-4">
          <div className="flex justify-between items-center space-x-4 min-w-max">
            {remedySteps.map((step, index) => (
              <div 
                key={step.id} 
                className={`flex flex-col items-center cursor-pointer p-3 rounded-lg transition-all duration-300 
                           ${activeStep === step.id ? 'bg-primary text-white shadow-lg' : 'bg-card-bg-color text-text-color'} 
                           border border-card-border-color hover:border-primary-color
                          `}
                onClick={() => setActiveStep(step.id)}
              >
                <span className="text-2xl mb-2">{step.icon}</span>
                <span className="font-semibold text-sm whitespace-nowrap">{step.title}</span>
                {step.description && activeStep === step.id && (
                    <p className="text-xs text-white\/80 mt-1 text-center max-w-[100px]">{step.description}</p>
                )}
                {activeStep === step.id && (
                  <div className="mt-2 text-xs flex flex-col items-center">
                    <span className="capitalize">Status: {step.status}</span>
                    {step.timestamp && (
                      <span>{step.timestamp.toLocaleString()}</span>
                    )}
                    <div className="flex space-x-2 mt-2">
                      <button className="bg-blue-500 hover:bg-blue-700 text-white py-1 px-2 rounded">Replay</button>
                      <button className="bg-green-500 hover:bg-green-700 text-white py-1 px-2 rounded">Edit</button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="mt-8 w-full bg-card-bg-color border border-card-border-color rounded-lg p-6 shadow-md">
          <h3 className="text-xl font-bold mb-4 text-text-color">Current Step: {remedySteps.find(step => step.id === activeStep)?.title}</h3>
          {remedySteps.find(step => step.id === activeStep)?.content}

          {activeStep === 'endorse' && (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mt-4 text-sm">
              {endorsementTypes.map(type => (
                <button 
                  key={type} 
                  onClick={() => handleLearnMore(type)}
                  className="bg-secondary text-white p-2 rounded hover:bg-opacity-80 transition-colors"
                >
                  {type}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
      {isModalOpen && selectedEndorsement && (
        <EndorsementModal 
          isOpen={isModalOpen}
          onClose={closeModal}
          title={`${selectedEndorsement} Endorsement`}
          content={error || endorsementExplanation}
          isLoading={isLoading}
        />
      )}
    </>
  );
};

export default RemedyStepper;