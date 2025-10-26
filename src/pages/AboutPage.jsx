import {
  Shield,
  Cpu,
  Lock,
  Users,
  Globe,
  ArrowLeft,
  Github,
  Mail,
  ExternalLink,
} from "lucide-react";
import { Button } from "../components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { Link, useNavigate } from "react-router-dom";

export default function AboutPage() {
  const navigate = useNavigate();

  const features = [
    {
      icon: Shield,
      title: "100% Private",
      description:
        "Your documents never leave your device. All processing happens locally in your browser.",
    },
    {
      icon: Cpu,
      title: "Local AI Processing",
      description:
        "Powered by open-source models that run entirely in your browser using WebAssembly.",
    },
    {
      icon: Lock,
      title: "No Data Collection",
      description:
        "We don't collect, store, or analyze your personal data. Your privacy is guaranteed.",
    },
    {
      icon: Globe,
      title: "Open Source",
      description:
        "Built with transparency in mind. All code is open source and auditable.",
    },
  ];

  const models = [
    {
      name: "all-MiniLM-L6-v2",
      purpose: "Text Embeddings",
      size: "22.7 MB",
      description:
        "Generates vector embeddings for semantic search and document understanding.",
    },
    {
      name: "Phi-3.5-mini-instruct",
      purpose: "Language Generation",
      size: "3.8 GB",
      description:
        "Advanced language model optimized for document Q&A and instruction following.",
    },
    {
      name: "Phi-2",
      purpose: "Advanced Reasoning",
      size: "5.4 GB",
      description:
        "Microsoft's compact language model for complex reasoning tasks.",
    },
  ];

  const team = [
    {
      name: "AI Research Team",
      role: "Model Development",
      description:
        "Developing and optimizing open-source AI models for browser deployment.",
    },
    {
      name: "Privacy Engineers",
      role: "Security & Privacy",
      description:
        "Ensuring your data stays private with local-first architecture.",
    },
    {
      name: "Open Source Community",
      role: "Contributors",
      description:
        "Global community of developers improving CogniDoc's capabilities.",
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-slate-50">
      {/* Navigation Header */}
      <header className="bg-white/70 backdrop-blur-md border-b border-slate-200/50">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="ghost" onClick={() => navigate("/")}>
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Home
            </Button>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-600 to-blue-800 flex items-center justify-center">
                <span className="text-white text-sm">C</span>
              </div>
              <span className="text-slate-900">CogniDoc</span>
            </div>
          </div>
          <nav className="flex items-center gap-6">
            <Button
              variant="ghost"
              className="text-slate-600 hover:text-slate-900"
            >
              Features
            </Button>
            <Button
              variant="ghost"
              className="text-slate-600 hover:text-slate-900"
            >
              Privacy
            </Button>
            <Button
              variant="ghost"
              className="text-slate-600 hover:text-slate-900"
            >
              Open Source
            </Button>
          </nav>
        </div>
      </header>

      <div className="p-8">
        <div className="max-w-6xl mx-auto">
          {/* Hero Section */}
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-100/50 border border-blue-200/50 mb-6">
              <Shield className="w-4 h-4 text-blue-600" />
              <span className="text-blue-700 text-sm">Privacy-First AI</span>
            </div>
            <h1 className="text-4xl font-bold text-slate-900 mb-6">
              About CogniDoc
            </h1>
            <p className="text-xl text-slate-600 max-w-3xl mx-auto">
              CogniDoc is a privacy-first AI document assistant that runs
              entirely in your browser. No cloud uploads, no data collection, no
              external servers.
            </p>
          </div>

          {/* Core Features */}
          <section className="mb-16">
            <h2 className="text-3xl font-bold text-slate-900 mb-8 text-center">
              Core Principles
            </h2>
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
              {features.map((feature, index) => (
                <Card
                  key={index}
                  className="p-6 bg-white/70 backdrop-blur-sm border-slate-200/50 text-center"
                >
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-100 to-blue-200 flex items-center justify-center mx-auto mb-4">
                    <feature.icon className="w-6 h-6 text-blue-600" />
                  </div>
                  <h3 className="text-lg font-semibold text-slate-900 mb-2">
                    {feature.title}
                  </h3>
                  <p className="text-slate-600 text-sm">
                    {feature.description}
                  </p>
                </Card>
              ))}
            </div>
          </section>

          {/* AI Models */}
          <section className="mb-16">
            <h2 className="text-3xl font-bold text-slate-900 mb-8 text-center">
              AI Models We Use
            </h2>
            <div className="space-y-6">
              {models.map((model, index) => (
                <Card
                  key={index}
                  className="p-6 bg-white/70 backdrop-blur-sm border-slate-200/50"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-lg font-semibold text-slate-900">
                          {model.name}
                        </h3>
                        <Badge variant="secondary">{model.purpose}</Badge>
                        <Badge variant="outline">{model.size}</Badge>
                      </div>
                      <p className="text-slate-600">{model.description}</p>
                    </div>
                    <Button variant="outline" size="sm">
                      <ExternalLink className="w-4 h-4 mr-2" />
                      Learn More
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          </section>

          {/* Technology Stack */}
          <section className="mb-16">
            <h2 className="text-3xl font-bold text-slate-900 mb-8 text-center">
              Technology Stack
            </h2>
            <div className="grid md:grid-cols-2 gap-8">
              <Card className="p-6 bg-white/70 backdrop-blur-sm border-slate-200/50">
                <CardHeader>
                  <CardTitle>Frontend</CardTitle>
                  <CardDescription>Modern web technologies</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span>React + Vite</span>
                    <Badge variant="outline">UI Framework</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Tailwind CSS</span>
                    <Badge variant="outline">Styling</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>ShadCN/UI</span>
                    <Badge variant="outline">Components</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Firebase</span>
                    <Badge variant="outline">Authentication</Badge>
                  </div>
                </CardContent>
              </Card>

              <Card className="p-6 bg-white/70 backdrop-blur-sm border-slate-200/50">
                <CardHeader>
                  <CardTitle>AI & Processing</CardTitle>
                  <CardDescription>Local AI technologies</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span>Transformers.js</span>
                    <Badge variant="outline">ML Framework</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>WebLLM</span>
                    <Badge variant="outline">Language Models</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>IndexedDB</span>
                    <Badge variant="outline">Local Storage</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>WebAssembly</span>
                    <Badge variant="outline">Performance</Badge>
                  </div>
                </CardContent>
              </Card>
            </div>
          </section>

          {/* Team */}
          <section className="mb-16">
            <h2 className="text-3xl font-bold text-slate-900 mb-8 text-center">
              Our Team
            </h2>
            <div className="grid md:grid-cols-3 gap-6">
              {team.map((member, index) => (
                <Card
                  key={index}
                  className="p-6 bg-white/70 backdrop-blur-sm border-slate-200/50 text-center"
                >
                  <div className="w-16 h-16 rounded-full bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center mx-auto mb-4">
                    <Users className="w-8 h-8 text-white" />
                  </div>
                  <h3 className="text-lg font-semibold text-slate-900 mb-1">
                    {member.name}
                  </h3>
                  <p className="text-blue-600 font-medium mb-2">
                    {member.role}
                  </p>
                  <p className="text-slate-600 text-sm">{member.description}</p>
                </Card>
              ))}
            </div>
          </section>

          {/* Open Source */}
          <section className="mb-16">
            <Card className="p-8 bg-gradient-to-br from-blue-600 to-blue-800 border-0 text-center text-white">
              <h2 className="text-3xl font-bold mb-4">Open Source</h2>
              <p className="text-blue-100 text-lg mb-8 max-w-2xl mx-auto">
                CogniDoc is built with transparency and community in mind. All
                our code is open source and available on GitHub.
              </p>
              <div className="flex items-center justify-center gap-4">
                <Button
                  className="bg-white text-blue-700 hover:bg-blue-50"
                  asChild
                >
                  <a
                    href="https://github.com/cognidoc"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Github className="w-4 h-4 mr-2" />
                    View on GitHub
                  </a>
                </Button>
                <Button
                  variant="outline"
                  className="border-white text-white hover:bg-white/10"
                >
                  <ExternalLink className="w-4 h-4 mr-2" />
                  Documentation
                </Button>
              </div>
            </Card>
          </section>

          {/* Contact */}
          <section className="text-center">
            <h2 className="text-3xl font-bold text-slate-900 mb-4">
              Get in Touch
            </h2>
            <p className="text-slate-600 mb-8 max-w-2xl mx-auto">
              Have questions, suggestions, or want to contribute? We'd love to
              hear from you.
            </p>
            <div className="flex items-center justify-center gap-6">
              <Button variant="outline" asChild>
                <a href="mailto:hello@cognidoc.ai">
                  <Mail className="w-4 h-4 mr-2" />
                  hello@cognidoc.ai
                </a>
              </Button>
              <Button variant="outline" asChild>
                <a
                  href="https://github.com/cognidoc"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Github className="w-4 h-4 mr-2" />
                  GitHub
                </a>
              </Button>
            </div>
          </section>
        </div>
      </div>

      {/* Footer */}
      <footer className="py-12 px-6 bg-slate-900 text-white">
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-4 gap-8 mb-8">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-600 to-blue-800 flex items-center justify-center">
                  <span className="text-white text-sm">C</span>
                </div>
                <span>CogniDoc</span>
              </div>
              <p className="text-slate-400 text-sm">
                Your private AI document assistant.
              </p>
            </div>
            <div>
              <h4 className="mb-4">Product</h4>
              <ul className="space-y-2 text-slate-400 text-sm">
                <li>
                  <button className="hover:text-white transition-colors">
                    Features
                  </button>
                </li>
                <li>
                  <button className="hover:text-white transition-colors">
                    Privacy
                  </button>
                </li>
                <li>
                  <button className="hover:text-white transition-colors">
                    Open Source
                  </button>
                </li>
              </ul>
            </div>
            <div>
              <h4 className="mb-4">Resources</h4>
              <ul className="space-y-2 text-slate-400 text-sm">
                <li>
                  <button className="hover:text-white transition-colors">
                    Documentation
                  </button>
                </li>
                <li>
                  <button className="hover:text-white transition-colors">
                    GitHub
                  </button>
                </li>
                <li>
                  <button className="hover:text-white transition-colors">
                    Community
                  </button>
                </li>
              </ul>
            </div>
            <div>
              <h4 className="mb-4">Contact</h4>
              <ul className="space-y-2 text-slate-400 text-sm">
                <li className="flex items-center gap-2">
                  <Mail className="w-4 h-4" />
                  <span>hello@cognidoc.ai</span>
                </li>
              </ul>
            </div>
          </div>
          <div className="pt-8 border-t border-slate-800 text-center text-slate-400 text-sm">
            © 2025 CogniDoc. All rights reserved. Built with privacy in mind.
          </div>
        </div>
      </footer>
    </div>
  );
}
