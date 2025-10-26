import aiService from "./aiService";
import * as pdfjsLib from "pdfjs-dist";
import mammoth from "mammoth";

// Configure PDF.js worker - use local worker file
pdfjsLib.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.js';

class DocumentProcessor {
  constructor() {
    this.processedDocuments = new Map();
  }

  async processDocument(file, documentId) {
    try {
      console.log(`Processing document: ${file.name}`);
      
      // Ensure AI service is initialized
      if (!aiService.isInitialized) {
        console.log("AI service not initialized, initializing now...");
        await aiService.initialize();
      }
      
      // Extract text from file
      const text = await this.extractText(file);
      
      // Chunk the document
      const chunks = await aiService.chunkDocument(text);
      
      // Generate embeddings for each chunk
      const processedChunks = await Promise.all(
        chunks.map(async (chunk) => {
          const embeddings = await aiService.generateEmbeddings(chunk.text);
          return {
            ...chunk,
            embeddings,
          };
        })
      );

      // Store processed document
      const processedDoc = {
        id: documentId,
        filename: file.name,
        text,
        chunks: processedChunks,
        processedAt: new Date().toISOString(),
        metadata: {
          size: file.size,
          type: file.type,
          chunkCount: processedChunks.length,
        },
        isLocalOnly: documentId.startsWith('local_'), // Track if this is local-only processing
      };

      console.log("Storing processed document:", documentId, "with", processedChunks.length, "chunks");
      console.log("Document text preview:", text.substring(0, 200) + "...");
      
      this.processedDocuments.set(documentId, processedDoc);
      console.log("Document stored. Total documents:", this.processedDocuments.size);
      
      // Store in IndexedDB for persistence
      await this.storeInIndexedDB(processedDoc);

      return processedDoc;
    } catch (error) {
      console.error("Error processing document:", error);
      throw error;
    }
  }

  // Helper method to convert file to ArrayBuffer
  async fileToArrayBuffer(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => resolve(e.target.result);
      reader.onerror = (e) => reject(e);
      reader.readAsArrayBuffer(file);
    });
  }

  async extractText(file) {
    const fileType = file.type;
    const fileName = file.name.toLowerCase();

    try {
      if (fileType === "text/plain" || fileName.endsWith(".txt")) {
        return await this.extractTextFromTxt(file);
      } else if (fileType === "application/pdf" || fileName.endsWith(".pdf")) {
        return await this.extractTextFromPdf(file);
      } else if (
        fileType === "application/vnd.openxmlformats-officedocument.wordprocessingml.document" ||
        fileName.endsWith(".docx")
      ) {
        return await this.extractTextFromDocx(file);
      } else if (fileType === "text/csv" || fileName.endsWith(".csv")) {
        return await this.extractTextFromCsv(file);
      } else {
        throw new Error(`Unsupported file type: ${fileType}`);
      }
    } catch (error) {
      console.error("Error extracting text:", error);
      throw error;
    }
  }

  async extractTextFromTxt(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => resolve(e.target.result);
      reader.onerror = (e) => reject(e);
      reader.readAsText(file);
    });
  }

  async extractTextFromPdf(file) {
    return new Promise(async (resolve, reject) => {
      try {
        // Try to set up PDF.js worker with fallback
        if (!pdfjsLib.GlobalWorkerOptions.workerSrc) {
          pdfjsLib.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.js';
        }

        const arrayBuffer = await this.fileToArrayBuffer(file);
        const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
        
        let fullText = "";
        const numPages = pdf.numPages;
        
        // Extract text from all pages
        for (let pageNum = 1; pageNum <= numPages; pageNum++) {
          const page = await pdf.getPage(pageNum);
          const textContent = await page.getTextContent();
          
          // Combine all text items
          const pageText = textContent.items
            .map(item => item.str)
            .join(' ');
          
          fullText += pageText + '\n';
        }
        
        if (fullText.trim()) {
          resolve(fullText.trim());
        } else {
          // Fallback if no text is extracted
          resolve(`PDF Document: ${file.name}\n\nNo text content could be extracted from this PDF. The document may contain only images or be password-protected.`);
        }
      } catch (error) {
        console.error("Error extracting PDF text:", error);
        
        // If it's a worker error, try without worker
        if (error.message.includes("worker") || error.message.includes("Worker")) {
          try {
            console.log("Retrying PDF extraction without worker...");
            const arrayBuffer = await this.fileToArrayBuffer(file);
            const pdf = await pdfjsLib.getDocument({ 
              data: arrayBuffer,
              useWorkerFetch: false,
              isEvalSupported: false,
              useSystemFonts: true,
              disableWorker: true
            }).promise;
            
            let fullText = "";
            const numPages = pdf.numPages;
            
            for (let pageNum = 1; pageNum <= numPages; pageNum++) {
              const page = await pdf.getPage(pageNum);
              const textContent = await page.getTextContent();
              
              const pageText = textContent.items
                .map(item => item.str)
                .join(' ');
              
              fullText += pageText + '\n';
            }
            
            if (fullText.trim()) {
              resolve(fullText.trim());
            } else {
              resolve(`PDF Document: ${file.name}\n\nNo text content could be extracted from this PDF. The document may contain only images or be password-protected.`);
            }
          } catch (retryError) {
            console.error("Retry also failed:", retryError);
            // Final fallback: try with completely disabled worker
            try {
              console.log("Final fallback: trying with worker completely disabled...");
              const arrayBuffer = await this.fileToArrayBuffer(file);
              const pdf = await pdfjsLib.getDocument({ 
                data: arrayBuffer,
                disableWorker: true,
                disableAutoFetch: true,
                disableStream: true
              }).promise;
              
              let fullText = "";
              const numPages = pdf.numPages;
              
              for (let pageNum = 1; pageNum <= numPages; pageNum++) {
                const page = await pdf.getPage(pageNum);
                const textContent = await page.getTextContent();
                
                const pageText = textContent.items
                  .map(item => item.str)
                  .join(' ');
                
                fullText += pageText + '\n';
              }
              
              if (fullText.trim()) {
                resolve(fullText.trim());
              } else {
                resolve(`PDF Document: ${file.name}\n\nNo text content could be extracted from this PDF. The document may contain only images or be password-protected.`);
              }
            } catch (finalError) {
              console.error("Final fallback also failed:", finalError);
              resolve(`PDF Document: ${file.name}\n\nError extracting text from PDF: ${finalError.message}. The document may be corrupted or password-protected.`);
            }
          }
        } else {
          // Fallback text if extraction fails
          resolve(`PDF Document: ${file.name}\n\nError extracting text from PDF: ${error.message}. The document may be corrupted or password-protected.`);
        }
      }
    });
  }

  async extractTextFromDocx(file) {
    return new Promise(async (resolve, reject) => {
      try {
        const arrayBuffer = await this.fileToArrayBuffer(file);
        const result = await mammoth.extractRawText({ arrayBuffer });
        
        if (result.value && result.value.trim()) {
          resolve(result.value.trim());
        } else {
          // Fallback if no text is extracted
          resolve(`Word Document: ${file.name}\n\nNo text content could be extracted from this DOCX file. The document may be corrupted or contain only images.`);
        }
      } catch (error) {
        console.error("Error extracting DOCX text:", error);
        // Fallback text if extraction fails
        resolve(`Word Document: ${file.name}\n\nError extracting text from DOCX: ${error.message}. The document may be corrupted or in an unsupported format.`);
      }
    });
  }

  async extractTextFromCsv(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const csvText = e.target.result;
          // Convert CSV to a more readable format
          const lines = csvText.split('\n');
          const formattedText = lines
            .map((line, index) => {
              if (index === 0) {
                return `Headers: ${line}`;
              } else if (line.trim()) {
                return `Row ${index}: ${line}`;
              }
              return '';
            })
            .filter(line => line)
            .join('\n');
          
          resolve(formattedText || csvText);
        } catch (error) {
          console.error("Error processing CSV:", error);
          resolve(e.target.result);
        }
      };
      reader.onerror = (e) => reject(e);
      reader.readAsText(file);
    });
  }

  async queryDocument(documentId, query) {
    try {
      console.log("Querying document:", documentId, "with query:", query);
      console.log("Available documents:", Array.from(this.processedDocuments.keys()));
      
      // Ensure AI service is initialized
      if (!aiService.isInitialized) {
        console.log("AI service not initialized, initializing now...");
        await aiService.initialize();
      }

      const document = this.processedDocuments.get(documentId);
      if (!document) {
        console.error("Document not found in processedDocuments. Available documents:", Array.from(this.processedDocuments.keys()));
        throw new Error("Document not found");
      }

      console.log("Found document:", document.filename, "with", document.chunks?.length || 0, "chunks");

      // Find relevant chunks
      const similarChunks = await aiService.findSimilarChunks(
        query,
        document.chunks
      );

      console.log("Found", similarChunks.length, "similar chunks");

      // Get context from top chunks
      const context = similarChunks
        .slice(0, 3)
        .map((item) => item.chunk.text)
        .join("\n\n");

      console.log("Context for AI:", context.substring(0, 200) + "...");

      // Generate response
      const response = await aiService.generateResponse(query, context);

      console.log("AI Response:", response);

      return {
        response,
        relevantChunks: similarChunks,
        context,
      };
    } catch (error) {
      console.error("Error querying document:", error);
      throw error;
    }
  }

  async queryDocumentStream(documentId, query, onChunk) {
    try {
      console.log("Streaming query for document:", documentId, "with query:", query);
      console.log("Available documents:", Array.from(this.processedDocuments.keys()));
      
      // Ensure AI service is initialized
      if (!aiService.isInitialized) {
        console.log("AI service not initialized, initializing now...");
        await aiService.initialize();
      }

      const document = this.processedDocuments.get(documentId);
      if (!document) {
        console.error("Document not found in processedDocuments. Available documents:", Array.from(this.processedDocuments.keys()));
        throw new Error("Document not found");
      }

      console.log("Found document:", document.filename, "with", document.chunks?.length || 0, "chunks");

      // Find relevant chunks
      const similarChunks = await aiService.findSimilarChunks(
        query,
        document.chunks
      );

      console.log("Found", similarChunks.length, "similar chunks");

      // Get context from top chunks
      const context = similarChunks
        .slice(0, 3)
        .map((item) => item.chunk.text)
        .join("\n\n");

      console.log("Context for AI:", context.substring(0, 200) + "...");

      // Generate streaming response
      const response = await aiService.generateResponseStream(query, context, onChunk);

      return {
        response,
        relevantChunks: similarChunks,
        context,
      };
    } catch (error) {
      console.error("Error streaming query:", error);
      throw error;
    }
  }

  async summarizeDocument(documentId) {
    try {
      // Ensure AI service is initialized
      if (!aiService.isInitialized) {
        console.log("AI service not initialized, initializing now...");
        await aiService.initialize();
      }

      const document = this.processedDocuments.get(documentId);
      if (!document) {
        throw new Error("Document not found");
      }

      const summary = await aiService.summarizeDocument(document.text);
      return summary;
    } catch (error) {
      console.error("Error summarizing document:", error);
      throw error;
    }
  }

  async storeInIndexedDB(document) {
    return new Promise((resolve, reject) => {
      // Ensure we have a valid document ID
      if (!document.id) {
        document.id = `doc_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      }

      const request = indexedDB.open("CogniDocDB", 2);

      request.onerror = () => reject(request.error);
      
      request.onupgradeneeded = (event) => {
        console.log("🔄 Database upgrade needed, creating object store");
        const db = event.target.result;
        if (!db.objectStoreNames.contains("documents")) {
          db.createObjectStore("documents", { keyPath: "id" });
          console.log("✅ Created documents object store");
        }
      };
      
      request.onsuccess = () => {
        const db = request.result;
        console.log("📦 Database opened, checking object stores:", Array.from(db.objectStoreNames));
        
        // Check if the object store exists
        if (!db.objectStoreNames.contains("documents")) {
          console.log("❌ Documents object store not found, retrying with higher version");
          // Close the current connection and try with a higher version
          db.close();
          const retryRequest = indexedDB.open("CogniDocDB", 2);
          
          retryRequest.onupgradeneeded = (event) => {
            console.log("🔄 Retry: Database upgrade needed");
            const retryDb = event.target.result;
            if (!retryDb.objectStoreNames.contains("documents")) {
              retryDb.createObjectStore("documents", { keyPath: "id" });
              console.log("✅ Retry: Created documents object store");
            }
          };
          
          retryRequest.onsuccess = () => {
            const retryDb = retryRequest.result;
            if (retryDb.objectStoreNames.contains("documents")) {
              const transaction = retryDb.transaction(["documents"], "readwrite");
              const store = transaction.objectStore("documents");
              
              const putRequest = store.put(document);
              putRequest.onsuccess = () => {
                console.log(`💾 Stored document ${document.id} in IndexedDB (retry)`);
                resolve();
              };
              putRequest.onerror = () => reject(putRequest.error);
            } else {
              reject(new Error("Failed to create documents object store"));
            }
          };
          
          retryRequest.onerror = () => reject(retryRequest.error);
          return;
        }
        
        const transaction = db.transaction(["documents"], "readwrite");
        const store = transaction.objectStore("documents");
        
        const putRequest = store.put(document);
        putRequest.onsuccess = () => {
          console.log(`💾 Stored document ${document.id} in IndexedDB`);
          resolve();
        };
        putRequest.onerror = () => reject(putRequest.error);
      };
    });
  }

  async loadFromIndexedDB(documentId) {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open("CogniDocDB", 2);

      request.onerror = () => reject(request.error);
      
      request.onupgradeneeded = (event) => {
        const db = event.target.result;
        if (!db.objectStoreNames.contains("documents")) {
          db.createObjectStore("documents", { keyPath: "id" });
        }
      };
      
      request.onsuccess = () => {
        const db = request.result;
        
        // Check if the object store exists
        if (!db.objectStoreNames.contains("documents")) {
          console.log("📦 Documents object store not found");
          resolve(null);
          return;
        }
        
        const transaction = db.transaction(["documents"], "readonly");
        const store = transaction.objectStore("documents");
        
        const getRequest = store.get(documentId);
        getRequest.onsuccess = () => {
          if (getRequest.result) {
            this.processedDocuments.set(documentId, getRequest.result);
            console.log(`📄 Loaded document ${documentId} from IndexedDB`);
            resolve(getRequest.result);
          } else {
            console.log(`📄 Document ${documentId} not found in IndexedDB`);
            resolve(null);
          }
        };
        getRequest.onerror = () => reject(getRequest.error);
      };
    });
  }

  async getAllDocuments() {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open("CogniDocDB", 2);

      request.onerror = () => reject(request.error);
      
      request.onupgradeneeded = (event) => {
        const db = event.target.result;
        if (!db.objectStoreNames.contains("documents")) {
          db.createObjectStore("documents", { keyPath: "id" });
        }
      };
      
      request.onsuccess = () => {
        const db = request.result;
        
        // Check if the object store exists
        if (!db.objectStoreNames.contains("documents")) {
          console.log("📦 Documents object store not found, returning empty array");
          resolve([]);
          return;
        }
        
        const transaction = db.transaction(["documents"], "readonly");
        const store = transaction.objectStore("documents");
        
        const getAllRequest = store.getAll();
        getAllRequest.onsuccess = () => {
          const documents = getAllRequest.result;
          console.log(`📚 Loaded ${documents.length} documents from IndexedDB`);
          documents.forEach(doc => {
            this.processedDocuments.set(doc.id, doc);
          });
          resolve(documents);
        };
        getAllRequest.onerror = () => reject(getAllRequest.error);
      };
    });
  }

  async deleteDocument(documentId) {
    try {
      // Remove from memory
      this.processedDocuments.delete(documentId);

      // Remove from IndexedDB
      return new Promise((resolve, reject) => {
        const request = indexedDB.open("CogniDocDB", 2);

        request.onerror = () => reject(request.error);
        
        request.onupgradeneeded = (event) => {
          const db = event.target.result;
          if (!db.objectStoreNames.contains("documents")) {
            db.createObjectStore("documents", { keyPath: "id" });
          }
        };
        
        request.onsuccess = () => {
          const db = request.result;
          
          // Check if the object store exists
          if (!db.objectStoreNames.contains("documents")) {
            console.log("📦 Documents object store not found, nothing to delete");
            resolve();
            return;
          }
          
          const transaction = db.transaction(["documents"], "readwrite");
          const store = transaction.objectStore("documents");
          
          const deleteRequest = store.delete(documentId);
          deleteRequest.onsuccess = () => {
            console.log(`🗑️ Deleted document ${documentId} from IndexedDB`);
            resolve();
          };
          deleteRequest.onerror = () => reject(deleteRequest.error);
        };
      });
    } catch (error) {
      console.error("Error deleting document:", error);
      throw error;
    }
  }

  getDocument(documentId) {
    return this.processedDocuments.get(documentId);
  }

  getAllProcessedDocuments() {
    return Array.from(this.processedDocuments.values());
  }
}

// Create singleton instance
const documentProcessor = new DocumentProcessor();

export default documentProcessor;
