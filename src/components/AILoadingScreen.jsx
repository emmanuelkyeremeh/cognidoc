import { useEffect, useState } from "react";
import { Card, CardContent } from "./ui/card";
import { Progress } from "./ui/progress";
import { Cpu, Download, CheckCircle, AlertCircle } from "lucide-react";

export default function AILoadingScreen({ onComplete, onError }) {
  const [progress, setProgress] = useState(0);
  const [currentStep, setCurrentStep] = useState(0);
  const [error, setError] = useState(null);

  const steps = [
    {
      name: "Initializing AI Engine",
      description: "Setting up local AI processing environment",
      icon: Cpu,
    },
    {
      name: "Downloading Embeddings Model",
      description: "all-MiniLM-L6-v2 (22.7 MB) - Fast semantic search",
      icon: Download,
    },
    {
      name: "Downloading Language Model",
      description: "Phi-3.5-mini-instruct (3.8 GB) - Advanced document Q&A",
      icon: Download,
    },
    {
      name: "Finalizing Setup",
      description: "Preparing for document processing",
      icon: CheckCircle,
    },
  ];

  useEffect(() => {
    const simulateProgress = () => {
      let currentProgress = 0;
      let stepIndex = 0;

      const interval = setInterval(() => {
        // Slower progress for more realistic feel
        currentProgress += Math.random() * 8 + 2;

        if (currentProgress >= 100) {
          currentProgress = 100;
          clearInterval(interval);
          setTimeout(() => {
            onComplete?.();
          }, 1000);
        }

        // Update step based on progress
        const newStepIndex = Math.floor((currentProgress / 100) * steps.length);
        if (newStepIndex !== stepIndex && newStepIndex < steps.length) {
          stepIndex = newStepIndex;
          setCurrentStep(stepIndex);
        }

        setProgress(currentProgress);
      }, 300);

      return () => clearInterval(interval);
    };

    const cleanup = simulateProgress();
    return cleanup;
  }, [onComplete]);

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-slate-50 flex items-center justify-center p-6">
        <Card className="w-full max-w-md bg-white/70 backdrop-blur-sm border-slate-200/50">
          <CardContent className="p-8 text-center">
            <div className="w-16 h-16 rounded-full bg-red-100 flex items-center justify-center mx-auto mb-4">
              <AlertCircle className="w-8 h-8 text-red-600" />
            </div>
            <h2 className="text-xl font-semibold text-slate-900 mb-2">
              AI Initialization Failed
            </h2>
            <p className="text-slate-600 mb-6">
              There was an error setting up the AI models. Please try again.
            </p>
            <button
              onClick={() => window.location.reload()}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Retry
            </button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-slate-50 flex items-center justify-center p-6">
      <Card className="w-full max-w-md bg-white/70 backdrop-blur-sm border-slate-200/50">
        <CardContent className="p-8">
          <div className="text-center mb-8">
            <div className="w-16 h-16 rounded-full bg-gradient-to-br from-blue-100 to-blue-200 flex items-center justify-center mx-auto mb-4">
              <Cpu className="w-8 h-8 text-blue-600" />
            </div>
            <h1 className="text-2xl font-bold text-slate-900 mb-2">
              Initializing AI Models
            </h1>
            <p className="text-slate-600">
              Setting up local AI processing for complete privacy
            </p>
          </div>

          <div className="space-y-4">
            {steps.map((step, index) => {
              const StepIcon = step.icon;
              const isActive = index === currentStep;
              const isCompleted = index < currentStep;
              const isPending = index > currentStep;

              return (
                <div
                  key={index}
                  className={`flex items-center gap-4 p-4 rounded-lg transition-all ${
                    isActive
                      ? "bg-blue-50 border border-blue-200"
                      : isCompleted
                      ? "bg-green-50 border border-green-200"
                      : "bg-slate-50 border border-slate-200"
                  }`}
                >
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center ${
                      isCompleted
                        ? "bg-green-100"
                        : isActive
                        ? "bg-blue-100"
                        : "bg-slate-100"
                    }`}
                  >
                    {isCompleted ? (
                      <CheckCircle className="w-5 h-5 text-green-600" />
                    ) : isActive ? (
                      <div className="w-5 h-5 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
                    ) : (
                      <StepIcon className="w-5 h-5 text-slate-400" />
                    )}
                  </div>
                  <div className="flex-1">
                    <h3
                      className={`font-medium ${
                        isActive
                          ? "text-blue-900"
                          : isCompleted
                          ? "text-green-900"
                          : "text-slate-600"
                      }`}
                    >
                      {step.name}
                    </h3>
                    <p
                      className={`text-sm ${
                        isActive
                          ? "text-blue-600"
                          : isCompleted
                          ? "text-green-600"
                          : "text-slate-500"
                      }`}
                    >
                      {step.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-8">
            <div className="flex items-center justify-between text-sm text-slate-600 mb-2">
              <span>Progress</span>
              <span>{Math.round(progress)}%</span>
            </div>
            <Progress value={progress} className="h-2" />
          </div>

          <div className="mt-6 text-center">
            <p className="text-xs text-slate-500">
              Models are downloaded and cached locally for offline use. This
              only happens once.
            </p>
            <p className="text-xs text-slate-400 mt-1">
              If models fail to load, the app will use fallback implementations.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
