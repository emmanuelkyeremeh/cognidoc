import { useState, useRef, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Button } from "../components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../components/ui/card";
import { Textarea } from "../components/ui/textarea";
import { Badge } from "../components/ui/badge";
import { Separator } from "../components/ui/separator";
import {
  ArrowLeft,
  Send,
  FileText,
  MoreVertical,
  Bot,
  User,
  Loader2,
  File,
  FileImage,
  FileSpreadsheet,
} from "lucide-react";
import { toast } from "sonner";
import { useAI } from "../hooks/useAI";
import documentProcessor from "../lib/documentProcessor";

export default function DocChatPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { queryDocument, queryDocumentStream, isInitialized, loadingProgress } =
    useAI();
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([
    {
      id: 1,
      type: "ai",
      content:
        "Hello! I'm loading your document. I can help you understand its content, answer questions, or provide a summary. What would you like to know?",
      timestamp: new Date(),
    },
  ]);
  const [isTyping, setIsTyping] = useState(false);
  const [document, setDocument] = useState(null);
  const [loading, setLoading] = useState(true);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Load document on mount
  useEffect(() => {
    const loadDocument = async () => {
      try {
        setLoading(true);

        // Load from local IndexedDB only
        const docData = await documentProcessor.loadFromIndexedDB(id);

        if (docData) {
          setDocument(docData);

          // Update the initial AI message with document info
          setMessages((prev) => [
            {
              ...prev[0],
              content: `Hello! I've analyzed your document "${docData.filename}". I can help you understand its content, answer questions, or provide a summary. What would you like to know?`,
            },
          ]);
        } else {
          toast.error("Document not found");
          navigate("/dashboard");
        }
      } catch (error) {
        console.error("Error loading document:", error);
        toast.error("Failed to load document");
        navigate("/dashboard");
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      loadDocument();
    }
  }, [id, navigate]);

  const handleSendMessage = async () => {
    if (!message.trim() || !document || !isInitialized) return;

    const userMessage = {
      id: Date.now(),
      type: "user",
      content: message,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setMessage("");
    setIsTyping(true);

    // Create a placeholder for the streaming response
    const aiResponseId = Date.now() + 1;
    const aiResponse = {
      id: aiResponseId,
      type: "ai",
      content: "",
      timestamp: new Date(),
    };
    setMessages((prev) => [...prev, aiResponse]);

    try {
      // Use streaming AI service to query the document
      await queryDocumentStream(document.id, message, (chunk, isDone) => {
        if (!isDone && chunk) {
          // Update the AI response with the new chunk
          setMessages((prev) =>
            prev.map((msg) =>
              msg.id === aiResponseId
                ? { ...msg, content: msg.content + chunk }
                : msg
            )
          );
        } else if (isDone) {
          setIsTyping(false);
        }
      });
    } catch (error) {
      console.error("Error querying document:", error);
      const errorResponse = {
        id: aiResponseId,
        type: "ai",
        content:
          "I'm sorry, I encountered an error while processing your question. Please try again.",
        timestamp: new Date(),
      };
      setMessages((prev) =>
        prev.map((msg) => (msg.id === aiResponseId ? errorResponse : msg))
      );
      setIsTyping(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  // Format file size for display
  const formatFileSize = (bytes) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  // Get document icon based on file type
  const getDocumentIcon = (filename) => {
    const extension = filename.split(".").pop()?.toLowerCase();
    switch (extension) {
      case "pdf":
        return <FileText className="w-8 h-8 text-red-600" />;
      case "doc":
      case "docx":
        return <FileText className="w-8 h-8 text-blue-600" />;
      case "txt":
        return <FileText className="w-8 h-8 text-slate-600" />;
      case "csv":
        return <FileSpreadsheet className="w-8 h-8 text-green-600" />;
      case "jpg":
      case "jpeg":
      case "png":
      case "gif":
        return <FileImage className="w-8 h-8 text-purple-600" />;
      default:
        return <File className="w-8 h-8 text-slate-600" />;
    }
  };

  // Debug logging
  console.log("DocChatPage render:", { document, loading, isInitialized });

  // Show loading state if document is not loaded yet
  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-slate-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-slate-600">Loading document...</p>
        </div>
      </div>
    );
  }

  // Show AI model loading progress
  if (!isInitialized) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-slate-50 flex items-center justify-center">
        <div className="text-center max-w-md">
          <div className="w-16 h-16 rounded-full bg-blue-100 flex items-center justify-center mx-auto mb-6">
            <Bot className="w-8 h-8 text-blue-600" />
          </div>
          <h2 className="text-xl font-semibold text-slate-900 mb-4">
            Loading AI Models
          </h2>
          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-sm text-slate-600 mb-2">
                <span>Embeddings Model</span>
                <span>{loadingProgress.embeddings}%</span>
              </div>
              <div className="w-full bg-slate-200 rounded-full h-2">
                <div
                  className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${loadingProgress.embeddings}%` }}
                ></div>
              </div>
            </div>
            <div>
              <div className="flex justify-between text-sm text-slate-600 mb-2">
                <span>Language Model</span>
                <span>{loadingProgress.llm}%</span>
              </div>
              <div className="w-full bg-slate-200 rounded-full h-2">
                <div
                  className="bg-green-600 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${loadingProgress.llm}%` }}
                ></div>
              </div>
            </div>
          </div>
          <p className="text-slate-500 text-sm mt-4">
            This may take a few minutes on first load...
          </p>
        </div>
      </div>
    );
  }

  // Show error state if document is not found
  if (!document) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-slate-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 rounded-full bg-red-100 flex items-center justify-center mx-auto mb-4">
            <FileText className="w-8 h-8 text-red-600" />
          </div>
          <h2 className="text-xl font-semibold text-slate-900 mb-2">
            Document Not Found
          </h2>
          <p className="text-slate-600 mb-6">
            The document you're looking for could not be found.
          </p>
          <Button
            onClick={() => navigate("/dashboard")}
            className="bg-blue-600 hover:bg-blue-700"
          >
            Back to Dashboard
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-slate-50">
      {/* Navigation Header */}
      <header className="bg-white/70 backdrop-blur-md border-b border-slate-200/50">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="ghost" onClick={() => navigate("/dashboard")}>
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Dashboard
            </Button>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-600 to-blue-800 flex items-center justify-center">
                <span className="text-white text-sm">C</span>
              </div>
              <span className="text-slate-900">CogniDoc</span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon">
              <MoreVertical className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </header>

      <div className="flex h-[calc(100vh-80px)]">
        {/* Document Preview - Left Panel */}
        <div className="w-1/2 border-r border-slate-200 bg-white/50 backdrop-blur-sm">
          <div className="p-6 border-b border-slate-200">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-100 to-blue-200 flex items-center justify-center">
                <FileText className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <h2
                  className="font-semibold text-slate-900 truncate max-w-[300px]"
                  title={document?.filename}
                >
                  {document?.filename || "Loading..."}
                </h2>
                <div className="flex items-center gap-2 text-sm text-slate-500">
                  <Badge variant="secondary">
                    {document?.metadata?.type?.split("/")[1]?.toUpperCase() ||
                      "FILE"}
                  </Badge>
                  <span>•</span>
                  <span>{formatFileSize(document?.metadata?.size || 0)}</span>
                  {document?.isLocalOnly && (
                    <>
                      <span>•</span>
                      <Badge
                        variant="outline"
                        className="text-xs bg-green-100 text-green-700 border-green-200"
                      >
                        Local Only
                      </Badge>
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* Document Info */}
            <div className="p-6 h-full overflow-y-auto">
              <div className="text-center">
                <div className="flex flex-col items-center space-y-4">
                  <div className="w-20 h-20 rounded-xl bg-gradient-to-br from-blue-50 to-blue-100 flex items-center justify-center border-2 border-blue-200">
                    {document ? (
                      getDocumentIcon(document.filename)
                    ) : (
                      <FileText className="w-10 h-10 text-blue-600" />
                    )}
                  </div>
                  <div className="space-y-2">
                    <h3
                      className="text-lg font-semibold text-slate-900 truncate max-w-[400px]"
                      title={document ? document.filename : "Loading..."}
                    >
                      {document ? document.filename : "Loading..."}
                    </h3>
                    {document && (
                      <div className="flex items-center justify-center gap-2 text-sm text-slate-600 flex-wrap">
                        <Badge
                          variant="outline"
                          className="text-xs max-w-[150px] truncate"
                          title={document.metadata?.type || "Unknown"}
                        >
                          {document.metadata?.type
                            ?.split("/")[1]
                            ?.toUpperCase() || "UNKNOWN"}
                        </Badge>
                        <span className="flex-shrink-0">
                          {formatFileSize(document.metadata?.size || 0)}
                        </span>
                        <span className="flex-shrink-0">
                          {document.chunks?.length || 0} chunks
                        </span>
                      </div>
                    )}
                  </div>
                  <div className="text-sm text-slate-500 max-w-md">
                    <p>
                      This document has been processed locally and is ready for
                      analysis. Ask me anything about its content!
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Chat Interface - Right Panel */}
        <div className="w-1/2 flex flex-col">
          {/* Chat Header */}
          <div className="p-6 border-b border-slate-200 bg-white/50 backdrop-blur-sm">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center">
                <Bot className="w-4 h-4 text-white" />
              </div>
              <div>
                <h3 className="font-semibold text-slate-900">AI Assistant</h3>
                <p className="text-sm text-slate-500">
                  Powered by local models
                </p>
              </div>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex gap-3 ${
                  msg.type === "user" ? "justify-end" : "justify-start"
                }`}
              >
                {msg.type === "ai" && (
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center flex-shrink-0">
                    <Bot className="w-4 h-4 text-white" />
                  </div>
                )}
                <div
                  className={`max-w-[80%] rounded-lg p-4 ${
                    msg.type === "user"
                      ? "bg-gradient-to-r from-blue-600 to-blue-700 text-white"
                      : "bg-white border border-slate-200"
                  }`}
                >
                  <div className="whitespace-pre-wrap">{msg.content}</div>
                  <div
                    className={`text-xs mt-2 ${
                      msg.type === "user" ? "text-blue-100" : "text-slate-500"
                    }`}
                  >
                    {msg.timestamp.toLocaleTimeString()}
                  </div>
                </div>
                {msg.type === "user" && (
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-slate-500 to-slate-700 flex items-center justify-center flex-shrink-0">
                    <User className="w-4 h-4 text-white" />
                  </div>
                )}
              </div>
            ))}

            {isTyping && (
              <div className="flex gap-3 justify-start">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center flex-shrink-0">
                  <Bot className="w-4 h-4 text-white" />
                </div>
                <div className="bg-white border border-slate-200 rounded-lg p-4">
                  <div className="flex items-center gap-2">
                    <Loader2 className="w-4 h-4 animate-spin text-blue-600" />
                    <span className="text-slate-600">AI is thinking...</span>
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Message Input */}
          <div className="p-6 border-t border-slate-200 bg-white/50 backdrop-blur-sm">
            <div className="flex gap-3">
              <Textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder={
                  loading
                    ? "Loading document..."
                    : "Ask a question about the document..."
                }
                className="flex-1 min-h-[60px] max-h-[120px] resize-none"
                disabled={isTyping || loading || !document || !isInitialized}
                rows={2}
              />
              <Button
                onClick={handleSendMessage}
                disabled={
                  !message.trim() ||
                  isTyping ||
                  loading ||
                  !document ||
                  !isInitialized
                }
                className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 self-end"
              >
                <Send className="w-4 h-4" />
              </Button>
            </div>
            <p className="text-xs text-slate-500 mt-2">
              All processing happens locally in your browser for complete
              privacy.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
