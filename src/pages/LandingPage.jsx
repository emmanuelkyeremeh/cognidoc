import {
  Shield,
  Cpu,
  Sparkles,
  Network,
  ChevronRight,
  Mail,
} from "lucide-react";
import { Button } from "../components/ui/button";
import { Card } from "../components/ui/card";
import { Avatar } from "../components/ui/avatar";
import { Link } from "react-router-dom";

export default function LandingPage() {
  const features = [
    {
      icon: Shield,
      title: "100% Private & Secure",
      description:
        "Your documents never leave your device. All AI processing happens locally in your browser for complete privacy.",
    },
    {
      icon: Cpu,
      title: "On-Device AI Intelligence",
      description:
        "Powered by advanced browser-based models. No cloud uploads, no external servers, no data collection.",
    },
    {
      icon: Sparkles,
      title: "Smart Insights Extraction",
      description:
        "Ask questions, get summaries, extract key points. CogniDoc understands context and delivers precise answers.",
    },
    {
      icon: Network,
      title: "Federated Learning",
      description:
        "Improve your personal model without sharing data. Your AI assistant learns from your documents privately.",
    },
  ];

  const testimonials = [
    {
      name: "Sarah Chen",
      role: "Legal Researcher",
      content:
        "CogniDoc has transformed how I analyze contracts. Fast, private, and incredibly accurate.",
      avatar: "SC",
    },
    {
      name: "Marcus Rodriguez",
      role: "Medical Professional",
      content:
        "Patient privacy is critical. CogniDoc lets me work with sensitive documents without any cloud risk.",
      avatar: "MR",
    },
    {
      name: "Emma Thompson",
      role: "Product Manager",
      content:
        "The best document AI tool I've used. Love that everything stays on my device.",
      avatar: "ET",
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-slate-50">
      {/* Navigation Header */}
      <header className="fixed top-0 w-full bg-white/70 backdrop-blur-md border-b border-slate-200/50 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 to-blue-800 flex items-center justify-center">
              <span className="text-white">C</span>
            </div>
            <span className="text-slate-900">CogniDoc</span>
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
              About
            </Button>
            <Button
              variant="ghost"
              className="text-slate-600 hover:text-slate-900"
              asChild
            >
              <Link to="/about">About</Link>
            </Button>
            <Button
              className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800"
              asChild
            >
              <Link to="/dashboard">Get Started</Link>
            </Button>
          </nav>
        </div>
      </header>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-100/50 border border-blue-200/50 mb-6">
                <Sparkles className="w-4 h-4 text-blue-600" />
                <span className="text-blue-700 text-sm">
                  Privacy-First AI Assistant
                </span>
              </div>
              <h1 className="text-slate-900 mb-6">
                Your private AI document assistant — powered by on-device
                intelligence.
              </h1>
              <p className="text-slate-600 mb-8 text-xl">
                Upload, summarize, and chat with your documents. 100% private.
                Runs locally.
              </p>
              <div className="flex items-center gap-4">
                <Button
                  size="lg"
                  className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800"
                  asChild
                >
                  <Link to="/dashboard">
                    Get Started
                    <ChevronRight className="w-4 h-4 ml-2" />
                  </Link>
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  className="border-slate-300"
                  asChild
                >
                  <Link to="/dashboard">Try Demo</Link>
                </Button>
              </div>
            </div>
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-br from-blue-400/20 to-purple-400/20 rounded-3xl blur-3xl"></div>
              <Card className="relative overflow-hidden border-slate-200/50 shadow-xl">
                <div className="w-full h-[400px] bg-gradient-to-br from-blue-100 to-purple-100 flex items-center justify-center">
                  <div className="text-center">
                    <Cpu className="w-24 h-24 text-blue-600 mx-auto mb-4" />
                    <h3 className="text-xl font-semibold text-slate-700">
                      AI Processing
                    </h3>
                    <p className="text-slate-600">100% Local & Private</p>
                  </div>
                </div>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-6 bg-white/40 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-slate-900 mb-4">
              Built for Privacy & Intelligence
            </h2>
            <p className="text-slate-600 text-lg max-w-2xl mx-auto">
              CogniDoc combines cutting-edge AI with privacy-first architecture
              to give you powerful document insights without compromising your
              data.
            </p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, index) => (
              <Card
                key={index}
                className="p-6 bg-white/70 backdrop-blur-sm border-slate-200/50"
              >
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-100 to-blue-200 flex items-center justify-center">
                    <feature.icon className="w-6 h-6 text-blue-600" />
                  </div>
                  <h3 className="text-slate-900 font-semibold">
                    {feature.title}
                  </h3>
                </div>
                <p className="text-slate-600">{feature.description}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="py-20 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-slate-900 mb-4">Trusted by Professionals</h2>
            <p className="text-slate-600 text-lg">
              See what our users are saying about CogniDoc
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {testimonials.map((testimonial, index) => (
              <Card
                key={index}
                className="p-6 bg-white/70 backdrop-blur-sm border-slate-200/50"
              >
                <p className="text-slate-700 mb-6 italic">
                  "{testimonial.content}"
                </p>
                <div className="flex items-center gap-3">
                  <Avatar className="w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-700">
                    <div className="w-full h-full flex items-center justify-center text-white text-sm">
                      {testimonial.avatar}
                    </div>
                  </Avatar>
                  <div>
                    <div className="text-slate-900">{testimonial.name}</div>
                    <div className="text-slate-500 text-sm">
                      {testimonial.role}
                    </div>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-6">
        <div className="max-w-4xl mx-auto">
          <Card className="p-12 bg-gradient-to-br from-blue-600 to-blue-800 border-0 text-center">
            <h2 className="text-white mb-4">Ready to experience private AI?</h2>
            <p className="text-blue-100 text-lg mb-8">
              Start analyzing your documents with complete privacy today.
            </p>
            <Button
              size="lg"
              className="bg-white text-blue-700 hover:bg-blue-50"
              asChild
            >
              <Link to="/dashboard">
                Get Started Free
                <ChevronRight className="w-4 h-4 ml-2" />
              </Link>
            </Button>
          </Card>
        </div>
      </section>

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
                    Pricing
                  </button>
                </li>
                <li>
                  <button className="hover:text-white transition-colors">
                    FAQ
                  </button>
                </li>
              </ul>
            </div>
            <div>
              <h4 className="mb-4">Company</h4>
              <ul className="space-y-2 text-slate-400 text-sm">
                <li>
                  <Link
                    to="/about"
                    className="hover:text-white transition-colors"
                  >
                    About
                  </Link>
                </li>
                <li>
                  <button className="hover:text-white transition-colors">
                    Privacy Policy
                  </button>
                </li>
                <li>
                  <button className="hover:text-white transition-colors">
                    Terms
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
            © 2025 CogniDoc. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}
