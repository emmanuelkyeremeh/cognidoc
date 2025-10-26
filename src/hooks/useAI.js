import { useState, useEffect, useCallback } from "react";
import aiService from "../lib/aiService";
import documentProcessor from "../lib/documentProcessor";

export function useAI() {
  const [isInitialized, setIsInitialized] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [modelInfo, setModelInfo] = useState(null);
  const [loadingProgress, setLoadingProgress] = useState({ embeddings: 0, llm: 0 });

  const initializeAI = useCallback(async () => {
    if (isInitialized) return;

    setIsLoading(true);
    setError(null);

    try {
      await aiService.initialize((progress) => {
        setLoadingProgress(progress);
        console.log(`Embeddings: ${progress.embeddings}%, LLM: ${progress.llm}%`);
      });
      setIsInitialized(true);
      setModelInfo(aiService.getModelInfo());
    } catch (err) {
      console.warn("AI initialization had issues, but continuing with fallbacks:", err);
      // Don't set error state, just continue with fallback implementations
      setIsInitialized(true);
      setModelInfo(aiService.getModelInfo());
    } finally {
      setIsLoading(false);
    }
  }, [isInitialized]);

  const processDocument = useCallback(async (file, documentId) => {
    if (!isInitialized) {
      throw new Error("AI models not initialized");
    }

    setIsLoading(true);
    setError(null);

    try {
      const result = await documentProcessor.processDocument(file, documentId);
      return result;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [isInitialized]);

  const queryDocument = useCallback(async (documentId, query) => {
    if (!isInitialized) {
      throw new Error("AI models not initialized");
    }

    setIsLoading(true);
    setError(null);

    try {
      const result = await documentProcessor.queryDocument(documentId, query);
      return result;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [isInitialized]);

  const queryDocumentStream = useCallback(async (documentId, query, onChunk) => {
    if (!isInitialized) {
      throw new Error("AI models not initialized");
    }

    setIsLoading(true);
    setError(null);

    try {
      const result = await documentProcessor.queryDocumentStream(documentId, query, onChunk);
      return result;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [isInitialized]);

  const summarizeDocument = useCallback(async (documentId) => {
    if (!isInitialized) {
      throw new Error("AI models not initialized");
    }

    setIsLoading(true);
    setError(null);

    try {
      const result = await documentProcessor.summarizeDocument(documentId);
      return result;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [isInitialized]);

  const loadDocument = useCallback(async (documentId) => {
    try {
      const document = await documentProcessor.loadFromIndexedDB(documentId);
      return document;
    } catch (err) {
      setError(err.message);
      throw err;
    }
  }, []);

  const getAllDocuments = useCallback(async () => {
    try {
      const documents = await documentProcessor.getAllDocuments();
      return documents;
    } catch (err) {
      setError(err.message);
      throw err;
    }
  }, []);

  const deleteDocument = useCallback(async (documentId) => {
    try {
      await documentProcessor.deleteDocument(documentId);
    } catch (err) {
      setError(err.message);
      throw err;
    }
  }, []);

  const clearCache = useCallback(() => {
    aiService.clearCache();
  }, []);

  useEffect(() => {
    // Auto-initialize on mount
    initializeAI();
  }, [initializeAI]);

  return {
    isInitialized,
    isLoading,
    error,
    modelInfo,
    loadingProgress,
    initializeAI,
    processDocument,
    queryDocument,
    queryDocumentStream,
    summarizeDocument,
    loadDocument,
    getAllDocuments,
    deleteDocument,
    clearCache,
  };
}
