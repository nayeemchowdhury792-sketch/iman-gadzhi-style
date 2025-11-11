
import { useState, useEffect, useCallback } from 'react';

// FIX: Removed duplicate `declare global` block for `window.aistudio` to resolve redeclaration errors.
// The declaration in `services/geminiService.ts` is sufficient and will be used across the project.
export const useApiKey = () => {
  const [isKeySelected, setIsKeySelected] = useState(false);

  const checkApiKey = useCallback(async () => {
    if (window.aistudio) {
      const hasKey = await window.aistudio.hasSelectedApiKey();
      setIsKeySelected(hasKey);
    } else {
        // Fallback for environments where aistudio might not be present
        console.warn("aistudio SDK not found, assuming API key is set via environment variables.");
        setIsKeySelected(true);
    }
  }, []);

  useEffect(() => {
    checkApiKey();
  }, [checkApiKey]);

  const selectApiKey = useCallback(async () => {
    if (window.aistudio) {
      await window.aistudio.openSelectKey();
      // Optimistically set to true to avoid race condition.
      // The user will be prompted to re-select if the subsequent API call fails.
      setIsKeySelected(true);
    }
  }, []);

  const resetApiKey = useCallback(() => {
    setIsKeySelected(false);
  }, []);

  return { isKeySelected, selectApiKey, resetApiKey };
};
