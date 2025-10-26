# CogniDoc - Privacy-First AI Document Assistant

CogniDoc is a privacy-first AI document assistant that runs entirely in your browser. Upload, analyze, and chat with your documents using local AI models - no cloud uploads, no data collection, complete privacy.

## 🚀 Features

- **100% Private**: All processing happens locally in your browser
- **No Data Collection**: Your documents never leave your device
- **Local AI Models**: Powered by open-source models (MiniLM, TinyLlama, Phi-2)
- **Modern UI**: Built with React, Vite, and ShadCN/UI components
- **Firebase Integration**: Secure authentication and file storage
- **Real-time Chat**: Interactive document analysis and Q&A
- **Multiple Formats**: Support for PDF, DOCX, TXT, and CSV files

## 🛠️ Tech Stack

### Frontend
- **React 18** - UI framework
- **Vite** - Build tool and dev server
- **Tailwind CSS** - Styling
- **ShadCN/UI** - Component library
- **React Router** - Navigation

### AI & Processing
- **Transformers.js** - Local ML model execution
- **WebLLM** - Browser-based language models
- **IndexedDB** - Local vector storage
- **WebAssembly** - High-performance computing

### Backend Services
- **Firebase Auth** - User authentication
- **Firebase Firestore** - Document metadata
- **Firebase Storage** - File uploads

## 📁 Project Structure

```
src/
├── components/
│   ├── ui/                 # ShadCN UI components
│   └── ProtectedRoute.jsx  # Route protection
├── contexts/
│   ├── AuthContext.jsx     # Firebase authentication
│   └── ThemeContext.jsx    # Dark/light mode
├── lib/
│   ├── firebase.js         # Firebase configuration
│   └── utils.js            # Utility functions
├── pages/
│   ├── LandingPage.jsx     # Home page
│   ├── AuthPage.jsx        # Login/signup
│   ├── Dashboard.jsx       # Document list
│   ├── UploadPage.jsx     # File upload
│   ├── DocChatPage.jsx    # Document chat
│   ├── SettingsPage.jsx   # User settings
│   └── AboutPage.jsx      # About page
├── App.jsx                 # Main app component
├── main.jsx               # Entry point
└── index.css              # Global styles
```

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn
- Firebase project

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/your-username/cognidoc.git
   cd cognidoc
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up Firebase**
   - Create a Firebase project at [console.firebase.google.com](https://console.firebase.google.com)
   - Enable Authentication (Email/Password and Google)
   - Enable Firestore Database
   - Enable Storage
   - Copy your Firebase config

4. **Configure environment variables**
   ```bash
   cp env.example .env.local
   ```
   
   Fill in your Firebase configuration:
   ```env
   VITE_FIREBASE_API_KEY=your_api_key_here
   VITE_FIREBASE_AUTH_DOMAIN=your_project_id.firebaseapp.com
   VITE_FIREBASE_PROJECT_ID=your_project_id
   VITE_FIREBASE_STORAGE_BUCKET=your_project_id.appspot.com
   VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
   VITE_FIREBASE_APP_ID=your_app_id
   ```

5. **Start the development server**
   ```bash
   npm run dev
   ```

6. **Open your browser**
   Navigate to `http://localhost:3000`

**Note**: On first load, the app will download and cache AI models (~2.5GB total). This only happens once and models are cached locally for offline use.

## 🔧 Development

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

### AI Model Integration

The app is designed to work with local AI models:

1. **Embeddings**: all-MiniLM-L6-v2 (22.7 MB)
2. **Language Model**: TinyLlama-1.1B (2.2 GB)
3. **Advanced**: Phi-2 (5.4 GB)

Models are downloaded and cached locally using Transformers.js.

## 🚀 Deployment

### Build for Production

```bash
npm run build
```

### Deploy to Vercel

1. Connect your GitHub repository to Vercel
2. Set environment variables in Vercel dashboard
3. Deploy automatically on push to main branch

### Deploy to Netlify

1. Build the project: `npm run build`
2. Deploy the `dist` folder to Netlify
3. Set environment variables in Netlify dashboard

## 🔒 Privacy & Security

- **Local Processing**: All AI operations happen in your browser
- **No Data Collection**: We don't collect or store your documents
- **Open Source**: All code is transparent and auditable
- **Firebase Security**: Secure authentication and file storage
- **HTTPS Only**: All communications are encrypted

## 🤝 Contributing

We welcome contributions! Please see our [Contributing Guide](CONTRIBUTING.md) for details.

### Development Setup

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Make your changes
4. Run tests: `npm run lint`
5. Commit changes: `git commit -m 'Add amazing feature'`
6. Push to branch: `git push origin feature/amazing-feature`
7. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- [Transformers.js](https://github.com/xenova/transformers.js) - Browser-based ML
- [WebLLM](https://github.com/mlc-ai/web-llm) - Local language models
- [ShadCN/UI](https://ui.shadcn.com/) - Beautiful components
- [Firebase](https://firebase.google.com/) - Backend services
- [Vite](https://vitejs.dev/) - Lightning-fast build tool

## 📞 Support

- 📧 Email: hello@cognidoc.ai
- 🐛 Issues: [GitHub Issues](https://github.com/cognidoc/issues)
- 💬 Discussions: [GitHub Discussions](https://github.com/cognidoc/discussions)

## 🗺️ Roadmap

- [ ] Advanced document parsing (tables, images)
- [ ] Multi-language support
- [ ] Collaborative features
- [ ] Mobile app
- [ ] Plugin system
- [ ] Advanced AI models

---

Built with ❤️ for privacy and open source.