
import React from 'react';

interface TabsProps {
  children: React.ReactNode;
}

export const Tabs: React.FC<TabsProps> = ({ children }) => {
  return (
    <div className="flex justify-center border-b border-gray-700">
      <nav className="-mb-px flex space-x-6" aria-label="Tabs">
        {children}
      </nav>
    </div>
  );
};

interface TabProps {
  children: React.ReactNode;
  isActive: boolean;
  onClick: () => void;
}

export const Tab: React.FC<TabProps> = ({ children, isActive, onClick }) => {
  return (
    <button
      onClick={onClick}
      className={`
        flex items-center whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm
        transition-colors duration-200
        ${
          isActive
            ? 'border-purple-500 text-purple-400'
            : 'border-transparent text-gray-400 hover:text-gray-200 hover:border-gray-500'
        }
      `}
    >
      {children}
    </button>
  );
};
