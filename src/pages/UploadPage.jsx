import { useState, useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { useNavigate } from "react-router-dom";
import { Button } from "../components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../components/ui/card";
import { Progress } from "../components/ui/progress";
import { Badge } from "../components/ui/badge";
import {
  Upload,
  FileText,
  CheckCircle,
  AlertCircle,
  X,
  ArrowLeft,
  Shield,
} from "lucide-react";
import { toast } from "sonner";
import { useAI } from "../hooks/useAI";
import documentProcessor from "../lib/documentProcessor";

export default function UploadPage() {
  const [uploadedFiles, setUploadedFiles] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const navigate = useNavigate();
  const { processDocument } = useAI();

  const MAX_FILE_SIZE = 20 * 1024 * 1024; // 20MB in bytes

  const onDrop = useCallback((acceptedFiles) => {
    // Check file size limits
    const oversizedFiles = acceptedFiles.filter(
      (file) => file.size > MAX_FILE_SIZE
    );
    if (oversizedFiles.length > 0) {
      toast.error(
        `Files larger than 20MB are not allowed: ${oversizedFiles
          .map((f) => f.name)
          .join(", ")}`
      );
      return;
    }

    const newFiles = acceptedFiles.map((file) => ({
      id: Math.random().toString(36).substr(2, 9),
      file,
      name: file.name,
      size: file.size,
      type: file.type,
      status: "pending",
      progress: 0,
    }));

    setUploadedFiles((prev) => [...prev, ...newFiles]);
    toast.success(`${acceptedFiles.length} file(s) added to upload queue`);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "application/pdf": [".pdf"],
      "application/msword": [".doc"],
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document":
        [".docx"],
      "text/plain": [".txt"],
      "text/csv": [".csv"],
    },
    multiple: true,
  });

  const removeFile = (fileId) => {
    setUploadedFiles((prev) => prev.filter((file) => file.id !== fileId));
  };

  const extractAndCompressText = async (file) => {
    try {
      // Use the document processor to extract text from all file types
      const text = await documentProcessor.extractText(file);

      // Compress text (simple compression by removing extra whitespace)
      const compressedText = text
        .replace(/\s+/g, " ") // Replace multiple spaces with single space
        .replace(/\n\s*\n/g, "\n") // Remove empty lines
        .trim();

      return compressedText;
    } catch (error) {
      console.error("Error extracting text:", error);
      // Fallback to simple text extraction for plain text files
      if (file.type === "text/plain" || file.name.endsWith(".txt")) {
        return new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = (e) => resolve(e.target.result);
          reader.onerror = reject;
          reader.readAsText(file);
        });
      } else {
        throw error;
      }
    }
  };

  const processFileWithAI = async (file, documentId) => {
    try {
      // Process document with AI (extract text, create embeddings, etc.)
      await processDocument(file, documentId);
      return true;
    } catch (error) {
      console.error("AI processing failed:", error);
      return false;
    }
  };

  const handleUpload = async () => {
    if (uploadedFiles.length === 0) return;

    setUploading(true);
    setUploadProgress(0);

    try {
      const totalFiles = uploadedFiles.length;
      let completedFiles = 0;

      for (const file of uploadedFiles) {
        setUploadedFiles((prev) =>
          prev.map((f) =>
            f.id === file.id ? { ...f, status: "uploading" } : f
          )
        );

        try {
          // Extract and compress text from file
          const extractedText = await extractAndCompressText(file.file);

          // Generate a local document ID for processing
          const documentId = `local_${Date.now()}_${Math.random()
            .toString(36)
            .substr(2, 9)}`;

          // Process with AI (always local processing)
          const aiProcessed = await processFileWithAI(file.file, documentId);

          setUploadedFiles((prev) =>
            prev.map((f) =>
              f.id === file.id
                ? {
                    ...f,
                    status: "completed",
                    progress: 100,
                    documentId,
                    aiProcessed,
                  }
                : f
            )
          );

          completedFiles++;
          setUploadProgress((completedFiles / totalFiles) * 100);
        } catch (fileError) {
          console.error("File upload failed:", fileError);
          setUploadedFiles((prev) =>
            prev.map((f) => (f.id === file.id ? { ...f, status: "error" } : f))
          );
        }
      }

      toast.success("All files uploaded and processed successfully!");
      setTimeout(() => {
        navigate("/dashboard");
      }, 1500);
    } catch (error) {
      toast.error("Upload failed. Please try again.");
      console.error("Upload error:", error);
    } finally {
      setUploading(false);
    }
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  const getFileIcon = (type) => {
    return <FileText className="w-5 h-5 text-blue-600" />;
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case "completed":
        return <CheckCircle className="w-4 h-4 text-green-600" />;
      case "error":
        return <AlertCircle className="w-4 h-4 text-red-600" />;
      case "uploading":
        return (
          <div className="w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-slate-50">
      {/* Navigation Header */}
      <header className="bg-white/70 backdrop-blur-md border-b border-slate-200/50">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 to-blue-800 flex items-center justify-center">
              <span className="text-white">C</span>
            </div>
            <span className="text-slate-900">CogniDoc</span>
          </div>
          <Button variant="ghost" onClick={() => navigate("/dashboard")}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Dashboard
          </Button>
        </div>
      </header>

      <div className="p-8">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="flex items-center gap-2 justify-center mb-4">
              <Shield className="w-6 h-6 text-blue-600" />
              <span className="text-lg text-blue-700">
                Privacy-First Upload
              </span>
            </div>
            <h1 className="text-3xl font-bold text-slate-900 mb-4">
              Upload Your Documents
            </h1>
            <p className="text-slate-600 text-lg max-w-2xl mx-auto">
              Your documents are processed locally in your browser. No data is
              sent to external servers.
            </p>
          </div>

          {/* Upload Area */}
          <Card className="mb-8 bg-white/70 backdrop-blur-sm border-slate-200/50">
            <CardContent className="p-8">
              <div
                {...getRootProps()}
                className={`border-2 border-dashed rounded-lg p-12 text-center cursor-pointer transition-all ${
                  isDragActive
                    ? "border-blue-500 bg-blue-50"
                    : "border-slate-300 hover:border-blue-400 hover:bg-blue-50/50"
                }`}
              >
                <input {...getInputProps()} />
                <div className="flex flex-col items-center gap-4">
                  <div className="w-16 h-16 rounded-full bg-gradient-to-br from-blue-100 to-blue-200 flex items-center justify-center">
                    <Upload className="w-8 h-8 text-blue-600" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-slate-900 mb-2">
                      {isDragActive
                        ? "Drop files here"
                        : "Drag & drop files here"}
                    </h3>
                    <p className="text-slate-600">
                      or click to browse your computer
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2 justify-center">
                    <Badge variant="outline">PDF</Badge>
                    <Badge variant="outline">DOCX</Badge>
                    <Badge variant="outline">TXT</Badge>
                    <Badge variant="outline">CSV</Badge>
                  </div>
                  <p className="text-xs text-slate-500 mt-2">
                    Maximum file size: 20MB per document
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Privacy Notice */}
          <Card className="mb-8 bg-blue-50 border-blue-200">
            <CardContent className="p-6">
              <div className="flex items-start gap-4">
                <Shield className="w-6 h-6 text-blue-600 mt-1" />
                <div className="flex-1">
                  <h3 className="text-slate-900 font-semibold mb-2">
                    Privacy-First Processing
                  </h3>
                  <p className="text-slate-600 text-sm">
                    All documents are processed locally in your browser. No data
                    is sent to external servers. Documents are stored locally in
                    your browser's IndexedDB for persistence across sessions.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* File List */}
          {uploadedFiles.length > 0 && (
            <Card className="mb-8 bg-white/70 backdrop-blur-sm border-slate-200/50">
              <CardHeader>
                <CardTitle>Files to Upload</CardTitle>
                <CardDescription>
                  {uploadedFiles.length} file(s) ready for upload
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {uploadedFiles.map((file) => (
                  <div
                    key={file.id}
                    className="flex items-center gap-4 p-4 border border-slate-200 rounded-lg"
                  >
                    <div className="flex-shrink-0">
                      {getFileIcon(file.type)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="text-sm font-medium text-slate-900 truncate">
                        {file.name}
                      </h4>
                      <p className="text-sm text-slate-500">
                        {formatFileSize(file.size)}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      {file.status === "uploading" && (
                        <div className="w-32">
                          <Progress value={file.progress} className="h-2" />
                        </div>
                      )}
                      {getStatusIcon(file.status)}
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => removeFile(file.id)}
                        disabled={file.status === "uploading"}
                      >
                        <X className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}

          {/* Upload Progress */}
          {uploading && (
            <Card className="mb-8 bg-white/70 backdrop-blur-sm border-slate-200/50">
              <CardContent className="p-6">
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
                  <div>
                    <h3 className="font-semibold text-slate-900">
                      Uploading files...
                    </h3>
                    <p className="text-sm text-slate-600">
                      Processing documents locally for privacy
                    </p>
                  </div>
                </div>
                <Progress value={uploadProgress} className="h-2" />
              </CardContent>
            </Card>
          )}

          {/* Actions */}
          <div className="flex items-center justify-between">
            <Button
              variant="outline"
              onClick={() => navigate("/dashboard")}
              disabled={uploading}
            >
              Cancel
            </Button>
            <Button
              onClick={handleUpload}
              disabled={uploadedFiles.length === 0 || uploading}
              className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800"
            >
              {uploading
                ? "Uploading..."
                : `Upload ${uploadedFiles.length} file(s)`}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
