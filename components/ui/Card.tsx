
import React from 'react';

interface CardProps {
  children: React.ReactNode;
  className?: string;
}

export const Card: React.FC<CardProps> = ({ children, className }) => {
  return (
    <div
      className={`
        bg-gray-800/50 backdrop-blur-sm border border-gray-700 
        shadow-lg rounded-xl p-6 sm:p-8
        ${className}
      `}
    >
      {children}
    </div>
  );
};
