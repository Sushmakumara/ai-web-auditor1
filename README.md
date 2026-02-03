AuditPro AI: Automated Web Auditor
AuditPro AI is a professional-grade MERN application that automates technical SEO, performance, and accessibility reviews. By combining headless browser automation with Generative AI (Gemini), it converts raw website metadata into structured, actionable engineering reports.

Key Features
Intelligent Analysis: Powered by Gemini 2.5 Flash to identify semantic HTML issues and provide copy-paste code fixes.

Live Snapshots: Captures high-resolution visual previews of the audited site using Puppeteer.

Performance Metrics: Real-time extraction of Web Vitals including Largest Contentful Paint (LCP) and DOM node counts.

Audit History: Persistent storage using MongoDB to track site health and improvement over time.

Professional Reporting: One-click PDF generation for sharing audit results with clients or stakeholders.

Technical Stack
Frontend: React.js, Tailwind CSS, Lucide Icons

Backend: Node.js, Express.js

Database: MongoDB (Mongoose)

Automation: Puppeteer (Headless Chrome)

AI Engine: Google Gemini SDK

Reporting: jsPDF, html2canvas

Workflow Architecture
Ingestion: The user submits a URL via the React dashboard.

Extraction: The Node.js backend launches a Puppeteer instance to scrape the DOM, capture a screenshot, and measure performance metrics.

Analysis: The extracted data is processed through a custom prompt engineering pipeline and analyzed by the Gemini API.

Persistence: Results are validated, parsed into JSON, and saved to MongoDB.

Visualization: The frontend renders the audit results with specific "Issue vs. Fix" cards and a visual site preview.

Installation & Setup
1. Clone the Repository
git clone https://github.com/Sushmakumara/ai-web-auditor.git cd ai-web-auditor

2. Backend Configuration
Navigate to the "server" directory and create a .env file: cd server npm install

.env content: PORT=5000 MONGO_URI=mongodb://127.0.0.1:27017/ai-web-auditor GEMINI_API_KEY=your_gemini_api_key_here

3. Frontend Configuration
Navigate to the "client" directory: cd ../client npm install npm run dev

Technical Challenges Solved
LLM JSON Parsing: Implemented a robust parsing layer using Regular Expressions to extract clean JSON objects from AI responses, preventing frontend crashes due to markdown "noise."

Headless Browser Optimization: Configured Puppeteer with optimized navigation wait-states (networkidle2) to ensure data accuracy even on JavaScript-heavy websites.

State Management: Managed complex asynchronous states in React to provide users with real-time feedback during the multi-stage (Scrape -> Analyze -> Store) process.

