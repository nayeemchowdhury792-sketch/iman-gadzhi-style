
import React, { useState } from 'react';
import { VideoGenerator } from './components/VideoGenerator';
import { ImageGenerator } from './components/ImageGenerator';
import { StyleAdvisor } from './components/StyleAdvisor';
import { Tabs, Tab } from './components/ui/Tabs';

type ActiveTab = 'video' | 'image' | 'style';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<ActiveTab>('video');

  return (
    <div className="min-h-screen bg-gray-900 text-white flex flex-col items-center p-4 sm:p-6 lg:p-8">
      <header className="w-full max-w-4xl text-center mb-8">
        <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-pink-600">
          Creative Maximizer
        </h1>
        <p className="mt-2 text-lg text-gray-400">
          Generate stunning visuals with AI to maximize your creative style.
        </p>
      </header>

      <main className="w-full max-w-4xl">
        <Tabs>
          <Tab isActive={activeTab === 'video'} onClick={() => setActiveTab('video')}>
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor">
              <path d="M2 6a2 2 0 012-2h6a2 2 0 012 2v8a2 2 0 01-2 2H4a2 2 0 01-2-2V6zM14.553 7.106A1 1 0 0014 8v4a1 1 0 001.553.832l3-2a1 1 0 000-1.664l-3-2z" />
            </svg>
            Video Generator
          </Tab>
          <Tab isActive={activeTab === 'image'} onClick={() => setActiveTab('image')}>
             <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z" clipRule="evenodd" />
            </svg>
            Image Generator
          </Tab>
          <Tab isActive={activeTab === 'style'} onClick={() => setActiveTab('style')}>
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor">
              <path d="M17.293 3.293a1 1 0 011.414 0l.001.001A1 1 0 0119 4.414V6a1 1 0 11-2 0V4.414l-6.293 6.293a1 1 0 01-1.414-1.414L15.586 3H14a1 1 0 110-2h1.586a1 1 0 01.707.293zM3 3a1 1 0 011-1h6a1 1 0 110 2H5v10h10v-5a1 1 0 112 0v5a2 2 0 01-2 2H5a2 2 0 01-2-2V4a1 1 0 011-1z" />
            </svg>
            Style Advisor
          </Tab>
        </Tabs>

        <div className="mt-6">
          {activeTab === 'video' && <VideoGenerator />}
          {activeTab === 'image' && <ImageGenerator />}
          {activeTab === 'style' && <StyleAdvisor />}
        </div>
      </main>
      <footer className="w-full max-w-4xl text-center mt-12 text-gray-500 text-sm">
        <p>Powered by Google Gemini. For creative and experimental use.</p>
      </footer>
    </div>
  );
};

export default App;
