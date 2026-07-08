import React, { useState } from 'react';
import { FileText, Cpu, Server, FileEdit, Check, ArrowUpRight, HelpCircle, AlertCircle, Loader2, Mail } from 'lucide-react';
import { createGoogleDoc } from '../lib/workspace';
import { sendEmail } from '../lib/gmail';

interface DocumentGeneratorProps {
  accessToken: string | null;
  subfolderIds: Record<string, string>;
  savedOutputs: Record<string, string>;
  onSuccess: (fileName: string, link: string) => void;
}

export default function DocumentGenerator({
  accessToken,
  subfolderIds,
  savedOutputs,
  onSuccess
}: DocumentGeneratorProps) {
  const [activeForm, setActiveForm] = useState<string>('pc_audit');
  const [loading, setLoading] = useState<boolean>(false);
  const [sendingEmail, setSendingEmail] = useState<boolean>(false);
  const [statusMsg, setStatusMsg] = useState<string>('');

  // 1. PC Specs Audit Form States
  const [pcAudit, setPcAudit] = useState({
    cpu: 'Intel Core i7-12700H',
    ram: '16',
    storage: '512GB NVMe SSD',
    os: 'Windows 11 Home (Build 22631)',
    gpu: 'NVIDIA GeForce RTX 3060 Laptop',
    isp: 'Fiber Gigabit Broadband',
    latency: '12',
    comments: 'All components checked. Drivers updated in Device Manager. PC is fully responsive and ready for local development (VS Code, Python, Node.js installed).'
  });

  // 2. Udemy Notes Form States
  const [udemyNotes, setUdemyNotes] = useState({
    section: 'Section 1: Introduction to Web Development & Environment Setup',
    hours: '1.5',
    concepts: 'Understanding client-server architectures, web requests, IP routing basics, and compiling basic HTML structural code.',
    practice: 'Created first test HTML file on local machine using VS Code, opened via Chrome. Practiced basic heading (h1-h6) and paragraph (p) tags.',
    struggles: 'Familiarizing with VS Code keyboard shortcuts. Resolved by saving a cheatsheet PDF.'
  });

  // 3. Daily Summary Form States
  const [dailySummary, setDailySummary] = useState({
    completed: '- Created professional email and updated LinkedIn headline.\n- Synced local workspace with GitHub.\n- Performed hardware and OS diagnostics (PC Audit).\n- Ran diagnostics with networking utilities.',
    struggles: '- Resolving terminal command PATH warnings during Node.js installation.\n- Solved by restarting VS Code to refresh environment variables.',
    learned: '- The volatile speed profile of RAM versus persistent NAND SSD storage.\n- How DNS translates human domains into route-ready IP addresses.',
    help: '- None today! Peter\'s kick-off roadmap is clear and straightforward.',
    tomorrow: '- Day 2 components overview (Device Manager investigation).\n- Starting troubleshooting slow PCs.'
  });

  const handleCreateDocument = async (type: string) => {
    if (!accessToken) {
      alert('Please connect your Google Account first using the sign-in button at the top!');
      return;
    }

    const folderId = subfolderIds['03_IT_Support_Notes'] || subfolderIds['01_CV_and_LinkedIn'];
    if (!folderId) {
      alert('Please sync and generate the IT Career Pivot folder structure first in the Google Drive Hub!');
      return;
    }

    let docName = '';
    let docContent = '';

    if (type === 'pc_audit') {
      docName = 'Day 1 - My PC Audit';
      docContent = `IT CAREER KICK-OFF ROADMAP
DAY 1 - HARDWARE & SYSTEM PERFORMANCE AUDIT
Prepared by: Shane Smith
Prepared for: Peter Dreyer
Date: ${new Date().toLocaleDateString()}
--------------------------------------------------

1. SYSTEM COMPONENT RUNTIME SPECIFICATIONS
- Central Processing Unit (CPU): ${pcAudit.cpu}
- System Memory (RAM): ${pcAudit.ram} GB
- Hard Drive Storage Type: ${pcAudit.storage}
- Installed OS: ${pcAudit.os}
- Graphics Processor (GPU): ${pcAudit.gpu}

2. NETWORK CONNECTIVITY & METRICS
- Local ISP Partner: ${pcAudit.isp}
- Average Gateway Latency: ${pcAudit.latency} ms

3. PC HARDWARE & SOFTWARE READINESS REMARKS
${pcAudit.comments}

--------------------------------------------------
File compiled and synced dynamically from Shane's Workspace App.`;
    } else if (type === 'network_cmds') {
      docName = 'Day 1 - Basic Network Commands';
      
      const ipconfigOut = savedOutputs['ipconfig'] || 'Command not executed. No logs saved.';
      const pingOut = savedOutputs['ping'] || 'Command not executed. No logs saved.';
      const tracertOut = savedOutputs['tracert'] || 'Command not executed. No logs saved.';
      const nslookupOut = savedOutputs['nslookup'] || 'Command not executed. No logs saved.';

      docContent = `IT CAREER KICK-OFF ROADMAP
DAY 1 - NETWORKING DIAGNOSTICS LOGS & THEORY
Prepared by: Shane Smith
Prepared for: Peter Dreyer
Date: ${new Date().toLocaleDateString()}
--------------------------------------------------

This document serves as proof of execution for basic networking commands in Shane's IT study path.

1. UTILITY: ipconfig
- Purpose: Inspect current IP parameters.
- Explanation: Helps locate the primary local IP address, subnetmask, and gateway router.
- Diagnostics Executed Logs:
${ipconfigOut}

--------------------------------------------------
2. UTILITY: ping google.com
- Purpose: Test destination host latency and reachability.
- Explanation: Measures ICMP reply latency to check network quality and drops.
- Diagnostics Executed Logs:
${pingOut}

--------------------------------------------------
3. UTILITY: tracert google.com
- Purpose: Trace packethop pathing to remote targets.
- Explanation: Tracks routers on route to locate network bottlenecks.
- Diagnostics Executed Logs:
${tracertOut}

--------------------------------------------------
4. UTILITY: nslookup google.com
- Purpose: Validate DNS naming conversion.
- Explanation: Checks if DNS servers resolve domain titles to IP addresses.
- Diagnostics Executed Logs:
${nslookupOut}

--------------------------------------------------
File compiled and synced dynamically from Shane's Workspace App.`;
    } else if (type === 'udemy_notes') {
      docName = 'Day 1 - Udemy Course Notes';
      docContent = `IT CAREER KICK-OFF ROADMAP
DAY 1 - UDEMY CLASS NOTES & PROGRESS REPORT
Prepared by: Shane Smith
Prepared for: Peter Dreyer
Date: ${new Date().toLocaleDateString()}
--------------------------------------------------

COURSE: The Complete Full-Stack Web Development Bootcamp
SECTION: ${udemyNotes.section}
HOURS LOGGED: ${udemyNotes.hours} hours

1. CONCEPTS ACQUIRED
${udemyNotes.concepts}

2. PRACTICAL EXPERIMENTATION & PROJECTS COMPLETED
${udemyNotes.practice}

3. STRUGGLES ENCOUNTERED & SOLUTIONS IMPLEMENTED
${udemyNotes.struggles}

--------------------------------------------------
File compiled and synced dynamically from Shane's Workspace App.`;
    } else if (type === 'daily_summary') {
      docName = 'Day 1 Summary';
      docContent = `IT CAREER KICK-OFF ROADMAP
DAY 1 SUMMARY PROGRESS REPORT
Prepared by: Shane Smith
Prepared for: Peter Dreyer
Date: ${new Date().toLocaleDateString()}
--------------------------------------------------

Shane Smith's Daily Progress Log:

A. TODAY I COMPLETED:
${dailySummary.completed}

B. WHAT I STRUGGLED WITH:
${dailySummary.struggles}

C. WHAT I LEARNED:
${dailySummary.learned}

D. WHAT I NEED HELP WITH:
${dailySummary.help}

E. TOMORROW I WILL:
${dailySummary.tomorrow}

--------------------------------------------------
Report drafted and synced dynamically from Shane's Workspace App.`;
    }

    // MANDATORY USER CONFIRMATION before writing/modifying Google Drive data!
    const confirmMsg = `Are you sure you want to create a new Google Doc named "${docName}" inside the "03_IT_Support_Notes" folder on your Google Drive? This will add a live document to your cloud files.`;
    if (!window.confirm(confirmMsg)) {
      return;
    }

    setLoading(true);
    setStatusMsg('Generating Doc in Google Drive...');
    try {
      const docId = await createGoogleDoc(accessToken, docName, docContent, folderId);
      const docUrl = `https://docs.google.com/document/d/${docId}/edit`;
      setStatusMsg(`Successfully created!`);
      onSuccess(docName, docUrl);
    } catch (err: any) {
      console.error(err);
      alert(`Error creating Google Doc: ${err.message || err}`);
      setStatusMsg('Failed to create document.');
    } finally {
      setLoading(false);
    }
  };

  const handleEmailCoach = async () => {
    if (!accessToken) {
      alert('Please connect your Google Account first using the sign-in button at the top!');
      return;
    }

    if (!window.confirm("Are you sure you want to email your Daily Summary to Coach Peter Dreyer?")) {
      return;
    }

    setSendingEmail(true);
    setStatusMsg('Sending email...');

    const docContent = `IT CAREER KICK-OFF ROADMAP
DAY 1 SUMMARY PROGRESS REPORT
Prepared by: Shane Smith
Prepared for: Peter Dreyer
Date: ${new Date().toLocaleDateString()}
--------------------------------------------------

Shane Smith's Daily Progress Log:

A. TODAY I COMPLETED:
${dailySummary.completed}

B. WHAT I STRUGGLED WITH:
${dailySummary.struggles}

C. WHAT I LEARNED:
${dailySummary.learned}

D. WHAT I NEED HELP WITH:
${dailySummary.help}

E. TOMORROW I WILL:
${dailySummary.tomorrow}

--------------------------------------------------
Report drafted and synced dynamically from Shane's Workspace App.`;

    try {
      // In a real application, the coach email might be configured dynamically
      await sendEmail(accessToken, 'it.shane666@gmail.com', 'Shane Smith - Day 1 Summary Progress Report', docContent);
      setStatusMsg('Email sent to Coach successfully!');
    } catch (err: any) {
      console.error(err);
      alert(`Error sending email: ${err.message || err}`);
      setStatusMsg('Failed to send email.');
    } finally {
      setSendingEmail(false);
    }
  };

  return (
    <div className="bg-elegant-panel border border-elegant-border rounded-xl overflow-hidden shadow-none">
      <div className="bg-[#0c0c0e] px-6 py-4 border-b border-elegant-border flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <FileText className="w-5 h-5 text-elegant-accent" />
          <h3 className="font-semibold text-elegant-text-main">Study Deliverable Generator</h3>
        </div>
        <div className="text-xs bg-elegant-card text-elegant-accent font-medium px-2.5 py-1 rounded-full flex items-center gap-1.5 border border-elegant-border">
          <Check className="w-3.5 h-3.5" />
          <span>Saves Directly to Google Drive</span>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row min-h-[420px]">
        {/* Navigation Sidebar */}
        <div className="lg:w-1/4 bg-elegant-bg/30 p-4 border-r border-elegant-border space-y-1">
          <button
            onClick={() => { setActiveForm('pc_audit'); setStatusMsg(''); }}
            className={`w-full text-left px-4 py-3 rounded-lg text-xs font-semibold tracking-wide transition-all flex items-center gap-3 border ${
              activeForm === 'pc_audit'
                ? 'bg-elegant-card border-elegant-border text-elegant-accent shadow-sm'
                : 'bg-transparent border-transparent text-elegant-text-sub hover:bg-elegant-card/40 hover:text-elegant-text-main'
            }`}
          >
            <Cpu className="w-4 h-4" />
            <span>Day 1 - My PC Audit</span>
          </button>

          <button
            onClick={() => { setActiveForm('network_cmds'); setStatusMsg(''); }}
            className={`w-full text-left px-4 py-3 rounded-lg text-xs font-semibold tracking-wide transition-all flex items-center gap-3 border ${
              activeForm === 'network_cmds'
                ? 'bg-elegant-card border-elegant-border text-elegant-accent shadow-sm'
                : 'bg-transparent border-transparent text-elegant-text-sub hover:bg-elegant-card/40 hover:text-elegant-text-main'
            }`}
          >
            <Server className="w-4 h-4" />
            <span>Day 1 - Network Cmds</span>
          </button>

          <button
            onClick={() => { setActiveForm('udemy_notes'); setStatusMsg(''); }}
            className={`w-full text-left px-4 py-3 rounded-lg text-xs font-semibold tracking-wide transition-all flex items-center gap-3 border ${
              activeForm === 'udemy_notes'
                ? 'bg-elegant-card border-elegant-border text-elegant-accent shadow-sm'
                : 'bg-transparent border-transparent text-elegant-text-sub hover:bg-elegant-card/40 hover:text-elegant-text-main'
            }`}
          >
            <FileEdit className="w-4 h-4" />
            <span>Day 1 - Udemy Notes</span>
          </button>

          <button
            onClick={() => { setActiveForm('daily_summary'); setStatusMsg(''); }}
            className={`w-full text-left px-4 py-3 rounded-lg text-xs font-semibold tracking-wide transition-all flex items-center gap-3 border ${
              activeForm === 'daily_summary'
                ? 'bg-elegant-card border-elegant-border text-elegant-accent shadow-sm'
                : 'bg-transparent border-transparent text-elegant-text-sub hover:bg-elegant-card/40 hover:text-elegant-text-main'
            }`}
          >
            <FileText className="w-4 h-4" />
            <span>Day 1 - Daily Summary</span>
          </button>

          <div className="mt-8 p-3 bg-elegant-card/40 rounded-lg border border-elegant-border text-xs text-elegant-text-sub space-y-1">
            <div className="flex items-center gap-1 font-semibold text-elegant-accent">
              <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
              <span>Workspace Rule</span>
            </div>
            <p className="leading-relaxed">Creating docs always requests confirmation first to safeguard files.</p>
          </div>
        </div>

        {/* Active Form */}
        <div className="lg:w-3/4 p-6 flex flex-col justify-between">
          <div className="space-y-4">
            {activeForm === 'pc_audit' && (
              <div className="space-y-4">
                <div className="border-b border-elegant-border-subtle pb-2">
                  <h4 className="font-semibold text-elegant-text-main text-base">PC Hardware & Performance Audit</h4>
                  <p className="text-xs text-elegant-text-sub">Document CPU cores, RAM size, storage specs, and network performance indicators.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-elegant-text-sub mb-1">Central Processor (CPU)</label>
                    <input
                      type="text"
                      className="w-full text-xs border border-elegant-border rounded-lg px-3 py-2 bg-elegant-bg text-elegant-text-main focus:bg-elegant-surface focus:border-elegant-accent outline-none transition-colors"
                      value={pcAudit.cpu}
                      onChange={(e) => setPcAudit({ ...pcAudit, cpu: e.target.value })}
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-elegant-text-sub mb-1">System Memory (RAM GB)</label>
                    <input
                      type="number"
                      className="w-full text-xs border border-elegant-border rounded-lg px-3 py-2 bg-elegant-bg text-elegant-text-main focus:bg-elegant-surface focus:border-elegant-accent outline-none transition-colors"
                      value={pcAudit.ram}
                      onChange={(e) => setPcAudit({ ...pcAudit, ram: e.target.value })}
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-elegant-text-sub mb-1">Storage Drive specs (e.g. SSD/HDD)</label>
                    <input
                      type="text"
                      className="w-full text-xs border border-elegant-border rounded-lg px-3 py-2 bg-elegant-bg text-elegant-text-main focus:bg-elegant-surface focus:border-elegant-accent outline-none transition-colors"
                      value={pcAudit.storage}
                      onChange={(e) => setPcAudit({ ...pcAudit, storage: e.target.value })}
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-elegant-text-sub mb-1">OS Platform & Version</label>
                    <input
                      type="text"
                      className="w-full text-xs border border-elegant-border rounded-lg px-3 py-2 bg-elegant-bg text-elegant-text-main focus:bg-elegant-surface focus:border-elegant-accent outline-none transition-colors"
                      value={pcAudit.os}
                      onChange={(e) => setPcAudit({ ...pcAudit, os: e.target.value })}
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-elegant-text-sub mb-1">Graphics Card (GPU)</label>
                    <input
                      type="text"
                      className="w-full text-xs border border-elegant-border rounded-lg px-3 py-2 bg-elegant-bg text-elegant-text-main focus:bg-elegant-surface focus:border-elegant-accent outline-none transition-colors"
                      value={pcAudit.gpu}
                      onChange={(e) => setPcAudit({ ...pcAudit, gpu: e.target.value })}
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-elegant-text-sub mb-1">ISP / Speed (Mbps)</label>
                    <input
                      type="text"
                      className="w-full text-xs border border-elegant-border rounded-lg px-3 py-2 bg-elegant-bg text-elegant-text-main focus:bg-elegant-surface focus:border-elegant-accent outline-none transition-colors"
                      value={pcAudit.isp}
                      onChange={(e) => setPcAudit({ ...pcAudit, isp: e.target.value })}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-elegant-text-sub mb-1">Readiness Evaluation Comments</label>
                  <textarea
                    rows={3}
                    className="w-full text-xs border border-elegant-border rounded-lg px-3 py-2 bg-elegant-bg text-elegant-text-main focus:bg-elegant-surface focus:border-elegant-accent outline-none transition-colors resize-none leading-relaxed"
                    value={pcAudit.comments}
                    onChange={(e) => setPcAudit({ ...pcAudit, comments: e.target.value })}
                  />
                </div>
              </div>
            )}

            {activeForm === 'network_cmds' && (
              <div className="space-y-4">
                <div className="border-b border-elegant-border-subtle pb-2">
                  <h4 className="font-semibold text-elegant-text-main text-base">Network Commands Log Integration</h4>
                  <p className="text-xs text-elegant-text-sub">Packs the simulated diagnostics logs directly from the terminal console sandbox below.</p>
                </div>

                <div className="p-4 bg-elegant-card/50 rounded-lg border border-elegant-border space-y-3">
                  <span className="text-xs text-elegant-text-sub font-semibold uppercase block tracking-wider">Status of Diagnostic Buffers:</span>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="flex items-center gap-2">
                      <span className={`w-2.5 h-2.5 rounded-full ${savedOutputs['ipconfig'] ? 'bg-elegant-accent border border-elegant-accent/50' : 'bg-[#1e1e24] border border-elegant-border'}`}></span>
                      <span className="font-mono text-elegant-text-main">ipconfig: {savedOutputs['ipconfig'] ? 'Ready' : 'Not Run'}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`w-2.5 h-2.5 rounded-full ${savedOutputs['ping'] ? 'bg-elegant-accent border border-elegant-accent/50' : 'bg-[#1e1e24] border border-elegant-border'}`}></span>
                      <span className="font-mono text-elegant-text-main">ping: {savedOutputs['ping'] ? 'Ready' : 'Not Run'}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`w-2.5 h-2.5 rounded-full ${savedOutputs['tracert'] ? 'bg-elegant-accent border border-elegant-accent/50' : 'bg-[#1e1e24] border border-elegant-border'}`}></span>
                      <span className="font-mono text-elegant-text-main">tracert: {savedOutputs['tracert'] ? 'Ready' : 'Not Run'}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`w-2.5 h-2.5 rounded-full ${savedOutputs['nslookup'] ? 'bg-elegant-accent border border-elegant-accent/50' : 'bg-[#1e1e24] border border-elegant-border'}`}></span>
                      <span className="font-mono text-elegant-text-main">nslookup: {savedOutputs['nslookup'] ? 'Ready' : 'Not Run'}</span>
                    </div>
                  </div>

                  {(!savedOutputs['ipconfig'] || !savedOutputs['ping']) && (
                    <div className="flex items-center gap-2 text-xs text-elegant-text-sub bg-elegant-card/40 p-2.5 rounded border border-elegant-border mt-2">
                      <HelpCircle className="w-4 h-4 text-elegant-accent flex-shrink-0" />
                      <span>Note: Execute the diagnostic tests first inside the terminal box below to include full logs!</span>
                    </div>
                  )}
                </div>

                <p className="text-xs text-elegant-text-sub leading-relaxed">
                  Upon clicking "Generate Google Doc", this module will assemble all active CLI test readouts, explaining their IT purpose simply so Coach Peter Dreyer can check your progress.
                </p>
              </div>
            )}

            {activeForm === 'udemy_notes' && (
              <div className="space-y-4">
                <div className="border-b border-elegant-border-subtle pb-2">
                  <h4 className="font-semibold text-elegant-text-main text-base">Udemy Bootcamp Class Notes</h4>
                  <p className="text-xs text-elegant-text-sub">Document HTML lessons watched and basic code blocks created today.</p>
                </div>

                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-semibold text-elegant-text-sub mb-1">Bootcamp Current Section</label>
                    <input
                      type="text"
                      className="w-full text-xs border border-elegant-border rounded-lg px-3 py-2 bg-elegant-bg text-elegant-text-main focus:bg-elegant-surface focus:border-elegant-accent outline-none transition-colors"
                      value={udemyNotes.section}
                      onChange={(e) => setUdemyNotes({ ...udemyNotes, section: e.target.value })}
                    />
                  </div>

                  <div className="grid grid-cols-3 gap-4">
                    <div className="col-span-1">
                      <label className="block text-xs font-semibold text-elegant-text-sub mb-1">Hours Logged</label>
                      <input
                        type="text"
                        className="w-full text-xs border border-elegant-border rounded-lg px-3 py-2 bg-elegant-bg text-elegant-text-main focus:bg-elegant-surface focus:border-elegant-accent outline-none transition-colors"
                        value={udemyNotes.hours}
                        onChange={(e) => setUdemyNotes({ ...udemyNotes, hours: e.target.value })}
                      />
                    </div>
                    <div className="col-span-2">
                      <label className="block text-xs font-semibold text-elegant-text-sub mb-1">Key Concepts Covered</label>
                      <input
                        type="text"
                        className="w-full text-xs border border-elegant-border rounded-lg px-3 py-2 bg-elegant-bg text-elegant-text-main focus:bg-elegant-surface focus:border-elegant-accent outline-none transition-colors"
                        value={udemyNotes.concepts}
                        onChange={(e) => setUdemyNotes({ ...udemyNotes, concepts: e.target.value })}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-elegant-text-sub mb-1">Hands-On Practice / Web Pages Built</label>
                    <textarea
                      rows={2}
                      className="w-full text-xs border border-elegant-border rounded-lg px-3 py-2 bg-elegant-bg text-elegant-text-main focus:bg-elegant-surface focus:border-elegant-accent outline-none transition-colors resize-none"
                      value={udemyNotes.practice}
                      onChange={(e) => setUdemyNotes({ ...udemyNotes, practice: e.target.value })}
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-elegant-text-sub mb-1">Roadblocks & Resolutions</label>
                    <input
                      type="text"
                      className="w-full text-xs border border-elegant-border rounded-lg px-3 py-2 bg-elegant-bg text-elegant-text-main focus:bg-elegant-surface focus:border-elegant-accent outline-none transition-colors"
                      value={udemyNotes.struggles}
                      onChange={(e) => setUdemyNotes({ ...udemyNotes, struggles: e.target.value })}
                    />
                  </div>
                </div>
              </div>
            )}

            {activeForm === 'daily_summary' && (
              <div className="space-y-4">
                <div className="border-b border-elegant-border-subtle pb-2">
                  <h4 className="font-semibold text-elegant-text-main text-base">Day 1 Career Progress Report</h4>
                  <p className="text-xs text-elegant-text-sub">Draft the daily check-in report to coordinate with Coach Peter Dreyer.</p>
                </div>

                <div className="space-y-3 max-h-[260px] overflow-y-auto pr-1">
                  <div>
                    <label className="block text-xs font-semibold text-elegant-text-sub mb-1">Today I Completed</label>
                    <textarea
                      rows={2}
                      className="w-full text-xs border border-elegant-border rounded-lg px-3 py-2 bg-elegant-bg text-elegant-text-main focus:bg-elegant-surface focus:border-elegant-accent outline-none transition-colors"
                      value={dailySummary.completed}
                      onChange={(e) => setDailySummary({ ...dailySummary, completed: e.target.value })}
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-elegant-text-sub mb-1">What I Struggled With</label>
                    <textarea
                      rows={2}
                      className="w-full text-xs border border-elegant-border rounded-lg px-3 py-2 bg-elegant-bg text-elegant-text-main focus:bg-elegant-surface focus:border-elegant-accent outline-none transition-colors"
                      value={dailySummary.struggles}
                      onChange={(e) => setDailySummary({ ...dailySummary, struggles: e.target.value })}
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-elegant-text-sub mb-1">What I Learned</label>
                    <textarea
                      rows={2}
                      className="w-full text-xs border border-elegant-border rounded-lg px-3 py-2 bg-elegant-bg text-elegant-text-main focus:bg-elegant-surface focus:border-elegant-accent outline-none transition-colors"
                      value={dailySummary.learned}
                      onChange={(e) => setDailySummary({ ...dailySummary, learned: e.target.value })}
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-elegant-text-sub mb-1">What I Need Help With</label>
                    <input
                      type="text"
                      className="w-full text-xs border border-elegant-border rounded-lg px-3 py-2 bg-elegant-bg text-elegant-text-main focus:bg-elegant-surface focus:border-elegant-accent outline-none transition-colors"
                      value={dailySummary.help}
                      onChange={(e) => setDailySummary({ ...dailySummary, help: e.target.value })}
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-elegant-text-sub mb-1">Tomorrow I Will</label>
                    <textarea
                      rows={2}
                      className="w-full text-xs border border-elegant-border rounded-lg px-3 py-2 bg-elegant-bg text-elegant-text-main focus:bg-elegant-surface focus:border-elegant-accent outline-none transition-colors"
                      value={dailySummary.tomorrow}
                      onChange={(e) => setDailySummary({ ...dailySummary, tomorrow: e.target.value })}
                    />
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mt-6 pt-4 border-t border-elegant-border-subtle">
            <span className="text-xs text-elegant-text-sub">
              {statusMsg && <span className="font-semibold text-elegant-accent">{statusMsg}</span>}
            </span>

            <div className="flex items-center gap-3 w-full sm:w-auto">
              {activeForm === 'daily_summary' && (
                <button
                  onClick={handleEmailCoach}
                  disabled={sendingEmail}
                  className="w-full sm:w-auto px-5 py-2.5 bg-indigo-900/40 hover:bg-indigo-800/60 text-indigo-300 border border-indigo-500/30 rounded-lg font-bold text-xs tracking-wide transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {sendingEmail ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Sending...</span>
                    </>
                  ) : (
                    <>
                      <Mail className="w-4 h-4" />
                      <span>Email to Coach</span>
                    </>
                  )}
                </button>
              )}
              
              <button
                onClick={() => handleCreateDocument(activeForm)}
                disabled={loading}
                className="w-full sm:w-auto px-5 py-2.5 bg-elegant-accent hover:bg-elegant-accent-hover text-elegant-bg rounded-lg font-bold text-xs tracking-wide transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Generating Google Doc...</span>
                  </>
                ) : (
                  <>
                    <ArrowUpRight className="w-4 h-4" />
                    <span>Generate Google Doc</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
