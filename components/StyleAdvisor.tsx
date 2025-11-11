
import React, { useState, useCallback } from 'react';
import { getStyleAdvice } from '../services/geminiService';
import { Card } from './ui/Card';
import { Button } from './ui/Button';
import { Spinner } from './ui/Spinner';

export const StyleAdvisor: React.FC = () => {
  const [prompt, setPrompt] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [advice, setAdvice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleGenerateAdvice = useCallback(async () => {
    if (!prompt) {
      setError('Please describe a style you want to learn about.');
      return;
    }
    setIsLoading(true);
    setError(null);
    setAdvice(null);

    try {
      const result = await getStyleAdvice(prompt);
      setAdvice(result);
    } catch (e: any) {
      console.error(e);
      setError(e.message || 'An unknown error occurred while getting advice.');
    } finally {
      setIsLoading(false);
    }
  }, [prompt]);

  return (
    <Card>
      <div className="flex flex-col gap-6">
        <div>
          <label htmlFor="style-prompt" className="block text-sm font-medium text-gray-300 mb-2">
            What video style do you want to master?
          </label>
          <textarea
            id="style-prompt"
            rows={3}
            className="w-full bg-gray-800 border border-gray-600 rounded-md shadow-sm focus:ring-purple-500 focus:border-purple-500 text-white p-2"
            placeholder="e.g., Iman Gadzhi's editing style, cinematic travel vlogs, fast-paced gaming montage..."
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
          />
           <p className="text-xs text-gray-500 mt-2">Describe a creator's style or a general aesthetic you want to achieve.</p>
        </div>
        <Button onClick={handleGenerateAdvice} disabled={isLoading || !prompt}>
          {isLoading ? 'Analyzing Style...' : 'Get Style Advice'}
        </Button>
        {error && <p className="text-red-400 text-sm mt-2">{error}</p>}
      </div>
      
      <div className="mt-8">
        {isLoading && (
          <div className="flex flex-col items-center justify-center text-center">
            <Spinner />
            <p className="mt-4 text-purple-300 animate-pulse">Consulting the creative masters...</p>
          </div>
        )}
        {advice && (
          <div>
            <h3 className="text-lg font-semibold text-purple-300 mb-4">Your Style Guide:</h3>
            <div className="bg-gray-900/50 p-4 rounded-lg border border-gray-700 max-h-[500px] overflow-y-auto">
              <pre className="whitespace-pre-wrap text-sm text-gray-300 font-sans">{advice}</pre>
            </div>
          </div>
        )}
      </div>
    </Card>
  );
};
