import {
  AutoTokenizer,
  pipeline,
  env
} from "@huggingface/transformers";
import * as webllm from "@mlc-ai/web-llm";

// Configure environment
env.allowRemoteModels = true;
env.useBrowserCache = true;

class AIService {
  constructor() {
    this.embeddingsPipeline = null;
    this.chatEngine = null;
    this.isInitialized = false;
    this.embeddingsCache = new Map();
    this.loadingProgress = { embeddings: 0, llm: 0 };
  }

  async initialize(progressCallback = null) {
    if (this.isInitialized) return;

    try {
      
      // Initialize embeddings model using pipeline
      this.embeddingsPipeline = await pipeline(
        "feature-extraction",
        "Xenova/all-MiniLM-L6-v2",
        {
          quantized: true,
          progress_callback: (progress) => {
            if (progress.status === "downloading") {
              const percent = progress.total ? Math.round((progress.loaded / progress.total) * 100) : 0;
              this.loadingProgress.embeddings = percent;
              if (progressCallback) progressCallback({ embeddings: percent, llm: this.loadingProgress.llm });
            }
          },
        }
      );
      console.log("✅ Embeddings model loaded");

      // Initialize WebLLM chat engine
      console.log("📥 Loading WebLLM chat engine...");
      
      // Create engine with progress tracking
      this.chatEngine = await webllm.CreateMLCEngine(
        "Phi-3.5-mini-instruct-q4f16_1-MLC", // Excellent for document Q&A
        {
          initProgressCallback: (progress) => {
            const percent = Math.round(progress.progress * 100);
            this.loadingProgress.llm = percent;
            console.log(`📥 WebLLM: ${percent}% - ${progress.text}`);
            if (progressCallback) progressCallback({ embeddings: this.loadingProgress.embeddings, llm: percent });
          },
        }
      );
      
      console.log("✅ WebLLM chat engine loaded");

      this.isInitialized = true;
      console.log("🎉 AI models initialized successfully");
    } catch (error) {
      console.error("❌ Failed to initialize AI models:", error);
      console.error("Error details:", {
        message: error.message,
        stack: error.stack,
      });
      
      this.isInitialized = false;
      throw error;
    }
  }

  async generateEmbeddings(text) {
    if (!this.embeddingsPipeline) {
      throw new Error("Embeddings model not initialized");
    }

    // Check cache
    const cacheKey = text.substring(0, 100);
    if (this.embeddingsCache.has(cacheKey)) {
      return this.embeddingsCache.get(cacheKey);
    }

    try {
      const result = await this.embeddingsPipeline(text, {
        pooling: "mean",
        normalize: true,
      });
      
      const embeddings = Array.from(result.data);
      this.embeddingsCache.set(cacheKey, embeddings);
      return embeddings;
    } catch (error) {
      console.error("Error generating embeddings:", error);
      throw error;
    }
  }

  async generateResponse(prompt, context = "") {
    console.log("🤖 Generating response...");
    console.log("Prompt:", prompt);
    console.log("Context length:", context.length);
    
    if (!this.chatEngine) {
      return "AI model not loaded. Please refresh the page.";
    }

    try {
      // Reset the chat to clear previous context
      await this.chatEngine.resetChat();

      // Create a well-structured prompt for document Q&A
      let systemPrompt = "You are a helpful AI assistant that answers questions based on provided documents. Provide clear, accurate, and concise answers based solely on the given context. If the context doesn't contain enough information to answer the question, say so politely.";
      
      let userMessage;
      if (context && context.trim()) {
        // Truncate context more aggressively to avoid tokenization issues
        const truncatedContext = context.substring(0, 4000);
        userMessage = `Document content: ${truncatedContext}

Question: ${prompt}`;
      } else {
        userMessage = prompt;
      }

      console.log("Sending message to WebLLM...");

      // Generate response using chat completion
      const reply = await this.chatEngine.chat.completions.create({
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userMessage }
        ],
        temperature: 0.7,
        max_tokens: 512,
        top_p: 0.9,
      });

      const response = reply.choices[0].message.content.trim();
      
      console.log("✅ Generated response:", response);
      return response;
    } catch (error) {
      console.error("Error generating response:", error);
      return "I encountered an error while generating a response. Please try again.";
    }
  }

  async generateResponseStream(prompt, context = "", onChunk) {
    console.log("🤖 Generating streaming response...");
    
    if (!this.chatEngine) {
      onChunk("AI model not loaded. Please refresh the page.");
      return;
    }

    try {
      await this.chatEngine.resetChat();

      let systemPrompt = "You are a helpful AI assistant that answers questions based on provided documents. Provide clear, accurate, and concise answers based solely on the given context.";
      
      let userMessage;
      if (context && context.trim()) {
        // Truncate context more aggressively to avoid tokenization issues
        const truncatedContext = context.substring(0, 4000);
        userMessage = `Document content: ${truncatedContext}

Question: ${prompt}`;
      } else {
        userMessage = prompt;
      }

      // Stream response
      const asyncChunkGenerator = await this.chatEngine.chat.completions.create({
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userMessage }
        ],
        temperature: 0.7,
        max_tokens: 512,
        stream: true,
      });

      let fullResponse = "";
      for await (const chunk of asyncChunkGenerator) {
        const content = chunk.choices[0]?.delta?.content || "";
        if (content) {
          fullResponse += content;
          onChunk(content, false); // false means not done
        }
      }

      onChunk("", true); // Signal completion
      console.log("✅ Streaming complete");
      return fullResponse;
    } catch (error) {
      console.error("Error generating streaming response:", error);
      onChunk("I encountered an error while generating a response. Please try again.", true);
    }
  }

  async summarizeDocument(text) {
    if (!this.chatEngine) {
      return "AI model not loaded. Please refresh the page.";
    }

    try {
      await this.chatEngine.resetChat();
      
      const truncatedText = text.substring(0, 10000);
      const prompt = `Please provide a comprehensive summary of the following document. Include the key points, main achievements, and important details:

${truncatedText}`;
      
      const reply = await this.chatEngine.chat.completions.create({
        messages: [
          { role: "system", content: "You are a helpful assistant that creates clear, well-structured summaries." },
          { role: "user", content: prompt }
        ],
        temperature: 0.5,
        max_tokens: 400,
      });

      return reply.choices[0].message.content.trim();
    } catch (error) {
      console.error("Error summarizing document:", error);
      return "I encountered an error while summarizing the document. Please try again.";
    }
  }

  async findSimilarChunks(query, documentChunks, topK = 3) {
    try {
      console.log(`🔍 Finding similar chunks for: "${query}"`);
      console.log(`📚 Searching through ${documentChunks.length} chunks`);
      
      const queryEmbeddings = await this.generateEmbeddings(query);
      const similarities = [];

      for (const chunk of documentChunks) {
        if (!chunk.embeddings) {
          chunk.embeddings = await this.generateEmbeddings(chunk.text);
        }

        const similarity = this.cosineSimilarity(queryEmbeddings, chunk.embeddings);
        similarities.push({
          chunk,
          similarity,
        });
      }

      // Sort by similarity (highest first)
      similarities.sort((a, b) => b.similarity - a.similarity);
      
      // Log top similarities for debugging
      console.log("Top similarities:", similarities.slice(0, 3).map(s => ({
        similarity: s.similarity.toFixed(3),
        preview: s.chunk.text.substring(0, 50) + "..."
      })));
      
      // Return top K chunks
      const result = similarities.slice(0, topK);
      
      console.log(`✅ Returning ${result.length} chunks`);
      return result;
    } catch (error) {
      console.error("Error finding similar chunks:", error);
      throw error;
    }
  }

  cosineSimilarity(a, b) {
    if (a.length !== b.length) return 0;

    let dotProduct = 0;
    let normA = 0;
    let normB = 0;

    for (let i = 0; i < a.length; i++) {
      dotProduct += a[i] * b[i];
      normA += a[i] * a[i];
      normB += b[i] * b[i];
    }

    const denominator = Math.sqrt(normA) * Math.sqrt(normB);
    return denominator === 0 ? 0 : dotProduct / denominator;
  }

  async chunkDocument(text, chunkSize = 300, overlap = 75) {
    // Improved chunking: split by sentences when possible
    const sentences = text.match(/[^.!?]+[.!?]+/g) || [text];
    const chunks = [];
    let currentChunk = [];
    let currentWordCount = 0;

    for (const sentence of sentences) {
      const words = sentence.trim().split(/\s+/);
      
      if (currentWordCount + words.length > chunkSize && currentChunk.length > 0) {
        // Create chunk from accumulated sentences
        chunks.push({
          text: currentChunk.join(" ").trim(),
          index: chunks.length,
          sentences: currentChunk.length,
        });
        
        // Keep last sentence for overlap
        const overlapWords = currentChunk.join(" ").split(/\s+/).slice(-overlap);
        currentChunk = [overlapWords.join(" ")];
        currentWordCount = overlapWords.length;
      }
      
      currentChunk.push(sentence);
      currentWordCount += words.length;
    }

    // Add final chunk
    if (currentChunk.length > 0) {
      chunks.push({
        text: currentChunk.join(" ").trim(),
        index: chunks.length,
        sentences: currentChunk.length,
      });
    }

    console.log(`📄 Document chunked into ${chunks.length} pieces`);
    return chunks;
  }

  clearCache() {
    this.embeddingsCache.clear();
    console.log("🗑️ Embeddings cache cleared");
  }

  async resetChat() {
    if (this.chatEngine) {
      await this.chatEngine.resetChat();
      console.log("💬 Chat history cleared");
    }
  }

  getModelInfo() {
    return {
      embeddings: {
        name: "all-MiniLM-L6-v2",
        status: this.embeddingsPipeline ? "loaded" : "not loaded",
      },
      textGeneration: {
        name: "Phi-3.5-mini-instruct (WebLLM)",
        status: this.chatEngine ? "loaded" : "not loaded",
      },
      isInitialized: this.isInitialized,
    };
  }

  async unload() {
    if (this.chatEngine) {
      await this.chatEngine.unload();
      this.chatEngine = null;
    }
    this.embeddingsPipeline = null;
    this.isInitialized = false;
    console.log("🗑️ Models unloaded");
  }
}

// Create singleton instance
const aiService = new AIService();

export default aiService;