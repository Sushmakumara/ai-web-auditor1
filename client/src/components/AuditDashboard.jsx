import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

const AuditDashboard = () => {
  const [url, setUrl] = useState('');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState('');
  const [history, setHistory] = useState([]);
  const reportRef = useRef();

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/history');
      setHistory(res.data);
    } catch (err) {
      console.error("Failed to load history");
    }
  };

  const startAudit = async () => {
    if (!url) return alert("Please enter a URL");
    setLoading(true);
    setData(null);
    setStatus("🚀 Launching Headless Browser...");
    
    try {
      const response = await axios.post('http://localhost:5000/api/audit', { url });
      setStatus("🧠 Gemini AI is finalizing the report...");
      
      // Update data and refresh sidebar
      setData(response.data.data); 
      fetchHistory(); 
      setStatus("");
    } catch (err) {
      console.error(err);
      setStatus("❌ Audit Failed");
      alert("AI Audit failed. Check server logs.");
    } finally {
      setLoading(false);
    }
  };

  const downloadPDF = async () => {
    setStatus("📄 Generating PDF Report...");
    const element = reportRef.current;
    
    // Scale 2 improves image quality in the PDF
    const canvas = await html2canvas(element, { 
        scale: 2,
        useCORS: true, // Crucial for external images
        logging: false 
    });
    
    const imgData = canvas.toDataURL('image/png');
    const pdf = new jsPDF('p', 'mm', 'a4');
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
    
    pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
    pdf.save(`Audit-Report-${new Date().getTime()}.pdf`);
    setStatus("");
  };

  return (
    <div className="flex min-h-screen bg-gray-50 font-sans">
      
      {/* Sidebar: History Management */}
      <aside className="w-72 bg-white border-r p-6 hidden lg:block overflow-y-auto">
        <h2 className="text-xl font-black text-blue-600 mb-6 flex items-center gap-2">
            <span>🔍</span> AuditPro AI
        </h2>
        <div className="space-y-4">
          <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest">Recent Audits</h3>
          {history.length === 0 && <p className="text-sm text-gray-400">No history yet.</p>}
          {history.map((item, i) => (
            <div 
              key={i} 
              className={`p-3 border rounded-lg cursor-pointer transition text-sm shadow-sm ${data?._id === item._id ? 'bg-blue-600 text-white' : 'bg-white hover:bg-blue-50'}`}
              onClick={() => setData(item)}
            >
              <p className="font-bold truncate">{item.url}</p>
              <p className={`text-xs ${data?._id === item._id ? 'text-blue-100' : 'text-blue-600'}`}>
                Score: {item.healthScore}%
              </p>
            </div>
          ))}
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 p-8 overflow-y-auto">
        <div className="max-w-4xl mx-auto">
          
          {/* Input Header */}
          <div className="bg-white p-6 rounded-2xl shadow-sm border mb-8">
            <div className="flex gap-4">
              <input 
                className="border p-4 flex-1 rounded-xl shadow-inner bg-gray-50 focus:ring-2 focus:ring-blue-500 outline-none transition-all" 
                placeholder="https://example.com"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
              />
              <button 
                onClick={startAudit}
                className="bg-blue-600 text-white px-8 py-4 rounded-xl font-bold hover:bg-blue-700 shadow-lg shadow-blue-200 transition-all disabled:opacity-50"
                disabled={loading}
              >
                {loading ? 'Processing...' : 'Run New Audit'}
              </button>
            </div>
            {status && <p className="mt-4 text-blue-600 font-medium animate-pulse flex items-center gap-2">
              <span className="w-2 h-2 bg-blue-600 rounded-full"></span> {status}
            </p>}
          </div>

          {data && (
            <div ref={reportRef} className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700 bg-white p-8 rounded-3xl border shadow-sm">
              
              {/* Report Header */}
              <div className="flex justify-between items-end border-b pb-6">
                <div>
                  <h1 className="text-3xl font-black text-gray-900">Audit Analysis</h1>
                  <p className="text-gray-500 font-medium">{data.url}</p>
                </div>
                <button 
                  onClick={downloadPDF}
                  className="bg-gray-800 text-white px-4 py-2 rounded-lg text-sm font-bold flex items-center gap-2 hover:bg-black transition"
                >
                  Download PDF Report
                </button>
              </div>

              {/* NEW: Visual Audit Preview */}
              {data.screenshot && (
                <div className="rounded-2xl overflow-hidden border shadow-inner bg-gray-100">
                  <p className="text-[10px] font-bold text-gray-400 p-2 uppercase tracking-widest bg-white border-b">Visual Capture</p>
                  <img 
                    src={`data:image/jpeg;base64,${data.screenshot}`} 
                    alt="Visual Audit" 
                    className="w-full h-auto max-h-80 object-cover object-top"
                  />
                </div>
              )}

              {/* Summary Cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="border p-8 rounded-3xl shadow-sm bg-gradient-to-br from-blue-600 to-indigo-700 text-white border-none">
                  <h3 className="text-blue-100 text-xs font-bold uppercase tracking-widest">AI Health Score</h3>
                  <p className="text-6xl font-black mt-2">{data.healthScore}%</p>
                </div>
                <MetricCard title="Issues Found" value={data.issues?.length || 0} color="text-red-600" />
                <MetricCard title="Audit Date" value={new Date(data.timestamp).toLocaleDateString()} color="text-gray-600" />
              </div>

              {/* AI Issues */}
              <div className="space-y-4">
                <h2 className="text-2xl font-black text-gray-800 flex items-center gap-2">
                  🛡️ Critical Recommendations
                </h2>
                <div className="grid grid-cols-1 gap-6">
                  {data.issues?.map((issue, i) => (
                    <div key={i} className="bg-white border border-gray-100 rounded-2xl shadow-sm p-6 hover:shadow-md transition">
                      <div className="flex items-center gap-3 mb-4">
                        <span className={`text-[10px] font-black px-3 py-1 rounded-full uppercase ${
                          issue.severity === 'High' ? 'bg-red-100 text-red-600' : 'bg-orange-100 text-orange-600'
                        }`}>
                          {issue.type} • {issue.severity}
                        </span>
                      </div>
                      <p className="text-gray-800 font-semibold text-lg mb-4">{issue.description}</p>
                      <div className="bg-gray-900 rounded-xl p-5 border border-gray-800 shadow-inner">
                        <p className="text-[10px] text-gray-500 mb-3 font-mono font-bold uppercase tracking-tighter">Recommended Code Fix:</p>
                        <pre className="text-green-400 text-sm overflow-x-auto font-mono leading-relaxed">
                          <code>{issue.fix}</code>
                        </pre>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

const MetricCard = ({ title, value, color }) => (
  <div className="border p-8 rounded-3xl shadow-sm bg-white border-gray-100">
    <h3 className="text-gray-400 text-xs font-bold uppercase tracking-widest">{title}</h3>
    <p className={`text-4xl font-black mt-2 ${color}`}>{value}</p>
  </div>
);

export default AuditDashboard;