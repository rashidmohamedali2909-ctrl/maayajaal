import { useState, useEffect } from 'react';
import { Upload, Search, Database, FileText } from 'lucide-react';

export default function KnowledgeBaseView() {
  const [documents, setDocuments] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [uploadName, setUploadName] = useState('');
  const [crawlUrl, setCrawlUrl] = useState('');
  const [sourceType, setSourceType] = useState('PDF');

  useEffect(() => {
    // Standard RAG resources
    setDocuments([
      { id: 1, name: "gdpr_compliance_audit_2026.pdf", type: "PDF", status: "Indexed", size: "2.4 MB", chunks: 14 },
      { id: 2, name: "financial_forecast_q3.xlsx", type: "Excel", status: "Indexed", size: "1.1 MB", chunks: 20 },
      { id: 3, name: "https://docs.supervisor.ai/getting-started", type: "Website", status: "Crawling", size: "N/A", chunks: 0 },
      { id: 4, name: "notion_engineering_handbook", type: "Notion", status: "Indexed", size: "450 KB", chunks: 32 }
    ]);
  }, []);

  const handleUploadSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!uploadName && !crawlUrl) return;
    
    const newDoc = {
      id: documents.length + 1,
      name: sourceType === 'Website' ? crawlUrl : uploadName,
      type: sourceType,
      status: "Indexed",
      size: sourceType === 'Website' ? "N/A" : "620 KB",
      chunks: Math.floor(Math.random() * 15) + 5
    };
    
    setDocuments([...documents, newDoc]);
    setUploadName('');
    setCrawlUrl('');
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery) return;
    setIsSearching(true);
    
    setTimeout(() => {
      // Return simulated vector similarity chunks matching terms
      setSearchResults([
        {
          score: 0.945,
          source: "gdpr_compliance_audit_2026.pdf",
          content: "Security Policy 4.2 states that all token stores must encrypt personal data at rest. GDPR standards require tenant-isolated encryption keys."
        },
        {
          score: 0.881,
          source: "notion_engineering_handbook",
          content: "Under the Multi-tenant database layout, users are isolated by tenant_id. Cross-tenant queries are blocked at the engine query builder level."
        },
        {
          score: 0.762,
          source: "financial_forecast_q3.xlsx",
          content: "Line 14: Estimated monthly token expenditures for OpenAI endpoints capped at $5,000 max budget. Supervisor auto-throttling active."
        }
      ]);
      setIsSearching(false);
    }, 600);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-white">RAG Knowledge Base & Embeddings</h1>
        <p className="text-gray-400">Upload enterprise documents, crawl domains, and verify vector embeddings retrieval.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Document Importer */}
        <div className="glass-panel p-6 rounded-xl space-y-4 lg:col-span-1 h-fit">
          <h3 className="text-lg font-semibold text-white">Import Knowledge Source</h3>
          <form onSubmit={handleUploadSubmit} className="space-y-4">
            <div>
              <label className="block text-xs text-gray-400 mb-1">Source Type</label>
              <select 
                value={sourceType} 
                onChange={e => setSourceType(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-sm text-white focus:outline-none focus:border-blue-500"
              >
                <option value="PDF">PDF Upload</option>
                <option value="CSV">CSV / Excel Import</option>
                <option value="Website">Website Sitemap Crawler</option>
                <option value="Notion">Notion Workspace Integration</option>
                <option value="Confluence">Confluence Page Sync</option>
              </select>
            </div>

            {sourceType === 'Website' ? (
              <div>
                <label className="block text-xs text-gray-400 mb-1">Scrape Domain / XML Sitemap URL</label>
                <input 
                  type="url" 
                  value={crawlUrl}
                  onChange={e => setCrawlUrl(e.target.value)}
                  placeholder="https://example.com/sitemap.xml"
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-sm text-white focus:outline-none focus:border-blue-500"
                  required
                />
              </div>
            ) : (
              <div>
                <label className="block text-xs text-gray-400 mb-1">Source File Name</label>
                <input 
                  type="text" 
                  value={uploadName}
                  onChange={e => setUploadName(e.target.value)}
                  placeholder="e.g. employee_onboarding.pdf"
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-sm text-white focus:outline-none focus:border-blue-500"
                  required
                />
              </div>
            )}

            <button 
              type="submit"
              className="w-full bg-blue-600 hover:bg-blue-500 text-white font-medium py-2 rounded-lg text-sm flex items-center justify-center space-x-1 transition-all"
            >
              <Upload className="h-4 w-4" />
              <span>{sourceType === 'Website' ? "Launch Scraper" : "Upload & Index Source"}</span>
            </button>
          </form>
        </div>

        {/* Documents Directory */}
        <div className="glass-panel p-6 rounded-xl space-y-4 lg:col-span-2 flex flex-col justify-between">
          <div>
            <h3 className="text-lg font-semibold text-white mb-4">Indexed Documents</h3>
            <div className="divide-y divide-slate-800">
              {documents.map(doc => (
                <div key={doc.id} className="py-3 flex justify-between items-center text-sm">
                  <div className="flex items-center space-x-3">
                    <FileText className="h-5 w-5 text-blue-400" />
                    <div>
                      <h4 className="font-semibold text-white">{doc.name}</h4>
                      <div className="flex space-x-2 text-xs text-gray-500 mt-0.5">
                        <span>Type: {doc.type}</span>
                        <span>•</span>
                        <span>Size: {doc.size}</span>
                        <span>•</span>
                        <span>Chunks: {doc.chunks}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                      doc.status === 'Indexed' 
                      ? "bg-green-900/20 text-green-400 border border-green-500/20"
                      : "bg-yellow-900/20 text-yellow-400 border border-yellow-500/20 animate-pulse"
                    }`}>
                      {doc.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* RAG Vector Query Tool */}
      <div className="glass-panel p-6 rounded-xl space-y-4">
        <h3 className="text-lg font-semibold text-white flex items-center">
          <Database className="h-5 w-5 text-cyan-400 mr-2" /> RAG Semantic Vector Search Explorer
        </h3>
        <p className="text-xs text-gray-400">Input keyword phrases to retrieve relevant chunks and test similarity scores.</p>
        
        <form onSubmit={handleSearch} className="flex space-x-2">
          <input 
            type="text" 
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            disabled={isSearching}
            placeholder={isSearching ? "Searching embeddings..." : "Search query (e.g. Multi-tenant security rules)..."}
            className="flex-1 bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-sm text-white focus:outline-none focus:border-blue-500 disabled:opacity-50"
            required
          />
          <button 
            type="submit"
            disabled={isSearching}
            className="bg-blue-600 hover:bg-blue-500 disabled:bg-blue-600/50 text-white font-semibold px-6 rounded-lg text-sm flex items-center space-x-1 transition-all"
          >
            {isSearching ? (
              <>
                <svg className="animate-spin h-4 w-4 text-white mr-1" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                <span>Searching...</span>
              </>
            ) : (
              <>
                <Search className="h-4 w-4" />
                <span>Search</span>
              </>
            )}
          </button>
        </form>

        {searchResults.length > 0 && (
          <div className="space-y-4 mt-6 border-t border-slate-900 pt-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-gray-500">Vector Matches</h4>
            {searchResults.map((res, i) => (
              <div key={i} className="bg-slate-950/50 p-4 border border-slate-800 rounded-lg space-y-2">
                <div className="flex justify-between items-center text-xs">
                  <span className="text-blue-400 font-medium">Source: {res.source}</span>
                  <span className="bg-emerald-950 text-emerald-300 font-mono px-2 py-0.5 rounded border border-emerald-800">
                    Similarity: {(res.score * 100).toFixed(1)}%
                  </span>
                </div>
                <p className="text-sm text-gray-300 font-mono leading-relaxed">{res.content}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
