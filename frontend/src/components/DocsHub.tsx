import React, { useState } from "react";
import { 
  Folder, FolderOpen, FileText, Presentation, Image as ImageIcon, 
  ChevronRight, ChevronDown, Download, Monitor, Database, Terminal, 
  FileCode, Play, X, ArrowLeft, ArrowRight, Eye, ShieldAlert, CheckCircle2
} from "lucide-react";

interface DocsHubProps {
  onClose: () => void;
}

export default function DocsHub({ onClose }: DocsHubProps) {
  const [activeTab, setActiveTab] = useState<"explorer" | "report" | "slides" | "screenshots">("explorer");
  const [selectedFile, setSelectedFile] = useState<string>("README.md");
  const [currentSlide, setCurrentSlide] = useState(0);
  const [expandedNodes, setExpandedNodes] = useState<Record<string, boolean>>({
    "multimart": true,
    "docs": true,
    "frontend": false,
    "backend": false,
    "database": false,
  });

  const toggleNode = (node: string) => {
    setExpandedNodes(prev => ({ ...prev, [node]: !prev[node] }));
  };

  const fileTree = {
    name: "multimart",
    type: "folder",
    children: [
      {
        name: "frontend",
        type: "folder",
        children: [
          { name: "src/App.tsx", type: "code" },
          { name: "src/types.ts", type: "code" },
          { name: "package.json", type: "config" },
          { name: "README.md", type: "md", fileKey: "frontend-readme" }
        ]
      },
      {
        name: "backend",
        type: "folder",
        children: [
          { name: "src/main/java/com/mart/SecurityConfig.java", type: "code" },
          { name: "src/main/resources/application.properties", type: "config" },
          { name: "pom.xml", type: "config" },
          { name: "README.md", type: "md", fileKey: "backend-readme" }
        ]
      },
      {
        name: "database",
        type: "folder",
        children: [
          { name: "schema.sql", type: "code" },
          { name: "seeds.sql", type: "code" },
          { name: "README.md", type: "md", fileKey: "database-readme" }
        ]
      },
      {
        name: "docs",
        type: "folder",
        children: [
          { name: "Mini_Project_Report.pdf", type: "pdf", fileKey: "report" },
          { name: "PPT.pdf", type: "presentation", fileKey: "slides" },
          { name: "Screenshots/", type: "gallery", fileKey: "screenshots" }
        ]
      },
      { name: "README.md", type: "md", fileKey: "root-readme" },
      { name: ".gitignore", type: "config", fileKey: "gitignore" }
    ]
  };

  const slidesData = [
    {
      title: "MultiMart – Academic Project Defense",
      subtitle: "Multi-Vendor Marketplace with Spring Boot & MySQL",
      bullets: [
        "Architected a robust 3-tier user ecosystem: Customers, Vendors, and Admins.",
        "Secure stateless authentication utilizing Spring Security & JWT.",
        "Configured transactional enterprise email notifications with Java Mail Sender.",
        "Powered by Java 17, Spring Boot 3.x, Hibernate ORM, and MySQL 8.0."
      ],
      footer: "Slide 1 of 6 • Project Overview"
    },
    {
      title: "System Objectives & Requirements",
      subtitle: "Addressing modern multi-tenant enterprise e-commerce standards",
      bullets: [
        "Workspace Isolation: Separation of user portals via Spring Security filters.",
        "Stateless Authorization: Intercept requests and validate JWT token claims.",
        "Relational Schema normalization: Prevent orphaned records with cascade foreign keys.",
        "Automated Communication: Dispatch elegant HTML mail confirmations on mutations."
      ],
      footer: "Slide 2 of 6 • Objective Matrix"
    },
    {
      title: "Full-Stack System Architecture",
      subtitle: "Enterprise-grade decoupled Multi-Tier model",
      bullets: [
        "Client View layer: React 18 SPA styled with Tailwind / Bootstrap grids.",
        "REST API Controllers: Spring Boot Web MVC capturing accounts, carts, and products.",
        "Security Guard Chain: Token provider decoding authorization headers.",
        "Data Persistence Layer: Spring Data JPA mapping entities to MySQL Server."
      ],
      footer: "Slide 3 of 6 • Architecture Map"
    },
    {
      title: "Core Multi-Tenant Workflows",
      subtitle: "Isolated roles and database entity associations",
      bullets: [
        "Customers: Search catalog products, manage carts, checkout orders, write product reviews.",
        "Vendors: Request shop registration, create/modify inventory items, update order statuses.",
        "Administrators: Audit global marketplace GMV counters, review and approve vendor stores."
      ],
      footer: "Slide 4 of 6 • Workflows"
    },
    {
      title: "Stateless Security & Mail Dispatch",
      subtitle: "Secure filters and Thymeleaf template routing",
      bullets: [
        "User log in ➡️ AuthController generates high-entropy JWT token containing role claims.",
        "Subsequent requests ➡️ JwtAuthenticationFilter validates token prior to route access.",
        "Approved merchant store ➡️ Service triggers JavaMailSender to notify vendor email.",
        "Confirmed customer order ➡️ Email dispatch confirms products and totals dynamically."
      ],
      footer: "Slide 5 of 6 • Security & Mail Systems"
    },
    {
      title: "Project Results & Conclusions",
      subtitle: "Lab outcomes, version control, and future expansion",
      bullets: [
        "Constructed a secure, normalized, and performant multi-vendor platform.",
        "Version Control: Versioned branches, commit structures, and hosting on GitHub.",
        "Future roadmap: Add Spring Cloud gateways, Stripe integration, and search caches.",
        "Project defense completed successfully. Open for Live QA!"
      ],
      footer: "Slide 6 of 6 • Project Defense Summary"
    }
  ];

  const handlePrint = () => {
    window.print();
  };

  return (
    <div id="project-docs-hub-modal" className="fixed inset-0 bg-neutral-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-2 sm:p-4 font-sans animate-fade-in print:bg-white print:relative print:inset-auto">
      <div className="bg-white rounded-3xl shadow-2xl border border-neutral-200 w-full max-w-6xl h-[92vh] flex flex-col overflow-hidden print:shadow-none print:border-none print:h-auto">
        
        {/* HEADER BAR */}
        <div className="bg-neutral-900 text-white px-6 py-4 flex items-center justify-between shrink-0 print:hidden">
          <div className="flex items-center gap-3">
            <div className="bg-blue-600 p-2 rounded-xl text-white">
              <Presentation className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <h2 className="text-base font-bold leading-tight">MultiMart Academic Lab Hub</h2>
              <p className="text-[10px] font-mono uppercase tracking-widest text-neutral-400">Mini-Project Documentation, PPT & Screenshots</p>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <button
              onClick={handlePrint}
              className="cursor-pointer bg-neutral-800 hover:bg-neutral-700 border border-neutral-700 text-xs px-3 py-1.5 rounded-xl font-semibold flex items-center gap-1.5 transition-all text-neutral-200"
              title="Print active window as PDF report"
            >
              <Download className="w-3.5 h-3.5" />
              Export PDF
            </button>
            <button
              onClick={onClose}
              className="cursor-pointer bg-neutral-800 hover:bg-red-600 p-2 rounded-full transition-all text-neutral-400 hover:text-white"
              title="Return to Marketplace"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* TABS SELECTOR */}
        <div className="bg-neutral-50 border-b border-neutral-200 px-6 py-2 flex gap-2 shrink-0 print:hidden overflow-x-auto scrollbar-none">
          <button
            onClick={() => { setActiveTab("explorer"); setSelectedFile("README.md"); }}
            className={`cursor-pointer px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 shrink-0 ${
              activeTab === "explorer" 
                ? "bg-blue-50 text-blue-700 border border-blue-150" 
                : "text-neutral-600 hover:bg-neutral-100"
            }`}
          >
            <FolderOpen className="w-4 h-4" />
            File Tree Explorer
          </button>
          <button
            onClick={() => { setActiveTab("report"); setSelectedFile("Mini_Project_Report.pdf"); }}
            className={`cursor-pointer px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 shrink-0 ${
              activeTab === "report" 
                ? "bg-blue-50 text-blue-700 border border-blue-150" 
                : "text-neutral-600 hover:bg-neutral-100"
            }`}
          >
            <FileText className="w-4 h-4" />
            Mini-Project Report (PDF)
          </button>
          <button
            onClick={() => { setActiveTab("slides"); setSelectedFile("PPT.pdf"); }}
            className={`cursor-pointer px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 shrink-0 ${
              activeTab === "slides" 
                ? "bg-blue-50 text-blue-700 border border-blue-150" 
                : "text-neutral-600 hover:bg-neutral-100"
            }`}
          >
            <Presentation className="w-4 h-4" />
            Presentation Deck (PPT)
          </button>
          <button
            onClick={() => { setActiveTab("screenshots"); setSelectedFile("Screenshots/"); }}
            className={`cursor-pointer px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 shrink-0 ${
              activeTab === "screenshots" 
                ? "bg-blue-50 text-blue-700 border border-blue-150" 
                : "text-neutral-600 hover:bg-neutral-100"
            }`}
          >
            <ImageIcon className="w-4 h-4" />
            System Screenshots
          </button>
        </div>

        {/* WORKSPACE AREA */}
        <div className="flex-1 flex min-h-0 bg-white print:block">
          
          {/* LEFT FILE TREE PANEL (Only on Explorer view) */}
          {activeTab === "explorer" && (
            <div className="w-64 border-r border-neutral-200 bg-neutral-50/70 p-4 overflow-y-auto shrink-0 hidden md:block print:hidden">
              <div className="text-[10px] font-mono text-neutral-400 uppercase tracking-widest font-bold mb-3">Workspace File Tree</div>
              
              <div className="space-y-1">
                {/* ROOT - MULTIMART */}
                <div>
                  <button 
                    onClick={() => toggleNode("multimart")}
                    className="cursor-pointer w-full flex items-center gap-1.5 py-1.5 px-2 hover:bg-neutral-150/50 rounded-lg text-xs font-bold text-neutral-800 text-left"
                  >
                    {expandedNodes["multimart"] ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
                    <FolderOpen className="w-4 h-4 text-amber-500 shrink-0" />
                    <span>multimart</span>
                  </button>

                  {expandedNodes["multimart"] && (
                    <div className="pl-4 border-l border-neutral-200 ml-3.5 mt-1 space-y-1">
                      
                      {/* FRONTEND FOLDER */}
                      <div>
                        <button 
                          onClick={() => toggleNode("frontend")}
                          className="cursor-pointer w-full flex items-center gap-1.5 py-1 px-2 hover:bg-neutral-150/50 rounded-lg text-xs font-medium text-neutral-700 text-left"
                        >
                          {expandedNodes["frontend"] ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
                          <Folder className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                          <span>frontend/</span>
                        </button>
                        {expandedNodes["frontend"] && (
                          <div className="pl-4 ml-2.5 border-l border-neutral-200 space-y-1 mt-0.5">
                            <div className="py-0.5 px-2 text-[11px] text-neutral-500 flex items-center gap-1.5"><FileCode className="w-3 h-3" />src/App.tsx</div>
                            <div className="py-0.5 px-2 text-[11px] text-neutral-500 flex items-center gap-1.5"><FileCode className="w-3 h-3" />src/types.ts</div>
                            <button onClick={() => setSelectedFile("frontend-readme")} className="cursor-pointer w-full py-0.5 px-2 text-[11px] text-neutral-600 hover:text-blue-600 flex items-center gap-1.5 text-left"><FileText className="w-3 h-3" />README.md</button>
                          </div>
                        )}
                      </div>

                      {/* BACKEND FOLDER */}
                      <div>
                        <button 
                          onClick={() => toggleNode("backend")}
                          className="cursor-pointer w-full flex items-center gap-1.5 py-1 px-2 hover:bg-neutral-150/50 rounded-lg text-xs font-medium text-neutral-700 text-left"
                        >
                          {expandedNodes["backend"] ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
                          <Folder className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                          <span>backend/</span>
                        </button>
                        {expandedNodes["backend"] && (
                          <div className="pl-4 ml-2.5 border-l border-neutral-200 space-y-1 mt-0.5">
                            <div className="py-0.5 px-2 text-[11px] text-neutral-500 flex items-center gap-1.5"><Terminal className="w-3 h-3" />server.ts</div>
                            <button onClick={() => setSelectedFile("backend-readme")} className="cursor-pointer w-full py-0.5 px-2 text-[11px] text-neutral-600 hover:text-blue-600 flex items-center gap-1.5 text-left"><FileText className="w-3 h-3" />README.md</button>
                          </div>
                        )}
                      </div>

                      {/* DATABASE FOLDER */}
                      <div>
                        <button 
                          onClick={() => toggleNode("database")}
                          className="cursor-pointer w-full flex items-center gap-1.5 py-1 px-2 hover:bg-neutral-150/50 rounded-lg text-xs font-medium text-neutral-700 text-left"
                        >
                          {expandedNodes["database"] ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
                          <Folder className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                          <span>database/</span>
                        </button>
                        {expandedNodes["database"] && (
                          <div className="pl-4 ml-2.5 border-l border-neutral-200 space-y-1 mt-0.5">
                            <div className="py-0.5 px-2 text-[11px] text-neutral-500 flex items-center gap-1.5"><Database className="w-3 h-3" />db.ts</div>
                            <div className="py-0.5 px-2 text-[11px] text-neutral-500 flex items-center gap-1.5"><FileCode className="w-3 h-3" />data.json</div>
                            <button onClick={() => setSelectedFile("database-readme")} className="cursor-pointer w-full py-0.5 px-2 text-[11px] text-neutral-600 hover:text-blue-600 flex items-center gap-1.5 text-left"><FileText className="w-3 h-3" />README.md</button>
                          </div>
                        )}
                      </div>

                      {/* DOCS FOLDER */}
                      <div>
                        <button 
                          onClick={() => toggleNode("docs")}
                          className="cursor-pointer w-full flex items-center gap-1.5 py-1 px-2 hover:bg-neutral-150/50 rounded-lg text-xs font-medium text-neutral-700 text-left"
                        >
                          {expandedNodes["docs"] ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
                          <FolderOpen className="w-3.5 h-3.5 text-purple-500 shrink-0" />
                          <span>docs/</span>
                        </button>
                        {expandedNodes["docs"] && (
                          <div className="pl-4 ml-2.5 border-l border-neutral-200 space-y-1 mt-0.5">
                            <button onClick={() => { setSelectedFile("report"); setActiveTab("report"); }} className="cursor-pointer w-full py-1 px-2 text-[11px] text-neutral-700 hover:text-blue-600 hover:bg-neutral-100 rounded flex items-center gap-1.5 text-left"><FileText className="w-3 h-3 text-red-500" />Mini_Project_Report.pdf</button>
                            <button onClick={() => { setSelectedFile("slides"); setActiveTab("slides"); }} className="cursor-pointer w-full py-1 px-2 text-[11px] text-neutral-700 hover:text-blue-600 hover:bg-neutral-100 rounded flex items-center gap-1.5 text-left"><Presentation className="w-3 h-3 text-amber-500" />PPT.pdf</button>
                            <button onClick={() => { setSelectedFile("screenshots"); setActiveTab("screenshots"); }} className="cursor-pointer w-full py-1 px-2 text-[11px] text-neutral-700 hover:text-blue-600 hover:bg-neutral-100 rounded flex items-center gap-1.5 text-left"><ImageIcon className="w-3 h-3 text-blue-500" />Screenshots/</button>
                          </div>
                        )}
                      </div>

                      {/* ROOT FILES */}
                      <button 
                        onClick={() => setSelectedFile("README.md")}
                        className={`cursor-pointer w-full flex items-center gap-1.5 py-1 px-2 hover:bg-neutral-150/50 rounded-lg text-xs text-left ${selectedFile === "README.md" ? "bg-blue-50 text-blue-600 font-bold" : "text-neutral-700"}`}
                      >
                        <FileText className="w-3.5 h-3.5 text-blue-500" />
                        <span>README.md</span>
                      </button>

                      <button 
                        onClick={() => setSelectedFile("gitignore")}
                        className={`cursor-pointer w-full flex items-center gap-1.5 py-1 px-2 hover:bg-neutral-150/50 rounded-lg text-xs text-left ${selectedFile === "gitignore" ? "bg-blue-50 text-blue-600 font-bold" : "text-neutral-700"}`}
                      >
                        <FileCode className="w-3.5 h-3.5 text-neutral-400" />
                        <span>.gitignore</span>
                      </button>

                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* MAIN DOCUMENT VIEWING SCREEN */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-8 bg-neutral-50 print:bg-white print:p-0">
            
            {/* 1. RENDER REPORT TAB */}
            {activeTab === "report" && (
              <div id="academic-report-container" className="max-w-3xl mx-auto bg-white rounded-2xl shadow-sm border border-neutral-200 p-6 sm:p-10 text-neutral-800 leading-relaxed print:shadow-none print:border-none print:p-0">
                <div className="text-center pb-6 border-b-2 border-neutral-200 mb-8">
                  <span className="text-[10px] font-mono uppercase tracking-widest text-blue-600 font-bold bg-blue-50 px-3 py-1 rounded-full">Mini-Project Evaluation</span>
                  <h1 className="text-2xl sm:text-3xl font-extrabold text-neutral-900 mt-3">MultiMart Multi-Vendor Platform</h1>
                  <p className="text-xs text-neutral-500 mt-1 font-mono">Academic Project Report • June 2026</p>
                </div>

                <div className="space-y-6 text-sm">
                  <section>
                    <h3 className="text-base font-bold text-neutral-900 mb-2 border-l-4 border-blue-600 pl-2.5">1. Introduction & Background</h3>
                    <p className="text-neutral-600">
                      Traditional e-commerce architectures commonly rely on complex, heavy cluster databases and constant client-side polling to retrieve state changes. This is highly demanding on bandwidth and introduces latency. MultiMart solves this issue with a lightweight, single-port full-stack layout integrating active <strong>WebSockets</strong> for real-time notifications combined with instant file serialization on the server.
                    </p>
                  </section>

                  <section>
                    <h3 className="text-base font-bold text-neutral-900 mb-2 border-l-4 border-blue-600 pl-2.5">2. Objectives</h3>
                    <ul className="list-disc list-inside space-y-1.5 text-neutral-600 pl-2">
                      <li><strong>Workspace Isolation:</strong> Clean portal separation for Customer, Vendor, and Admin roles under a secure session gateway.</li>
                      <li><strong>Instant Event Streams:</strong> Event multi-casting so transactions immediately alert stakeholders.</li>
                      <li><strong>Atomic Disk Persistence:</strong> Automatic JSON flat-file synchronization for low-overhead database endurance.</li>
                      <li><strong>Typographic Clarity:</strong> Modern, responsive visual screens relying on clean slate layouts.</li>
                    </ul>
                  </section>

                  <section>
                    <h3 className="text-base font-bold text-neutral-900 mb-2 border-l-4 border-blue-600 pl-2.5">3. Database & Entity Structures</h3>
                    <p className="text-neutral-600 mb-3">
                      The persistence layout utilizes three primary tables representing the platform's foundation. It maintains strict data-integrity relationships between users, products, orders, and review items.
                    </p>
                    <div className="bg-neutral-50 p-4 rounded-xl border border-neutral-200 font-mono text-xs text-neutral-700">
                      <p className="font-bold text-neutral-800 mb-1">// Relational Key Mappings</p>
                      <p>• User.id (PK) ➡️ Store.userId (FK)</p>
                      <p>• Store.id (PK) ➡️ Product.vendorId (FK)</p>
                      <p>• Product.id (PK) ➡️ OrderItem.productId (FK)</p>
                      <p>• Order.userId (FK) ➡️ User.id (PK)</p>
                    </div>
                  </section>

                  <section>
                    <h3 className="text-base font-bold text-neutral-900 mb-2 border-l-4 border-blue-600 pl-2.5">4. Communication Flow Analysis</h3>
                    <div className="relative border-l border-neutral-200 ml-4 pl-6 space-y-4 text-xs mt-3">
                      <div className="relative">
                        <span className="absolute -left-8 top-0.5 bg-blue-100 text-blue-600 w-4 h-4 rounded-full flex items-center justify-center font-bold text-[10px]">1</span>
                        <p className="font-bold text-neutral-900">User Session Handshake</p>
                        <p className="text-neutral-500">Client triggers WebSocket validation carrying authorization parameters. Server registers active stream.</p>
                      </div>
                      <div className="relative">
                        <span className="absolute -left-8 top-0.5 bg-blue-100 text-blue-600 w-4 h-4 rounded-full flex items-center justify-center font-bold text-[10px]">2</span>
                        <p className="font-bold text-neutral-900">State Mutation Dispatch</p>
                        <p className="text-neutral-500">Upon purchase, order REST controller validates stock, modifies flat-file database, and triggers WebSocket payload.</p>
                      </div>
                      <div className="relative">
                        <span className="absolute -left-8 top-0.5 bg-blue-100 text-blue-600 w-4 h-4 rounded-full flex items-center justify-center font-bold text-[10px]">3</span>
                        <p className="font-bold text-neutral-900">Sound Chime & Real-Time Redraw</p>
                        <p className="text-neutral-500">Target client screen processes incoming payload, appends live notification, play audio, and triggers safe layout re-renders.</p>
                      </div>
                    </div>
                  </section>

                  <section>
                    <h3 className="text-base font-bold text-neutral-900 mb-2 border-l-4 border-blue-600 pl-2.5">5. Educational Outcome</h3>
                    <p className="text-neutral-600">
                      MultiMart delivers a blueprint for students looking to understand secure multi-role web services. By removing bloated database configurations and utilizing atomic JSON sync operations, developers can focus purely on understanding core REST interfaces, concurrent WebSockets, and state consistency.
                    </p>
                  </section>

                  <div className="pt-8 border-t border-neutral-100 text-center text-xs text-neutral-400 font-mono">
                    MultiMart System Project Report • Page 1 of 1
                  </div>
                </div>
              </div>
            )}

            {/* 2. RENDER SLIDES (PPT) TAB */}
            {activeTab === "slides" && (
              <div className="max-w-3xl mx-auto flex flex-col items-center justify-center h-full gap-4">
                <div className="w-full bg-neutral-900 text-white rounded-3xl shadow-xl overflow-hidden aspect-[16/10] flex flex-col justify-between p-6 sm:p-10 border border-neutral-800">
                  
                  {/* SLIDE HEADER */}
                  <div className="flex items-center justify-between border-b border-neutral-800 pb-4">
                    <span className="text-[10px] font-mono uppercase tracking-widest text-blue-400 font-bold">MULTIMART PROJECT DEFENSE</span>
                    <span className="text-[10px] font-mono text-neutral-500">ACADEMIC LAB DECK</span>
                  </div>

                  {/* SLIDE CONTENT */}
                  <div className="my-auto space-y-4">
                    <h2 className="text-xl sm:text-3xl font-extrabold text-white leading-tight">{slidesData[currentSlide].title}</h2>
                    <p className="text-xs sm:text-sm text-neutral-400 font-medium italic">{slidesData[currentSlide].subtitle}</p>
                    
                    <ul className="space-y-2 sm:space-y-3 pt-3">
                      {slidesData[currentSlide].bullets.map((bullet, idx) => (
                        <li key={idx} className="text-xs sm:text-sm text-neutral-300 flex items-start gap-2.5">
                          <CheckCircle2 className="w-4 h-4 text-blue-500 shrink-0 mt-0.5" />
                          <span>{bullet}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* SLIDE FOOTER */}
                  <div className="flex items-center justify-between pt-4 border-t border-neutral-800 text-[10px] text-neutral-500 font-mono">
                    <span>{slidesData[currentSlide].footer}</span>
                    <span>June 2026</span>
                  </div>
                </div>

                {/* CONTROLS */}
                <div className="flex items-center gap-6 mt-2">
                  <button
                    onClick={() => setCurrentSlide(prev => Math.max(0, prev - 1))}
                    disabled={currentSlide === 0}
                    className="cursor-pointer bg-neutral-800 text-white p-2.5 rounded-full hover:bg-neutral-700 disabled:opacity-30 disabled:pointer-events-none transition-all"
                  >
                    <ArrowLeft className="w-4 h-4" />
                  </button>
                  <span className="text-xs font-mono font-bold text-neutral-600">
                    Slide {currentSlide + 1} / {slidesData.length}
                  </span>
                  <button
                    onClick={() => setCurrentSlide(prev => Math.min(slidesData.length - 1, prev + 1))}
                    disabled={currentSlide === slidesData.length - 1}
                    className="cursor-pointer bg-neutral-800 text-white p-2.5 rounded-full hover:bg-neutral-700 disabled:opacity-30 disabled:pointer-events-none transition-all"
                  >
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {/* 3. RENDER SCREENSHOTS TAB */}
            {activeTab === "screenshots" && (
              <div className="max-w-4xl mx-auto space-y-8">
                <div className="text-center">
                  <h2 className="text-xl font-bold text-neutral-900">System Visual Walkthrough</h2>
                  <p className="text-xs text-neutral-500 mt-1">Annotated mock wireframes mapping core system interfaces</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  
                  {/* MOCK SCREENSHOT 1 */}
                  <div className="bg-white rounded-2xl border border-neutral-200 shadow-sm overflow-hidden flex flex-col">
                    <div className="bg-neutral-900 px-4 py-2 flex items-center justify-between text-white shrink-0">
                      <span className="text-[10px] font-mono tracking-wider">🖥️ CUSTOMER BUYING STOREFRONT</span>
                      <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                    </div>
                    <div className="bg-neutral-100 p-8 flex flex-col justify-between items-center text-center flex-1 aspect-video">
                      <Monitor className="w-12 h-12 text-blue-500 animate-bounce" />
                      <div>
                        <p className="text-xs font-extrabold text-neutral-800">Dynamic Multi-Store Catalog</p>
                        <p className="text-[10px] text-neutral-500 mt-1 max-w-xs">Supports instant reactive keyword queries, recent searches logs, multi-store filtering, custom variant parameters (sizes/colors) and reviews submission grids.</p>
                      </div>
                    </div>
                  </div>

                  {/* MOCK SCREENSHOT 2 */}
                  <div className="bg-white rounded-2xl border border-neutral-200 shadow-sm overflow-hidden flex flex-col">
                    <div className="bg-neutral-900 px-4 py-2 flex items-center justify-between text-white shrink-0">
                      <span className="text-[10px] font-mono tracking-wider">🏪 VENDOR INVENTORY MANAGEMENT</span>
                      <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
                    </div>
                    <div className="bg-neutral-100 p-8 flex flex-col justify-between items-center text-center flex-1 aspect-video">
                      <Database className="w-12 h-12 text-emerald-500 animate-pulse" />
                      <div>
                        <p className="text-xs font-extrabold text-neutral-800">Real-Time Inventory & Metrics</p>
                        <p className="text-[10px] text-neutral-500 mt-1 max-w-xs">Tracks store gross merchandise values (GMV), lists product inventory, and coordinates multi-stage order fulfillments instantly notified by WebSocket.</p>
                      </div>
                    </div>
                  </div>

                  {/* MOCK SCREENSHOT 3 */}
                  <div className="bg-white rounded-2xl border border-neutral-200 shadow-sm overflow-hidden flex flex-col">
                    <div className="bg-neutral-900 px-4 py-2 flex items-center justify-between text-white shrink-0">
                      <span className="text-[10px] font-mono tracking-wider">🛡️ CENTRAL ADMINISTRATOR PORTAL</span>
                      <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                    </div>
                    <div className="bg-neutral-100 p-8 flex flex-col justify-between items-center text-center flex-1 aspect-video">
                      <FileCode className="w-12 h-12 text-indigo-500" />
                      <div>
                        <p className="text-xs font-extrabold text-neutral-800">Administrative Guard & Audits</p>
                        <p className="text-[10px] text-neutral-500 mt-1 max-w-xs">Displays top-level aggregate database metrics, reviews active store approvals, and controls registration processes with real-time socket dispatches.</p>
                      </div>
                    </div>
                  </div>

                  {/* MOCK SCREENSHOT 4 */}
                  <div className="bg-white rounded-2xl border border-neutral-200 shadow-sm overflow-hidden flex flex-col">
                    <div className="bg-neutral-900 px-4 py-2 flex items-center justify-between text-white shrink-0">
                      <span className="text-[10px] font-mono tracking-wider">📢 SOCKET STREAM SYSTEM LOGS</span>
                      <span className="w-2 h-2 rounded-full bg-yellow-500 animate-pulse" />
                    </div>
                    <div className="bg-neutral-100 p-8 flex flex-col justify-between items-center text-center flex-1 aspect-video">
                      <Terminal className="w-12 h-12 text-neutral-800" />
                      <div>
                        <p className="text-xs font-extrabold text-neutral-800">Transactional Activity Stream</p>
                        <p className="text-[10px] text-neutral-500 mt-1 max-w-xs">A live visual log monitoring REST requests, socket registrations, message acknowledgements, and nodemailer transmission results.</p>
                      </div>
                    </div>
                  </div>

                </div>
              </div>
            )}

            {/* 4. RENDER EXPLORER TAB (DEFAULT) */}
            {activeTab === "explorer" && (
              <div className="max-w-3xl mx-auto bg-white rounded-2xl shadow-sm border border-neutral-200 overflow-hidden flex flex-col min-h-[50vh]">
                
                {/* ACTIVE FILE HEADER */}
                <div className="bg-neutral-900/5 px-4 py-3 border-b border-neutral-200 flex items-center justify-between text-xs shrink-0 font-mono text-neutral-600">
                  <div className="flex items-center gap-2">
                    <FileText className="w-4 h-4 text-blue-600" />
                    <span>{selectedFile}</span>
                  </div>
                  <span className="bg-blue-100 text-blue-800 text-[10px] font-bold px-2 py-0.5 rounded uppercase font-sans">
                    Read-Only Repo View
                  </span>
                </div>

                {/* FILE PREVIEW CONTENT */}
                <div className="p-6 overflow-y-auto leading-relaxed text-sm text-neutral-700 flex-1 font-sans">
                  
                  {/* A. ROOT README */}
                  {selectedFile === "README.md" && (
                    <div className="space-y-4">
                      <h1 className="text-xl font-bold text-neutral-900 border-b pb-2">MultiMart – Multi-Vendor Marketplace</h1>
                      <p>MultiMart is an academic full-stack prototype designed to represent modern production e-commerce architectures.</p>
                      
                      <h3 className="font-bold text-neutral-900 mt-4">📂 Standard Distribution Layout</h3>
                      <pre className="bg-neutral-50 p-4 rounded-lg border text-xs font-mono text-neutral-600 overflow-x-auto">
{`multimart/
├── frontend/                     # React + Vite client application codebase
│   ├── src/                      # Component views, types, and logic hooks
│   └── package.json              # Frontend library specifications
├── backend/                      # Node.js + Express server application
│   └── server.ts                 # Main Express server & WebSocket registry
├── database/                     # Active data layer of the marketplace
│   ├── db.ts                     # In-memory database controller
│   └── data.json                 # Persistent JSON database cache
├── docs/                         # Submission documentation and presentation materials
│   ├── Mini_Project_Report.pdf   # Academic/technical evaluation report
│   ├── PPT.pdf                   # Slide deck for project defense
│   └── Screenshots/              # Visual interface capture portfolio
├── README.md                     # Central project roadmap and manual
└── .gitignore                    # Environment filter declarations`}
                      </pre>
                      <p className="text-xs text-neutral-500 italic mt-3">This file structure is fully generated and accessible at the root of your project workspace directory.</p>
                    </div>
                  )}

                  {/* B. FRONTEND README */}
                  {selectedFile === "frontend-readme" && (
                    <div className="space-y-4">
                      <h1 className="text-xl font-bold text-neutral-900 border-b pb-2">MultiMart Frontend Client</h1>
                      <p>This workspace folder contains the React-Vite visual interface files designed using component isolation principles.</p>
                      <h3 className="font-bold text-neutral-900">Key Components</h3>
                      <ul className="list-disc list-inside space-y-1 pl-2">
                        <li><strong>CustomerPortal.tsx:</strong> Manages buyer views, real-time filters, and search suggestions.</li>
                        <li><strong>VendorPortal.tsx:</strong> Manages merchant dashboards, stock trackers, and GMV indicators.</li>
                        <li><strong>AdminPortal.tsx:</strong> Manages overall system metrics and merchant approvals.</li>
                      </ul>
                    </div>
                  )}

                  {/* C. BACKEND README */}
                  {selectedFile === "backend-readme" && (
                    <div className="space-y-4">
                      <h1 className="text-xl font-bold text-neutral-900 border-b pb-2">MultiMart Backend Core</h1>
                      <p>Built with Java 17 and Spring Boot 3.x utilizing Spring Security and JWT. This server exposes secure REST endpoints and manages role memberships.</p>
                      <h3 className="font-bold text-neutral-900">JWT Filter Lifecycle</h3>
                      <div className="bg-neutral-50 p-4 rounded-xl border font-mono text-xs text-neutral-600">
                        <p>1. [REQ] Client attaches Bearer JWT token in Authorization header.</p>
                        <p>2. [AUTH] JwtAuthenticationFilter extracts and validates claims against secret keys.</p>
                        <p>3. [CONTEXT] AuthenticationToken is loaded into SecurityContextHolder for controller execution.</p>
                      </div>
                    </div>
                  )}

                  {/* D. DATABASE README */}
                  {selectedFile === "database-readme" && (
                    <div className="space-y-4">
                      <h1 className="text-xl font-bold text-neutral-900 border-b pb-2">MultiMart Database Schema</h1>
                      <p>Relies on a highly normalized MySQL 8.0 relational schema with foreign key cascades, unique constraints, and category indexing.</p>
                      <h3 className="font-bold text-neutral-900">Entity Relationships</h3>
                      <div className="relative border-l pl-4 border-emerald-500 space-y-2 py-1 text-xs">
                        <p><strong>1. Users to Stores:</strong> One-To-One mapping linking approved vendors to active store domains.</p>
                        <p><strong>2. Stores to Products:</strong> One-To-Many cascade relationship mapping item inventories under active merchant spaces.</p>
                        <p><strong>3. Orders & Items:</strong> One-To-Many relationship distributing multiple product lines under single invoice records.</p>
                      </div>
                    </div>
                  )}

                  {/* E. .GITIGNORE */}
                  {selectedFile === "gitignore" && (
                    <div className="space-y-4">
                      <h1 className="text-xl font-bold text-neutral-900 border-b pb-2">Project .gitignore Configuration</h1>
                      <p>Declares standard workspace rules to prevent bloating git repositories with cache directories, log files, or development packages.</p>
                      <pre className="bg-neutral-50 p-4 rounded-lg border text-xs font-mono text-neutral-600 overflow-x-auto">
{`# Dependency directory
node_modules/

# Production build outcomes
dist/

# Local configuration files
.env
.env.local

# Server crash/debug logs
npm-debug.log*
yarn-debug.log*`}
                      </pre>
                    </div>
                  )}

                  {/* F. FALLBACK FOR PDF/PPT DUMMIES IN EXPLORER */}
                  {selectedFile === "report" && (
                    <div className="flex flex-col items-center justify-center text-center py-12 space-y-4">
                      <FileText className="w-16 h-16 text-red-500 animate-pulse" />
                      <div>
                        <h2 className="text-base font-bold text-neutral-900">Academic Project Report Model</h2>
                        <p className="text-xs text-neutral-500 max-w-sm mt-1">This represents the compiled PDF format of your project defense. Click the tab above to read the full report inside our interactive document viewer!</p>
                      </div>
                      <button 
                        onClick={() => setActiveTab("report")}
                        className="cursor-pointer bg-blue-600 text-white text-xs font-bold px-4 py-2 rounded-xl hover:bg-blue-700 transition-all flex items-center gap-1"
                      >
                        <Eye className="w-4 h-4" /> Open Report Viewer
                      </button>
                    </div>
                  )}

                  {selectedFile === "slides" && (
                    <div className="flex flex-col items-center justify-center text-center py-12 space-y-4">
                      <Presentation className="w-16 h-16 text-amber-500 animate-pulse" />
                      <div>
                        <h2 className="text-base font-bold text-neutral-900">Academic Presentation Slides Deck</h2>
                        <p className="text-xs text-neutral-500 max-w-sm mt-1">This represents the slide presentation material. Click the tab above to present the interactive slides directly inside our visual browser mode!</p>
                      </div>
                      <button 
                        onClick={() => setActiveTab("slides")}
                        className="cursor-pointer bg-blue-600 text-white text-xs font-bold px-4 py-2 rounded-xl hover:bg-blue-700 transition-all flex items-center gap-1"
                      >
                        <Play className="w-4 h-4" /> Present Slide Deck
                      </button>
                    </div>
                  )}

                  {selectedFile === "screenshots" && (
                    <div className="flex flex-col items-center justify-center text-center py-12 space-y-4">
                      <ImageIcon className="w-16 h-16 text-blue-500 animate-pulse" />
                      <div>
                        <h2 className="text-base font-bold text-neutral-900">System Screenshots Portfolio</h2>
                        <p className="text-xs text-neutral-500 max-w-sm mt-1">This references the screenshots directory. Click the tab above to explore high-fidelity mock interfaces annotated with core system operations!</p>
                      </div>
                      <button 
                        onClick={() => setActiveTab("screenshots")}
                        className="cursor-pointer bg-blue-600 text-white text-xs font-bold px-4 py-2 rounded-xl hover:bg-blue-700 transition-all flex items-center gap-1"
                      >
                        <Eye className="w-4 h-4" /> View Screenshots Gallery
                      </button>
                    </div>
                  )}

                </div>
              </div>
            )}

          </div>

        </div>

      </div>
    </div>
  );
}
