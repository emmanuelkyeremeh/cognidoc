import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTheme } from "../contexts/ThemeContext";
import { Button } from "../components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../components/ui/card";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Separator } from "../components/ui/separator";
import { Badge } from "../components/ui/badge";
import {
  ArrowLeft,
  User,
  Shield,
  Cpu,
  Moon,
  Sun,
  Trash2,
  Download,
  Settings as SettingsIcon,
  Bell,
  Database,
} from "lucide-react";
import { toast } from "sonner";

export default function SettingsPage() {
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();
  const [isClearing, setIsClearing] = useState(false);

  // Get username from localStorage
  const username = localStorage.getItem("cognidoc_username") || "";

  const handleExportData = () => {
    toast.success(
      "Data export started. Your documents will be downloaded locally."
    );
  };

  const handleClearCache = async () => {
    setIsClearing(true);
    try {
      // Clear IndexedDB
      if ("indexedDB" in window) {
        const deleteReq = indexedDB.deleteDatabase("CogniDocDB");
        deleteReq.onsuccess = () => {
          toast.success("Local cache cleared successfully");
          setIsClearing(false);
        };
        deleteReq.onerror = () => {
          toast.error("Failed to clear cache");
          setIsClearing(false);
        };
      } else {
        toast.success("Local cache cleared successfully");
        setIsClearing(false);
      }
    } catch (error) {
      toast.error("Failed to clear cache");
      setIsClearing(false);
    }
  };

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
        </div>
      </header>

      <div className="p-8">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-slate-900 mb-2">Settings</h1>
            <p className="text-slate-600">
              Manage your account and preferences
            </p>
          </div>

          <div className="grid lg:grid-cols-3 gap-8">
            {/* Account Settings */}
            <div className="lg:col-span-2 space-y-6">
              <Card className="bg-white/70 backdrop-blur-sm border-slate-200/50">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <User className="w-5 h-5" />
                    User Profile
                  </CardTitle>
                  <CardDescription>
                    Manage your local profile settings
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center gap-4 p-4 border border-slate-200 rounded-lg">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center">
                      <span className="text-white font-semibold">
                        {username ? username.charAt(0).toUpperCase() : "U"}
                      </span>
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold text-slate-900">
                        {username || "Anonymous User"}
                      </h3>
                      <p className="text-sm text-slate-500">
                        Local profile - no account required
                      </p>
                    </div>
                    <Badge
                      variant="secondary"
                      className="bg-green-100 text-green-800"
                    >
                      Local Only
                    </Badge>
                  </div>

                  <Separator />

                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="displayName">Display Name</Label>
                      <Input
                        id="displayName"
                        placeholder="Enter your display name"
                        value={username}
                        onChange={(e) => {
                          const newName = e.target.value;
                          if (newName.trim()) {
                            localStorage.setItem(
                              "cognidoc_username",
                              newName.trim()
                            );
                          }
                        }}
                      />
                      <p className="text-xs text-slate-500 mt-1">
                        This name is stored locally in your browser
                      </p>
                    </div>
                  </div>

                  <Button
                    className="w-full"
                    onClick={() =>
                      toast.success("Profile updated successfully")
                    }
                  >
                    Save Changes
                  </Button>
                </CardContent>
              </Card>

              {/* Privacy & Security */}
              <Card className="bg-white/70 backdrop-blur-sm border-slate-200/50">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Shield className="w-5 h-5" />
                    Privacy & Security
                  </CardTitle>
                  <CardDescription>
                    Control your data and privacy settings
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between p-4 border border-slate-200 rounded-lg">
                    <div>
                      <h3 className="font-semibold text-slate-900">
                        Local Processing
                      </h3>
                      <p className="text-sm text-slate-500">
                        All AI processing happens in your browser
                      </p>
                    </div>
                    <Badge
                      variant="secondary"
                      className="bg-green-100 text-green-800"
                    >
                      Enabled
                    </Badge>
                  </div>

                  <div className="flex items-center justify-between p-4 border border-slate-200 rounded-lg">
                    <div>
                      <h3 className="font-semibold text-slate-900">
                        Data Collection
                      </h3>
                      <p className="text-sm text-slate-500">
                        No personal data is collected or stored
                      </p>
                    </div>
                    <Badge
                      variant="secondary"
                      className="bg-green-100 text-green-800"
                    >
                      Disabled
                    </Badge>
                  </div>

                  <div className="flex items-center justify-between p-4 border border-slate-200 rounded-lg">
                    <div>
                      <h3 className="font-semibold text-slate-900">
                        Analytics
                      </h3>
                      <p className="text-sm text-slate-500">
                        Anonymous usage statistics
                      </p>
                    </div>
                    <Button variant="outline" size="sm">
                      Configure
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* AI Models */}
              <Card className="bg-white/70 backdrop-blur-sm border-slate-200/50">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Cpu className="w-5 h-5" />
                    AI Models
                  </CardTitle>
                  <CardDescription>
                    Configure local AI models and processing
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-4 border border-slate-200 rounded-lg">
                      <h3 className="font-semibold text-slate-900 mb-2">
                        Embeddings Model
                      </h3>
                      <p className="text-sm text-slate-500 mb-3">
                        all-MiniLM-L6-v2
                      </p>
                      <Badge variant="outline">Active</Badge>
                    </div>
                    <div className="p-4 border border-slate-200 rounded-lg">
                      <h3 className="font-semibold text-slate-900 mb-2">
                        Language Model
                      </h3>
                      <p className="text-sm text-slate-500 mb-3">
                        Phi-3.5-mini-instruct
                      </p>
                      <Badge variant="outline">Active</Badge>
                    </div>
                  </div>

                  <Button variant="outline" className="w-full">
                    Download Additional Models
                  </Button>
                </CardContent>
              </Card>
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              {/* Theme Settings */}
              <Card className="bg-white/70 backdrop-blur-sm border-slate-200/50">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    {theme === "dark" ? (
                      <Moon className="w-5 h-5" />
                    ) : (
                      <Sun className="w-5 h-5" />
                    )}
                    Appearance
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <Button
                    onClick={toggleTheme}
                    variant="outline"
                    className="w-full"
                  >
                    {theme === "dark" ? (
                      <>
                        <Sun className="w-4 h-4 mr-2" />
                        Switch to Light
                      </>
                    ) : (
                      <>
                        <Moon className="w-4 h-4 mr-2" />
                        Switch to Dark
                      </>
                    )}
                  </Button>
                </CardContent>
              </Card>

              {/* Data Management */}
              <Card className="bg-white/70 backdrop-blur-sm border-slate-200/50">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Database className="w-5 h-5" />
                    Data Management
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <Button
                    onClick={handleExportData}
                    variant="outline"
                    className="w-full justify-start"
                  >
                    <Download className="w-4 h-4 mr-2" />
                    Export Data
                  </Button>

                  <Button
                    onClick={handleClearCache}
                    variant="outline"
                    className="w-full justify-start"
                    disabled={isClearing}
                  >
                    <Trash2 className="w-4 h-4 mr-2" />
                    {isClearing ? "Clearing..." : "Clear All Data"}
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
