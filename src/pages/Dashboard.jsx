import {
  Plus,
  Search,
  Grid3x3,
  List,
  FileText,
  Calendar,
  MoreVertical,
  RefreshCw,
  Trash2,
  Edit,
  Menu,
  X,
} from "lucide-react";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Card, CardContent } from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { Link } from "react-router-dom";
import { useState, useEffect } from "react";
import documentProcessor from "../lib/documentProcessor";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "../components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "../components/ui/alert-dialog";
import { toast } from "sonner";

export default function Dashboard() {
  const [viewMode, setViewMode] = useState("grid");
  const [documents, setDocuments] = useState([]);
  const [filteredDocuments, setFilteredDocuments] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [documentToDelete, setDocumentToDelete] = useState(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [username, setUsername] = useState(() => {
    return localStorage.getItem("cognidoc_username") || "";
  });

  const loadDocuments = async (isRefresh = false) => {
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    try {
      // Load local documents from IndexedDB only
      const localDocs = await documentProcessor.getAllDocuments();
      const localDocsFormatted = localDocs.map((doc) => ({
        id: doc.id,
        filename: doc.filename,
        size: doc.metadata?.size || 0,
        type: doc.metadata?.type || "unknown",
        uploadDate: new Date(doc.processedAt),
        processed: true,
        source: "local",
        isLocalOnly: doc.isLocalOnly || false,
      }));

      // Sort by upload date
      localDocsFormatted.sort((a, b) => b.uploadDate - a.uploadDate);
      setDocuments(localDocsFormatted);
      setFilteredDocuments(localDocsFormatted);
      setLoading(false);
      setRefreshing(false);
    } catch (error) {
      console.error("Error loading documents:", error);
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleRefresh = () => {
    loadDocuments(true);
  };

  // Filter documents based on search query
  const filterDocuments = (query) => {
    if (!query.trim()) {
      setFilteredDocuments(documents);
      return;
    }

    const filtered = documents.filter(
      (doc) =>
        doc.filename.toLowerCase().includes(query.toLowerCase()) ||
        doc.type?.toLowerCase().includes(query.toLowerCase())
    );
    setFilteredDocuments(filtered);
  };

  // Handle search input change
  const handleSearchChange = (e) => {
    const query = e.target.value;
    setSearchQuery(query);
    filterDocuments(query);
  };

  const handleDeleteClick = (document) => {
    setDocumentToDelete(document);
    setIsDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!documentToDelete) return;

    try {
      // Delete from local IndexedDB only
      await documentProcessor.deleteDocument(documentToDelete.id);
      toast.success("Document deleted successfully");

      // Close dialog and refresh the document list
      setIsDeleteDialogOpen(false);
      setDocumentToDelete(null);
      loadDocuments(true);
    } catch (error) {
      console.error("Error deleting document:", error);
      toast.error("Failed to delete document");
    }
  };

  const handleDeleteCancel = () => {
    setIsDeleteDialogOpen(false);
    setDocumentToDelete(null);
  };

  useEffect(() => {
    loadDocuments();
  }, []);

  // Update filtered documents when documents or search query changes
  useEffect(() => {
    filterDocuments(searchQuery);
  }, [documents, searchQuery]);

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
          <nav className="hidden lg:flex items-center gap-6">
            <Button
              variant="ghost"
              className="text-slate-600 hover:text-slate-900"
            >
              Dashboard
            </Button>
            <Button
              variant="ghost"
              className="text-slate-600 hover:text-slate-900"
              asChild
            >
              <Link to="/upload">Upload</Link>
            </Button>
            <Button
              variant="ghost"
              className="text-slate-600 hover:text-slate-900"
              asChild
            >
              <Link to="/settings">Settings</Link>
            </Button>
            <Button
              variant="ghost"
              className="text-slate-600 hover:text-slate-900"
              asChild
            >
              <Link to="/about">About</Link>
            </Button>
            {username ? (
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-600 to-blue-800 flex items-center justify-center">
                  <span className="text-white text-sm font-medium">
                    {username.charAt(0).toUpperCase()}
                  </span>
                </div>
                <span className="text-slate-700 font-medium">{username}</span>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  placeholder="Enter your name"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  onBlur={() => {
                    if (username.trim()) {
                      localStorage.setItem(
                        "cognidoc_username",
                        username.trim()
                      );
                    }
                  }}
                  className="px-3 py-1 text-sm border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            )}
          </nav>

          {/* Mobile Menu Button */}
          <Button
            variant="ghost"
            size="icon"
            className="lg:hidden"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          >
            {isMobileMenuOpen ? (
              <X className="w-5 h-5" />
            ) : (
              <Menu className="w-5 h-5" />
            )}
          </Button>
        </div>

        {/* Mobile Navigation Menu */}
        {isMobileMenuOpen && (
          <div className="lg:hidden border-t border-slate-200/50 bg-white/90 backdrop-blur-sm">
            <div className="px-6 py-4 space-y-3">
              <Button
                variant="ghost"
                className="w-full justify-start text-slate-600 hover:text-slate-900"
              >
                Dashboard
              </Button>
              <Button
                variant="ghost"
                className="w-full justify-start text-slate-600 hover:text-slate-900"
                asChild
              >
                <Link to="/upload" onClick={() => setIsMobileMenuOpen(false)}>
                  Upload
                </Link>
              </Button>
              <Button
                variant="ghost"
                className="w-full justify-start text-slate-600 hover:text-slate-900"
                asChild
              >
                <Link to="/settings" onClick={() => setIsMobileMenuOpen(false)}>
                  Settings
                </Link>
              </Button>
              <Button
                variant="ghost"
                className="w-full justify-start text-slate-600 hover:text-slate-900"
                asChild
              >
                <Link to="/about" onClick={() => setIsMobileMenuOpen(false)}>
                  About
                </Link>
              </Button>
              <div className="pt-3 border-t border-slate-200">
                {username ? (
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-600 to-blue-800 flex items-center justify-center">
                      <span className="text-white text-sm font-medium">
                        {username.charAt(0).toUpperCase()}
                      </span>
                    </div>
                    <span className="text-slate-700 font-medium">
                      {username}
                    </span>
                  </div>
                ) : (
                  <input
                    type="text"
                    placeholder="Enter your name"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    onBlur={() => {
                      if (username.trim()) {
                        localStorage.setItem(
                          "cognidoc_username",
                          username.trim()
                        );
                      }
                    }}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                )}
              </div>
            </div>
          </div>
        )}
      </header>

      <div className="p-8">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-slate-900 mb-2">My Documents</h1>
            <p className="text-slate-600">
              All your documents are processed locally and privately
            </p>
          </div>

          {/* Search and Actions */}
          <div className="mb-6 flex items-center gap-4">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <Input
                placeholder="Search documents..."
                className="pl-10 bg-white/70 backdrop-blur-sm border-slate-200/50"
                value={searchQuery}
                onChange={handleSearchChange}
              />
            </div>
            <div className="flex items-center gap-2 ml-auto">
              <Button
                variant="ghost"
                size="icon"
                onClick={handleRefresh}
                disabled={refreshing}
                title="Refresh documents"
              >
                <RefreshCw
                  className={`w-4 h-4 ${refreshing ? "animate-spin" : ""}`}
                />
              </Button>
              <Button
                variant={viewMode === "grid" ? "secondary" : "ghost"}
                size="icon"
                onClick={() => setViewMode("grid")}
              >
                <Grid3x3 className="w-4 h-4" />
              </Button>
              <Button
                variant={viewMode === "list" ? "secondary" : "ghost"}
                size="icon"
                onClick={() => setViewMode("list")}
              >
                <List className="w-4 h-4" />
              </Button>
            </div>
          </div>

          {/* Documents Grid */}
          <div
            className={
              viewMode === "grid"
                ? "grid md:grid-cols-2 lg:grid-cols-3 gap-6"
                : "space-y-3"
            }
          >
            {filteredDocuments.map((doc) => (
              <Card
                key={doc.id}
                className="bg-white/70 backdrop-blur-sm border-slate-200/50 hover:shadow-lg transition-all cursor-pointer group"
              >
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3 flex-1 min-w-0">
                      <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-blue-100 to-blue-200 flex items-center justify-center flex-shrink-0">
                        <FileText className="w-6 h-6 text-blue-600" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3
                          className="text-slate-900 font-medium truncate"
                          title={doc.filename}
                        >
                          {doc.filename}
                        </h3>
                        <div className="flex items-center gap-2 text-sm text-slate-500">
                          <Calendar className="w-4 h-4" />
                          <span>
                            {doc.uploadDate?.toLocaleDateString() || "Unknown"}
                          </span>
                        </div>
                      </div>
                    </div>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="opacity-0 group-hover:opacity-100 flex-shrink-0"
                        >
                          <MoreVertical className="w-4 h-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem asChild>
                          <Link
                            to={`/document/${doc.id}`}
                            className="flex items-center"
                          >
                            <FileText className="w-4 h-4 mr-2" />
                            Open Document
                          </Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => handleDeleteClick(doc)}
                          className="text-red-600 focus:text-red-600"
                        >
                          <Trash2 className="w-4 h-4 mr-2" />
                          Delete Document
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>

                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2 flex-wrap min-w-0 flex-1">
                      <Badge
                        variant="secondary"
                        className="text-xs max-w-[120px] truncate"
                        title={doc.type?.split("/")[1]?.toUpperCase() || "FILE"}
                      >
                        {doc.type?.split("/")[1]?.toUpperCase() || "FILE"}
                      </Badge>
                      {doc.processed && (
                        <Badge variant="outline" className="text-xs">
                          AI Ready
                        </Badge>
                      )}
                      {doc.isLocalOnly && (
                        <Badge
                          variant="outline"
                          className="text-xs bg-green-100 text-green-700 border-green-200"
                        >
                          Local Only
                        </Badge>
                      )}
                      {doc.source === "firestore" && (
                        <Badge
                          variant="outline"
                          className="text-xs bg-blue-100 text-blue-700 border-blue-200"
                        >
                          Cloud
                        </Badge>
                      )}
                    </div>
                    <span className="text-sm text-slate-500 ml-2 flex-shrink-0">
                      {(doc.size / 1024 / 1024).toFixed(1)} MB
                    </span>
                  </div>

                  <Button
                    className="w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800"
                    asChild
                  >
                    <Link to={`/document/${doc.id}`}>Open Document</Link>
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Loading State */}
          {loading && (
            <div className="text-center py-20">
              <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
              <p className="text-slate-600">Loading documents...</p>
            </div>
          )}

          {/* Empty State (hidden when documents exist) */}
          {!loading && documents.length === 0 && (
            <div className="text-center py-20">
              <div className="w-20 h-20 rounded-2xl bg-slate-100 flex items-center justify-center mx-auto mb-4">
                <Plus className="w-10 h-10 text-slate-400" />
              </div>
              <h3 className="text-slate-900 mb-2">No documents yet</h3>
              <p className="text-slate-600 mb-6">
                Upload your first document to get started
              </p>
              <Button
                className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800"
                asChild
              >
                <Link to="/upload">
                  <Plus className="w-4 h-4 mr-2" />
                  Upload Document
                </Link>
              </Button>
            </div>
          )}
        </div>

        {/* Floating Upload Button */}
        <Button
          className="fixed bottom-8 right-8 w-16 h-16 rounded-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 shadow-lg hover:shadow-xl transition-all"
          asChild
        >
          <Link to="/upload">
            <Plus className="w-6 h-6" />
          </Link>
        </Button>

        {/* Delete Confirmation Dialog */}
        <AlertDialog
          open={isDeleteDialogOpen}
          onOpenChange={setIsDeleteDialogOpen}
        >
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete Document</AlertDialogTitle>
              <AlertDialogDescription>
                Are you sure you want to delete "{documentToDelete?.filename}"?
                This action cannot be undone.
                {documentToDelete?.isLocalOnly && (
                  <span className="block mt-2 text-sm text-blue-600">
                    This document is stored locally and will be permanently
                    removed from your device.
                  </span>
                )}
                {documentToDelete?.source === "firestore" && (
                  <span className="block mt-2 text-sm text-blue-600">
                    This document is stored in the cloud and will be permanently
                    removed from your account.
                  </span>
                )}
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel onClick={handleDeleteCancel}>
                Cancel
              </AlertDialogCancel>
              <AlertDialogAction
                onClick={handleDeleteConfirm}
                className="bg-red-600 hover:bg-red-700 focus:ring-red-600"
              >
                Delete Document
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </div>
  );
}
