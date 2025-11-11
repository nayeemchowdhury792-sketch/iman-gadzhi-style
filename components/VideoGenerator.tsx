
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { generateVideoFromImage } from '../services/geminiService';
import { useApiKey } from '../hooks/useApiKey';
import { Card } from './ui/Card';
import { Button } from './ui/Button';
import { Spinner } from './ui/Spinner';

const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      const result = reader.result as string;
      resolve(result.split(',')[1]);
    };
    reader.onerror = (error) => reject(error);
  });
};

const loadingMessages = [
  "Warming up the digital canvas...",
  "Gathering stardust and pixels...",
  "Choreographing the visual dance...",
  "Directing the AI film crew...",
  "Rendering the final cut...",
  "This can take a few minutes, hang tight!",
];

export const VideoGenerator: React.FC = () => {
  const { isKeySelected, selectApiKey, resetApiKey } = useApiKey();
  const [prompt, setPrompt] = useState<string>('');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [aspectRatio, setAspectRatio] = useState<'16:9' | '9:16'>('16:9');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [loadingMessage, setLoadingMessage] = useState<string>(loadingMessages[0]);
  const [generatedVideoUrl, setGeneratedVideoUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // FIX: Replaced `NodeJS.Timeout` with an inferred `number` type for browser compatibility
  // and corrected the useEffect logic to prevent calling clearInterval on an uninitialized variable.
  useEffect(() => {
    if (isLoading) {
      const interval = setInterval(() => {
        setLoadingMessage((prev) => {
          const currentIndex = loadingMessages.indexOf(prev);
          return loadingMessages[(currentIndex + 1) % loadingMessages.length];
        });
      }, 3000);
      return () => clearInterval(interval);
    }
  }, [isLoading]);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      const previewUrl = URL.createObjectURL(file);
      setImagePreview(previewUrl);
      setGeneratedVideoUrl(null);
      setError(null);
    }
  };

  const handleGenerate = useCallback(async () => {
    if (!prompt || !imageFile) {
      setError('Please provide an image and a text prompt.');
      return;
    }
    setIsLoading(true);
    setError(null);
    setGeneratedVideoUrl(null);
    setLoadingMessage(loadingMessages[0]);

    try {
      const imageBase64 = await fileToBase64(imageFile);
      const videoUrl = await generateVideoFromImage(prompt, imageBase64, imageFile.type, aspectRatio);
      setGeneratedVideoUrl(videoUrl);
    } catch (e: any) {
      console.error(e);
      const errorMessage = e.message || 'An unknown error occurred.';
      if (errorMessage.includes('Requested entity was not found')) {
        setError('API Key error. Please re-select your API key and try again.');
        resetApiKey();
      } else {
        setError(errorMessage);
      }
    } finally {
      setIsLoading(false);
    }
  }, [prompt, imageFile, aspectRatio, resetApiKey]);

  const isFormIncomplete = useMemo(() => !prompt || !imageFile, [prompt, imageFile]);

  if (!isKeySelected) {
    return (
      <Card>
        <div className="text-center">
          <h3 className="text-xl font-semibold mb-4">API Key Required</h3>
          <p className="text-gray-400 mb-6">
            Video generation with Veo requires you to select an API key. This will be used for billing purposes.
            Please visit <a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" rel="noopener noreferrer" className="text-purple-400 hover:underline">Google's billing documentation</a> for more information.
          </p>
          <Button onClick={selectApiKey}>Select API Key</Button>
        </div>
      </Card>
    );
  }

  return (
    <Card>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
        {/* Left Side: Controls */}
        <div className="flex flex-col gap-6">
          <div>
            <label htmlFor="image-upload" className="block text-sm font-medium text-gray-300 mb-2">1. Upload Starting Image</label>
            <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-600 border-dashed rounded-md hover:border-purple-500 transition-colors">
              <div className="space-y-1 text-center">
                <svg className="mx-auto h-12 w-12 text-gray-500" stroke="currentColor" fill="none" viewBox="0 0 48 48" aria-hidden="true">
                  <path d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                <div className="flex text-sm text-gray-400">
                  <label htmlFor="file-upload" className="relative cursor-pointer bg-gray-800 rounded-md font-medium text-purple-400 hover:text-purple-300 focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-offset-gray-900 focus-within:ring-purple-500">
                    <span>Upload a file</span>
                    <input id="file-upload" name="file-upload" type="file" className="sr-only" accept="image/*" onChange={handleImageUpload} />
                  </label>
                  <p className="pl-1">or drag and drop</p>
                </div>
                <p className="text-xs text-gray-500">PNG, JPG, GIF up to 10MB</p>
              </div>
            </div>
             {imageFile && <p className="text-xs text-gray-400 mt-2">Selected: {imageFile.name}</p>}
          </div>

          <div>
            <label htmlFor="prompt" className="block text-sm font-medium text-gray-300 mb-2">2. Describe the Video</label>
            <textarea
              id="prompt"
              rows={4}
              className="w-full bg-gray-800 border border-gray-600 rounded-md shadow-sm focus:ring-purple-500 focus:border-purple-500 text-white p-2"
              placeholder="e.g., A neon hologram of the subject driving at top speed"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
            />
          </div>

          <div>
            <h3 className="text-sm font-medium text-gray-300 mb-2">3. Select Aspect Ratio</h3>
            <div className="flex space-x-4">
              {['16:9', '9:16'].map((ratio) => (
                <label key={ratio} className={`flex items-center space-x-2 px-4 py-2 rounded-md cursor-pointer transition-colors ${aspectRatio === ratio ? 'bg-purple-600' : 'bg-gray-700 hover:bg-gray-600'}`}>
                  <input type="radio" name="aspect-ratio" value={ratio} checked={aspectRatio === ratio} onChange={() => setAspectRatio(ratio as '16:9' | '9:16')} className="hidden" />
                  <span>{ratio === '16:9' ? 'Landscape' : 'Portrait'} ({ratio})</span>
                </label>
              ))}
            </div>
          </div>
          
          <Button onClick={handleGenerate} disabled={isLoading || isFormIncomplete} className="mt-4">
            {isLoading ? 'Generating...' : 'Generate Video'}
          </Button>
          {error && <p className="text-red-400 text-sm mt-2">{error}</p>}
        </div>

        {/* Right Side: Output */}
        <div className="flex items-center justify-center bg-gray-800 border border-gray-700 rounded-lg min-h-[300px] md:min-h-full p-4">
          {isLoading ? (
            <div className="text-center">
              <Spinner />
              <p className="mt-4 text-purple-300 animate-pulse">{loadingMessage}</p>
            </div>
          ) : generatedVideoUrl ? (
            <video src={generatedVideoUrl} controls autoPlay loop className="max-w-full max-h-[500px] rounded-md" />
          ) : imagePreview ? (
            <img src={imagePreview} alt="Preview" className="max-w-full max-h-[500px] rounded-md" />
          ) : (
            <div className="text-center text-gray-500">
              <p>Your generated video will appear here.</p>
            </div>
          )}
        </div>
      </div>
    </Card>
  );
};
