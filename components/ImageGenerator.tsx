
import React, { useState, useCallback } from 'react';
import { generateImage } from '../services/geminiService';
import { Card } from './ui/Card';
import { Button } from './ui/Button';
import { Spinner } from './ui/Spinner';

export const ImageGenerator: React.FC = () => {
  const [prompt, setPrompt] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [generatedImageUrl, setGeneratedImageUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = useCallback(async () => {
    if (!prompt) {
      setError('Please enter a prompt to generate an image.');
      return;
    }
    setIsLoading(true);
    setError(null);
    setGeneratedImageUrl(null);

    try {
      const imageUrl = await generateImage(prompt);
      setGeneratedImageUrl(imageUrl);
    } catch (e: any) {
      console.error(e);
      setError(e.message || 'An unknown error occurred while generating the image.');
    } finally {
      setIsLoading(false);
    }
  }, [prompt]);

  return (
    <Card>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
        {/* Left Side: Controls */}
        <div className="flex flex-col gap-6">
          <div>
            <label htmlFor="prompt" className="block text-sm font-medium text-gray-300 mb-2">
              Describe the Image You Want to Create
            </label>
            <textarea
              id="prompt"
              rows={6}
              className="w-full bg-gray-800 border border-gray-600 rounded-md shadow-sm focus:ring-purple-500 focus:border-purple-500 text-white p-2"
              placeholder="e.g., A photorealistic image of a majestic lion wearing a crown, detailed, cinematic lighting"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
            />
          </div>
          <Button onClick={handleGenerate} disabled={isLoading || !prompt}>
            {isLoading ? 'Generating...' : 'Generate Image'}
          </Button>
          {error && <p className="text-red-400 text-sm mt-2">{error}</p>}
        </div>

        {/* Right Side: Output */}
        <div className="flex items-center justify-center bg-gray-800 border border-gray-700 rounded-lg min-h-[300px] md:min-h-full p-4 aspect-square">
          {isLoading ? (
            <div className="text-center">
              <Spinner />
              <p className="mt-4 text-purple-300 animate-pulse">Creating your masterpiece...</p>
            </div>
          ) : generatedImageUrl ? (
            <img src={generatedImageUrl} alt="Generated art" className="max-w-full max-h-full object-contain rounded-md" />
          ) : (
             <div className="text-center text-gray-500">
              <svg xmlns="http://www.w3.org/2000/svg" className="mx-auto h-16 w-16" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              <p className="mt-4">Your generated image will appear here.</p>
            </div>
          )}
        </div>
      </div>
    </Card>
  );
};
