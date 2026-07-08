/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import {
  BookOpen,
  CheckSquare,
  Terminal as TerminalIcon,
  FileText,
  FolderOpen,
  Award,
  LogOut,
  User as UserIcon,
  CheckCircle,
  Clock,
  ExternalLink,
  Info,
  Calendar,
  AlertCircle,
  ChevronRight,
  Database
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { User } from 'firebase/auth';

// Internal module imports
import { initAuth, googleSignIn, logout } from './lib/auth';
import { setupFolderStructure, getFullWorkspaceTree, FolderNode } from './lib/workspace';
import { exportToGoogleSheets } from './lib/sheets';
import { syncScheduleToCalendar } from './lib/calendar';
import {
  INITIAL_CHECKLIST,
  DAY1_SCHEDULE,
  DAY_INSTRUCTIONS,
  UDEMY_RULES,
  PETER_QUESTIONS,
  ChecklistItem
} from './data/planData';

import CommandRunner from './components/CommandRunner';
import DocumentGenerator from './components/DocumentGenerator';
import DriveBrowser from './components/DriveBrowser';
import ContactsBrowser from './components/ContactsBrowser';
import PickerBrowser from './components/PickerBrowser';
import { Users, FileUp } from 'lucide-react';

export default function App() {
  // Auth state
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [needsAuth, setNeedsAuth] = useState<boolean>(true);
  const [authLoading, setAuthLoading] = useState<boolean>(true);

  // App UI tabs: 'checklist' | 'sandbox' | 'writer' | 'drive' | 'review' | 'curriculum'
  const [activeTab, setActiveTab] = useState<string>('checklist');

  // Interactive Checklist states (persisted locally)
  const [checklist, setChecklist] = useState<ChecklistItem[]>([]);
  
  // Google Sheets sync state
  const [isSyncingSheets, setIsSyncingSheets] = useState(false);
  const [sheetUrl, setSheetUrl] = useState<string | null>(null);

  // Google Calendar sync state
  const [isSyncingCalendar, setIsSyncingCalendar] = useState(false);
  const [calendarMsg, setCalendarMsg] = useState<string | null>(null);

  // Command Terminal simulated outputs buffer (persisted locally)
  const [savedOutputs, setSavedOutputs] = useState<Record<string, string>>({});

  // Google Workspace folder states
  const [rootFolderCreated, setRootFolderCreated] = useState<boolean>(false);
  const [subfolderIds, setSubfolderIds] = useState<Record<string, string>>({});
  const [workspaceTree, setWorkspaceTree] = useState<FolderNode[]>([]);
  const [driveLoading, setDriveLoading] = useState<boolean>(false);
  const [initLoading, setInitLoading] = useState<boolean>(false);
  const [initProgress, setInitProgress] = useState<string>('');

  // QA Quiz states
  const [selectedQA, setSelectedQA] = useState<number | null>(null);

  // Created Docs success notification banner
  const [recentDoc, setRecentDoc] = useState<{ name: string; url: string } | null>(null);

  // Initialize Auth & Local Storage state on Mount
  useEffect(() => {
    // 1. Initialise Checklist from localStorage
    const savedChecklist = localStorage.getItem('shane_study_checklist');
    if (savedChecklist) {
      try {
        setChecklist(JSON.parse(savedChecklist));
      } catch (e) {
        setChecklist(INITIAL_CHECKLIST);
      }
    } else {
      setChecklist(INITIAL_CHECKLIST);
    }

    // 2. Initialise Command outputs
    const savedCmds = localStorage.getItem('shane_saved_commands');
    if (savedCmds) {
      try {
        setSavedOutputs(JSON.parse(savedCmds));
      } catch (e) {}
    }

    // 3. Initialise Google Folder mappings
    const savedFolders = localStorage.getItem('shane_drive_folders');
    if (savedFolders) {
      try {
        const parsed = JSON.parse(savedFolders);
        setSubfolderIds(parsed.subfolders || {});
        setRootFolderCreated(!!parsed.rootId);
      } catch (e) {}
    }

    // 4. Listen to Auth State
    const unsubscribe = initAuth(
      (currentUser, accessToken) => {
        setUser(currentUser);
        setToken(accessToken);
        setNeedsAuth(false);
        setAuthLoading(false);
      },
      () => {
        setUser(null);
        setToken(null);
        setNeedsAuth(true);
        setAuthLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  // Save checklist modifications
  useEffect(() => {
    if (checklist.length > 0) {
      localStorage.setItem('shane_study_checklist', JSON.stringify(checklist));
    }
  }, [checklist]);

  // Load and refresh Google Drive files structure if token is valid
  const loadDriveContents = async (authToken = token) => {
    if (!authToken || !rootFolderCreated) return;
    setDriveLoading(true);
    try {
      const tree = await getFullWorkspaceTree(authToken, 'root', subfolderIds);
      setWorkspaceTree(tree);
    } catch (e) {
      console.error('Error listing Drive contents:', e);
    } finally {
      setDriveLoading(false);
    }
  };

  // Trigger loading drive contents when token or folder configuration shifts
  useEffect(() => {
    if (token && rootFolderCreated) {
      loadDriveContents();
    }
  }, [token, rootFolderCreated]);

  // Authenticate user with Google provider
  const handleGoogleLogin = async () => {
    setAuthLoading(true);
    try {
      const result = await googleSignIn();
      if (result) {
        setToken(result.accessToken);
        setUser(result.user);
        setNeedsAuth(false);
        
        // Scan or check existing folders if any on log in
        if (rootFolderCreated) {
          loadDriveContents(result.accessToken);
        }
      }
    } catch (e) {
      console.error('Sign-in failed:', e);
    } finally {
      setAuthLoading(false);
    }
  };

  // Logout current user
  const handleLogout = async () => {
    try {
      await logout();
      setUser(null);
      setToken(null);
      setNeedsAuth(true);
      setWorkspaceTree([]);
    } catch (e) {
      console.error('Logout error:', e);
    }
  };

  // Generate Career folders in Google Drive
  const handleInitFolderStructure = async () => {
    if (!token) return;
    setInitLoading(true);
    setInitProgress('Contacting Drive API...');
    try {
      const result = await setupFolderStructure(token, (msg) => {
        setInitProgress(msg);
      });
      
      setSubfolderIds(result.subfolders);
      setRootFolderCreated(true);
      
      // Save folder IDs map locally
      localStorage.setItem('shane_drive_folders', JSON.stringify({
        rootId: result.rootId,
        subfolders: result.subfolders
      }));

      // Pull current file lists (which will be empty at first)
      const tree = await getFullWorkspaceTree(token, result.rootId, result.subfolders);
      setWorkspaceTree(tree);

      // Check off the folder structure setup item in checklist
      setChecklist((prev) =>
        prev.map((item) =>
          item.id === 'setup_folders' ? { ...item, status: true } : item
        )
      );
    } catch (e: any) {
      alert(`Initialization failed: ${e.message || e}`);
    } finally {
      setInitLoading(false);
      setInitProgress('');
    }
  };

  // Toggle study checklist items
  const handleToggleChecklist = (id: string) => {
    setChecklist((prev) =>
      prev.map((item) => {
        if (item.id === id) {
          const nextStatus = !item.status;
          return { ...item, status: nextStatus };
        }
        return item;
      })
    );
  };

  // Update task priority
  const handleUpdatePriority = (id: string, priority: 'High' | 'Medium' | 'Low') => {
    setChecklist((prev) =>
      prev.map((item) => {
        if (item.id === id) {
          return { ...item, priority };
        }
        return item;
      })
    );
  };

  const handleSyncToSheets = async () => {
    if (!token) return;
    setIsSyncingSheets(true);
    try {
      const sheetId = await exportToGoogleSheets(token, checklist);
      setSheetUrl(`https://docs.google.com/spreadsheets/d/${sheetId}`);
      
      // Auto-hide the success notification after a few seconds
      setTimeout(() => setSheetUrl(null), 8000);
    } catch (e: any) {
      console.error('Failed to sync to sheets', e);
      alert(e.message || 'Failed to sync to Google Sheets');
    } finally {
      setIsSyncingSheets(false);
    }
  };

  const handleSyncToCalendar = async () => {
    if (!token) return;
    setIsSyncingCalendar(true);
    try {
      const msg = await syncScheduleToCalendar(token);
      setCalendarMsg(msg);
      setTimeout(() => setCalendarMsg(null), 5000);
    } catch (e: any) {
      console.error('Failed to sync calendar', e);
      alert(e.message || 'Failed to sync to Google Calendar');
    } finally {
      setIsSyncingCalendar(false);
    }
  };

  // Save diagnostic terminal buffer
  const handleSaveCommandOutput = (cmdName: string, outputText: string) => {
    const updated = { ...savedOutputs, [cmdName]: outputText };
    setSavedOutputs(updated);
    localStorage.setItem('shane_saved_commands', JSON.stringify(updated));

    // Auto check the network checklist item
    const allRun = ['ipconfig', 'ping', 'tracert', 'nslookup'].every((k) => !!updated[k] || k === cmdName);
    if (allRun) {
      setChecklist((prev) =>
        prev.map((item) =>
          item.id === 'cmd_network' ? { ...item, status: true } : item
        )
      );
    }
  };

  // Document Generator success handler
  const handleDocSuccess = (name: string, url: string) => {
    setRecentDoc({ name, url });
    loadDriveContents();

    // Map Document Generation to checklist completed statuses
    let checklistId = '';
    if (name.includes('PC Audit')) checklistId = 'doc_pc_audit';
    else if (name.includes('Network')) checklistId = 'cmd_network';
    else if (name.includes('Udemy')) checklistId = 'udemy_intro';
    else if (name.includes('Summary')) checklistId = 'summary_day1';

    if (checklistId) {
      setChecklist((prev) =>
        prev.map((item) =>
          item.id === checklistId ? { ...item, status: true } : item
        )
      );
    }
  };

  // Calculated overall task completion
  const completedCount = checklist.filter((item) => item.status).length;
  const progressPercent = checklist.length > 0 ? Math.round((completedCount / checklist.length) * 100) : 0;

  return (
    <div className="min-h-screen bg-elegant-bg text-elegant-text-main font-sans antialiased flex flex-col justify-between selection:bg-elegant-accent/20 selection:text-elegant-accent">
      
      {/* 1. TOP HEADER / HERO BAR */}
      <header className="bg-elegant-surface border-b border-elegant-border sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          
          {/* Logo / Brand */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-elegant-card border border-elegant-border flex items-center justify-center text-elegant-accent shadow-sm">
              <Award className="w-5.5 h-5.5" />
            </div>
            <div>
              <h1 className="font-bold text-elegant-text-main text-xs md:text-sm leading-tight tracking-[2px] uppercase">IT_Career_Pivot_Terminal</h1>
              <p className="text-[10px] text-elegant-text-muted font-mono hidden md:block">Shane Smith & Coach Peter Dreyer • Week 1 • Status: Nominal</p>
            </div>
          </div>

          {/* User Sign-In Action Area */}
          <div className="flex items-center gap-3">
            {authLoading ? (
              <div className="flex items-center gap-2 text-xs text-elegant-text-muted font-medium">
                <div className="w-4 h-4 border-2 border-elegant-accent border-t-transparent rounded-full animate-spin"></div>
                <span>Securing access...</span>
              </div>
            ) : user ? (
              <div className="flex items-center gap-3 bg-elegant-card hover:bg-elegant-card/80 p-1.5 pr-3 rounded-full transition-colors border border-elegant-border">
                {user.photoURL ? (
                  <img src={user.photoURL} alt={user.displayName || 'Profile'} className="w-7 h-7 rounded-full object-cover border border-elegant-border" referrerPolicy="no-referrer" />
                ) : (
                  <div className="w-7 h-7 rounded-full bg-elegant-bg flex items-center justify-center text-elegant-accent border border-elegant-border">
                    <UserIcon className="w-4 h-4" />
                  </div>
                )}
                <div className="text-left hidden sm:block">
                  <p className="text-xs font-semibold text-elegant-text-main leading-none truncate max-w-[120px]">{user.displayName || 'Shane'}</p>
                  <p className="text-[9px] text-emerald-400 font-mono leading-none font-bold">Cloud Sync Active</p>
                </div>
                <button
                  onClick={handleLogout}
                  className="p-1 text-elegant-text-muted hover:text-rose-400 rounded-full transition-colors ml-1"
                  title="Sign out of Google"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <button
                onClick={handleGoogleLogin}
                className="gsi-material-button text-xs font-semibold py-1 px-3 shadow-xs bg-elegant-card border border-elegant-border text-elegant-text-main hover:bg-elegant-surface/60 hover:text-elegant-text-main transition-colors"
              >
                <div className="gsi-material-button-content-wrapper">
                  <div className="gsi-material-button-icon">
                    <svg version="1.1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" style={{ display: 'block' }}>
                      <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"></path>
                      <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"></path>
                      <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"></path>
                      <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"></path>
                    </svg>
                  </div>
                  <span className="gsi-material-button-contents text-elegant-text-main font-mono">Sign in with Google</span>
                </div>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* 2. SUB-BANNER PROGRESS TRACKER */}
      <section className="bg-[#0e0e10] border-b border-elegant-border py-6 relative overflow-hidden">
        {/* Subtle decorative grid lines */}
        <div className="absolute inset-0 opacity-5 bg-[linear-gradient(to_right,#808080_1px,transparent_1px),linear-gradient(to_bottom,#808080_1px,transparent_1px)] bg-[size:24px_24px]"></div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="text-center md:text-left space-y-2">
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-2">
              <span className="bg-elegant-accent/10 border border-elegant-accent/30 text-elegant-accent text-[10px] font-mono uppercase tracking-wider font-bold px-2.5 py-0.5 rounded">Shane Smith</span>
              <span className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-[10px] font-mono uppercase tracking-wider font-bold px-2.5 py-0.5 rounded">12-Week Fasttrack</span>
            </div>
            <h2 className="text-xl md:text-2xl font-bold tracking-tight text-elegant-text-main">Week 1 IT Support & Web Dev Boot</h2>
            <p className="text-elegant-text-sub text-xs max-w-2xl">
              "This week is about starting properly. Learn the basics, practice networking commands, set up your workspace folders, watch Udemy HTML tutorials, and report daily progress."
            </p>
          </div>

          {/* Graphical Progress Bar */}
          <div className="w-full md:w-64 bg-[#141416] p-4 rounded-xl border border-elegant-border space-y-2">
            <div className="flex justify-between items-center text-xs">
              <span className="font-semibold text-elegant-accent flex items-center gap-1">
                <CheckCircle className="w-3.5 h-3.5 text-elegant-accent" />
                <span>Week 1 Goals</span>
              </span>
              <span className="font-mono font-bold text-elegant-accent">{progressPercent}% Done</span>
            </div>
            <div className="w-full bg-[#27272a] rounded-full h-2.5 overflow-hidden">
              <div
                className="bg-elegant-accent h-2.5 rounded-full transition-all duration-500 shadow-[0_0_8px_rgba(96,165,250,0.4)]"
                style={{ width: `${progressPercent}%` }}
              ></div>
            </div>
            <div className="text-[10px] text-elegant-text-muted flex justify-between font-mono">
              <span>{completedCount} tasks done</span>
              <span>{checklist.length - completedCount} remaining</span>
            </div>
          </div>
        </div>
      </section>

      {/* 3. RECENT DOCUMENT GENERATED BANNER */}
      <AnimatePresence>
        {recentDoc && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="bg-emerald-950/20 border-b border-emerald-500/20 text-elegant-text-main py-3.5 px-4"
          >
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center flex-shrink-0 font-bold text-xs">✓</div>
                <div>
                  <p className="text-xs font-bold text-emerald-400">Google Doc Created Successfully!</p>
                  <p className="text-[11px] text-elegant-text-sub">The study deliverable <span className="font-mono font-semibold text-elegant-text-main">{recentDoc.name}</span> is stored in your study folder.</p>
                </div>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => setRecentDoc(null)}
                  className="px-3 py-1 bg-elegant-card hover:bg-elegant-surface text-elegant-text-main border border-elegant-border rounded text-xs transition-all font-medium"
                >
                  Dismiss
                </button>
                <a
                  href={recentDoc.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3.5 py-1 bg-elegant-accent hover:bg-elegant-accent-hover text-elegant-bg rounded text-xs transition-all font-semibold flex items-center gap-1 shadow-xs"
                >
                  <span>Open in Google Docs</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 4. MAIN CENTRAL CONTENT */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex-grow grid grid-cols-1 lg:grid-cols-12 gap-8 w-full">
        
        {/* SIDE NAVIGATION & OVERVIEW RAIL (4 Cols) */}
        <div className="lg:col-span-4 space-y-6">
          
          {/* Main App Navigation Cards */}
          <div className="bg-[#0e0e10] border border-elegant-border rounded-xl p-4 space-y-1.5">
            <span className="text-[11px] font-mono text-elegant-text-muted uppercase font-semibold tracking-wider block px-2 mb-2">Workspace Navigation</span>
            
            <button
              onClick={() => setActiveTab('checklist')}
              className={`w-full text-left px-3.5 py-2.5 rounded-lg text-xs font-semibold tracking-wide transition-all flex items-center justify-between group ${
                activeTab === 'checklist'
                  ? 'bg-elegant-card border border-elegant-border text-elegant-accent shadow-sm'
                  : 'text-elegant-text-sub hover:bg-elegant-card/40 hover:text-elegant-text-main border border-transparent'
              }`}
            >
              <div className="flex items-center gap-3">
                <CheckSquare className={`w-4 h-4 ${activeTab === 'checklist' ? 'text-elegant-accent' : 'text-elegant-text-muted'}`} />
                <span>Day 1 - 7 Study Tracker</span>
              </div>
              <ChevronRight className="w-3.5 h-3.5 text-elegant-text-muted opacity-60" />
            </button>

            <button
              onClick={() => setActiveTab('sandbox')}
              className={`w-full text-left px-3.5 py-2.5 rounded-lg text-xs font-semibold tracking-wide transition-all flex items-center justify-between group ${
                activeTab === 'sandbox'
                  ? 'bg-elegant-card border border-elegant-border text-elegant-accent shadow-sm'
                  : 'text-elegant-text-sub hover:bg-elegant-card/40 hover:text-elegant-text-main border border-transparent'
              }`}
            >
              <div className="flex items-center gap-3">
                <TerminalIcon className={`w-4 h-4 ${activeTab === 'sandbox' ? 'text-elegant-accent' : 'text-elegant-text-muted'}`} />
                <span>IT Network Commands Sandbox</span>
              </div>
              <ChevronRight className="w-3.5 h-3.5 text-elegant-text-muted opacity-60" />
            </button>

            <button
              onClick={() => setActiveTab('writer')}
              className={`w-full text-left px-3.5 py-2.5 rounded-lg text-xs font-semibold tracking-wide transition-all flex items-center justify-between group ${
                activeTab === 'writer'
                  ? 'bg-elegant-card border border-elegant-border text-elegant-accent shadow-sm'
                  : 'text-elegant-text-sub hover:bg-elegant-card/40 hover:text-elegant-text-main border border-transparent'
              }`}
            >
              <div className="flex items-center gap-3">
                <FileText className={`w-4 h-4 ${activeTab === 'writer' ? 'text-elegant-accent' : 'text-elegant-text-muted'}`} />
                <span>Google Docs Deliverables</span>
              </div>
              <ChevronRight className="w-3.5 h-3.5 text-elegant-text-muted opacity-60" />
            </button>

            <button
              onClick={() => setActiveTab('drive')}
              className={`w-full text-left px-3.5 py-2.5 rounded-lg text-xs font-semibold tracking-wide transition-all flex items-center justify-between group ${
                activeTab === 'drive'
                  ? 'bg-elegant-card border border-elegant-border text-elegant-accent shadow-sm'
                  : 'text-elegant-text-sub hover:bg-elegant-card/40 hover:text-elegant-text-main border border-transparent'
              }`}
            >
              <div className="flex items-center gap-3">
                <FolderOpen className={`w-4 h-4 ${activeTab === 'drive' ? 'text-elegant-accent' : 'text-elegant-text-muted'}`} />
                <span>Google Drive Sync Hub</span>
              </div>
              <ChevronRight className="w-3.5 h-3.5 text-elegant-text-muted opacity-60" />
            </button>

            <button
              onClick={() => setActiveTab('contacts')}
              className={`w-full text-left px-3.5 py-2.5 rounded-lg text-xs font-semibold tracking-wide transition-all flex items-center justify-between group ${
                activeTab === 'contacts'
                  ? 'bg-elegant-card border border-elegant-border text-elegant-accent shadow-sm'
                  : 'text-elegant-text-sub hover:bg-elegant-card/40 hover:text-elegant-text-main border border-transparent'
              }`}
            >
              <div className="flex items-center gap-3">
                <Users className={`w-4 h-4 ${activeTab === 'contacts' ? 'text-elegant-accent' : 'text-elegant-text-muted'}`} />
                <span>Career Network Contacts</span>
              </div>
              <ChevronRight className="w-3.5 h-3.5 text-elegant-text-muted opacity-60" />
            </button>

            <button
              onClick={() => setActiveTab('picker')}
              className={`w-full text-left px-3.5 py-2.5 rounded-lg text-xs font-semibold tracking-wide transition-all flex items-center justify-between group ${
                activeTab === 'picker'
                  ? 'bg-elegant-card border border-elegant-border text-elegant-accent shadow-sm'
                  : 'text-elegant-text-sub hover:bg-elegant-card/40 hover:text-elegant-text-main border border-transparent'
              }`}
            >
              <div className="flex items-center gap-3">
                <FileUp className={`w-4 h-4 ${activeTab === 'picker' ? 'text-elegant-accent' : 'text-elegant-text-muted'}`} />
                <span>Google File Picker</span>
              </div>
              <ChevronRight className="w-3.5 h-3.5 text-elegant-text-muted opacity-60" />
            </button>

            <button
              onClick={() => setActiveTab('review')}
              className={`w-full text-left px-3.5 py-2.5 rounded-lg text-xs font-semibold tracking-wide transition-all flex items-center justify-between group ${
                activeTab === 'review'
                  ? 'bg-elegant-card border border-elegant-border text-elegant-accent shadow-sm'
                  : 'text-elegant-text-sub hover:bg-elegant-card/40 hover:text-elegant-text-main border border-transparent'
              }`}
            >
              <div className="flex items-center gap-3">
                <Award className={`w-4 h-4 ${activeTab === 'review' ? 'text-elegant-accent' : 'text-elegant-text-muted'}`} />
                <span>Friday Review Coach Prep</span>
              </div>
              <ChevronRight className="w-3.5 h-3.5 text-elegant-text-muted opacity-60" />
            </button>

            <button
              onClick={() => setActiveTab('curriculum')}
              className={`w-full text-left px-3.5 py-2.5 rounded-lg text-xs font-semibold tracking-wide transition-all flex items-center justify-between group ${
                activeTab === 'curriculum'
                  ? 'bg-elegant-card border border-elegant-border text-elegant-accent shadow-sm'
                  : 'text-elegant-text-sub hover:bg-elegant-card/40 hover:text-elegant-text-main border border-transparent'
              }`}
            >
              <div className="flex items-center gap-3">
                <BookOpen className={`w-4 h-4 ${activeTab === 'curriculum' ? 'text-elegant-accent' : 'text-elegant-text-muted'}`} />
                <span>Curriculum & Day Guide</span>
              </div>
              <ChevronRight className="w-3.5 h-3.5 text-elegant-text-muted opacity-60" />
            </button>
          </div>

          {/* Quick Info Folder Matrix Panel */}
          <div className="bg-elegant-panel border border-elegant-border rounded-xl p-5 space-y-4">
            <div className="flex items-center gap-2">
              <Info className="w-4.5 h-4.5 text-elegant-accent" />
              <span className="font-semibold text-sm text-elegant-text-main">Recommended Folder Matrix</span>
            </div>
            
            <p className="text-xs text-elegant-text-sub leading-relaxed">
              Coach Peter requires files saved in this specific structure. Use the Google Drive Hub tab to create them automatically:
            </p>

            <div className="font-mono text-[11px] text-elegant-text-sub space-y-1.5 bg-elegant-bg p-3.5 rounded-lg border border-elegant-border-subtle leading-tight">
              <span className="text-elegant-accent">📁 IT Career Pivot</span>
              <div className="pl-4 space-y-1 border-l border-elegant-border/30">
                <div>├── 📁 01_CV_and_LinkedIn</div>
                <div>├── 📁 02_Certificates</div>
                <div>├── 📁 03_IT_Support_Notes</div>
                <div>├── 📁 04_Python_Projects</div>
                <div>├── 📁 05_SQL_Projects</div>
                <div>├── 📁 06_GitHub_Projects</div>
                <div>├── 📁 07_Applications</div>
                <div>└── 📁 08_Interview_Prep</div>
              </div>
            </div>
          </div>

          {/* Udemy Progress Rules */}
          <div className="bg-elegant-panel border border-elegant-border rounded-xl p-5 space-y-3">
            <div className="flex items-center gap-2">
              <Clock className="w-4.5 h-4.5 text-elegant-accent" />
              <span className="font-semibold text-elegant-text-main text-sm">Udemy Progress Guardrails</span>
            </div>
            <p className="text-xs text-elegant-text-sub leading-relaxed">
              <strong>Rule:</strong> Watch a little, build something immediately, and document what was learned. Video hours are not progress; output files on your PC count.
            </p>
            <div className="space-y-1.5 pt-1">
              {UDEMY_RULES.slice(0, 4).map((rule) => (
                <div key={rule.day} className="flex justify-between text-xs border-b border-elegant-border-subtle pb-1.5">
                  <span className="font-medium text-elegant-text-main">Day {rule.day} ({rule.time})</span>
                  <span className="text-[11px] text-elegant-text-muted italic text-right truncate max-w-[150px]">{rule.rule}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* WORKSPACE DYNAMIC DETAILS PANEL (8 Cols) */}
        <div className="lg:col-span-8 space-y-6">
          
          <AnimatePresence mode="wait">
            
            {/* TAB 1: INTERACTIVE STUDY TRACKER */}
            {activeTab === 'checklist' && (
              <motion.div
                key="checklist"
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                transition={{ duration: 0.15 }}
                className="space-y-6"
              >
                {/* Tracker Introduction Header */}
                <div className="bg-elegant-panel border border-elegant-border rounded-xl p-6 shadow-none">
                  <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 border-b border-elegant-border-subtle pb-4 mb-4">
                    <div>
                      <h3 className="font-bold text-elegant-text-main text-lg">Shane Smith's Day 1 Deliverables Tracker</h3>
                      <p className="text-xs text-elegant-text-sub">Track and double-check key actions, setups, and document requirements for Day 1.</p>
                    </div>
                    {token && (
                      <div className="flex items-center gap-2 self-start">
                        <button
                          onClick={handleSyncToSheets}
                          disabled={isSyncingSheets}
                          className="px-4 py-1.5 bg-emerald-900/30 hover:bg-emerald-800/40 text-emerald-400 border border-emerald-500/30 text-xs font-semibold rounded-lg transition-colors flex items-center justify-center gap-1.5 disabled:opacity-50"
                        >
                          <Database className="w-3.5 h-3.5" />
                          <span>{isSyncingSheets ? 'Syncing...' : 'Sync to Sheets'}</span>
                        </button>
                        <button
                          onClick={handleSyncToCalendar}
                          disabled={isSyncingCalendar}
                          className="px-4 py-1.5 bg-blue-900/30 hover:bg-blue-800/40 text-blue-400 border border-blue-500/30 text-xs font-semibold rounded-lg transition-colors flex items-center justify-center gap-1.5 disabled:opacity-50"
                        >
                          <Calendar className="w-3.5 h-3.5" />
                          <span>{isSyncingCalendar ? 'Syncing...' : 'Sync to Calendar'}</span>
                        </button>
                        {rootFolderCreated && (
                          <button
                            onClick={() => {
                              setActiveTab('writer');
                            }}
                            className="px-4 py-1.5 bg-elegant-card hover:bg-elegant-surface text-elegant-accent border border-elegant-border text-xs font-semibold rounded-lg transition-colors flex items-center justify-center gap-1.5"
                          >
                            <FileText className="w-3.5 h-3.5" />
                            <span>Go to Document Generator</span>
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                  
                  {/* Google Sheets Success Banner */}
                  <AnimatePresence>
                    {sheetUrl && (
                      <motion.div
                        initial={{ opacity: 0, height: 0, marginBottom: 0 }}
                        animate={{ opacity: 1, height: 'auto', marginBottom: 16 }}
                        exit={{ opacity: 0, height: 0, marginBottom: 0 }}
                        className="overflow-hidden"
                      >
                        <div className="bg-emerald-950/20 border border-emerald-500/20 text-emerald-400 px-4 py-3 rounded-lg flex items-start sm:items-center justify-between gap-4">
                          <div className="flex items-center gap-2">
                            <CheckCircle className="w-4 h-4 flex-shrink-0 text-emerald-400" />
                            <span className="text-xs font-medium">Successfully synchronized your study plan to Google Sheets.</span>
                          </div>
                          <a
                            href={sheetUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-[11px] font-semibold bg-emerald-500/10 hover:bg-emerald-500/20 px-3 py-1.5 rounded transition-colors whitespace-nowrap flex items-center gap-1.5"
                          >
                            <span>Open Sheet</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        </div>
                      </motion.div>
                    )}
                    {calendarMsg && (
                      <motion.div
                        initial={{ opacity: 0, height: 0, marginBottom: 0 }}
                        animate={{ opacity: 1, height: 'auto', marginBottom: 16 }}
                        exit={{ opacity: 0, height: 0, marginBottom: 0 }}
                        className="overflow-hidden"
                      >
                        <div className="bg-blue-950/20 border border-blue-500/20 text-blue-400 px-4 py-3 rounded-lg flex items-start sm:items-center justify-between gap-4">
                          <div className="flex items-center gap-2">
                            <CheckCircle className="w-4 h-4 flex-shrink-0 text-blue-400" />
                            <span className="text-xs font-medium">{calendarMsg}</span>
                          </div>
                          <a
                            href="https://calendar.google.com"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-[11px] font-semibold bg-blue-500/10 hover:bg-blue-500/20 px-3 py-1.5 rounded transition-colors whitespace-nowrap flex items-center gap-1.5"
                          >
                            <span>Open Calendar</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Checklist Table */}
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse min-w-[500px]">
                      <thead>
                        <tr className="border-b border-elegant-border text-xs font-semibold text-elegant-text-muted bg-elegant-card/50">
                          <th className="py-2.5 px-3">Done</th>
                          <th className="py-2.5 px-3">Priority</th>
                          <th className="py-2.5 px-3">Goal</th>
                          <th className="py-2.5 px-3">Task</th>
                          <th className="py-2.5 px-3">Expected Output</th>
                          <th className="py-2.5 px-3">Next Action Step</th>
                        </tr>
                      </thead>
                      <tbody>
                        {checklist.filter(item => item.day === 1).map((item) => (
                          <tr
                            key={item.id}
                            className={`border-b border-elegant-border-subtle text-xs transition-all hover:bg-elegant-card/30 ${
                              item.status ? 'bg-elegant-accent/5' : ''
                            }`}
                          >
                            <td className="py-3 px-3">
                              <input
                                type="checkbox"
                                checked={item.status}
                                onChange={() => handleToggleChecklist(item.id)}
                                className="w-4.5 h-4.5 rounded border-elegant-border bg-elegant-bg text-elegant-accent focus:ring-elegant-accent cursor-pointer"
                              />
                            </td>
                            <td className="py-3 px-3">
                              <select
                                value={item.priority || 'Medium'}
                                onChange={(e) => handleUpdatePriority(item.id, e.target.value as 'High' | 'Medium' | 'Low')}
                                className={`bg-elegant-bg/80 border border-elegant-border font-semibold text-[11px] rounded px-2.5 py-1.5 cursor-pointer outline-none transition-all ${
                                  item.priority === 'High'
                                    ? 'text-rose-400 focus:border-rose-500 focus:ring-rose-500'
                                    : item.priority === 'Medium'
                                    ? 'text-amber-400 focus:border-amber-500 focus:ring-amber-500'
                                    : 'text-emerald-400 focus:border-emerald-500 focus:ring-emerald-500'
                                }`}
                              >
                                <option value="High" className="bg-[#121214] text-rose-400">High</option>
                                <option value="Medium" className="bg-[#121214] text-amber-400">Medium</option>
                                <option value="Low" className="bg-[#121214] text-emerald-400">Low</option>
                              </select>
                            </td>
                            <td className="py-3 px-3 font-medium text-elegant-text-main">{item.category}</td>
                            <td className="py-3 px-3 text-elegant-text-sub">{item.task}</td>
                            <td className="py-3 px-3 font-mono text-[11px] text-elegant-text-muted">{item.output}</td>
                            <td className="py-3 px-3 text-[11px] text-elegant-accent italic font-medium">{item.nextStep}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <div className="flex gap-2 text-xs text-elegant-text-sub bg-elegant-card/50 p-3.5 rounded-lg border border-elegant-border mt-5">
                    <Info className="w-4 h-4 text-elegant-accent flex-shrink-0" />
                    <span>Checking items here updates your local browser cookies, letting you preserve Shane's ongoing study status.</span>
                  </div>
                </div>

                {/* Day 1 Schedule list */}
                <div className="bg-elegant-panel border border-elegant-border rounded-xl p-6 shadow-none">
                  <h3 className="font-bold text-elegant-text-muted text-sm mb-4 uppercase tracking-wider">Day 1 Schedule (Recommended)</h3>
                  <div className="space-y-4">
                    {DAY1_SCHEDULE.map((slot, index) => (
                      <div key={index} className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-elegant-border-subtle pb-3 last:border-0 last:pb-0">
                        <div className="flex items-center gap-3">
                          <span className="font-mono text-xs text-elegant-accent bg-elegant-card border border-elegant-border px-2 py-0.5 rounded font-bold">{slot.time}</span>
                          <div>
                            <p className="text-xs font-semibold text-elegant-text-main">{slot.focus}</p>
                            <p className="text-xs text-elegant-text-sub">{slot.task}</p>
                          </div>
                        </div>
                        <span className="text-[11px] font-mono text-elegant-text-muted text-right">Proof: {slot.proof}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}

            {/* TAB 2: NETWORKING terminal SANDBOX */}
            {activeTab === 'sandbox' && (
              <motion.div
                key="sandbox"
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                transition={{ duration: 0.15 }}
                className="space-y-6"
              >
                <div className="bg-elegant-panel border border-elegant-border rounded-xl p-6 space-y-3">
                  <h3 className="font-bold text-elegant-text-main text-lg">IT Command Sandbox Utilities</h3>
                  <p className="text-xs text-elegant-text-sub leading-relaxed">
                    Day 1 of your pivot introduces fundamental network diagnostics utilities. Execute commands inside this sandbox to generate simulated outputs. Once executed, you can seamlessly export these diagnostics straight into your Google Docs workspace.
                  </p>
                </div>

                <CommandRunner
                  onOutputSaved={handleSaveCommandOutput}
                  savedOutputs={savedOutputs}
                />
              </motion.div>
            )}

            {/* TAB 3: STUDY DELIVERABLES WRITER */}
            {activeTab === 'writer' && (
              <motion.div
                key="writer"
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                transition={{ duration: 0.15 }}
              >
                <DocumentGenerator
                  accessToken={token}
                  subfolderIds={subfolderIds}
                  savedOutputs={savedOutputs}
                  onSuccess={handleDocSuccess}
                />
              </motion.div>
            )}

            {/* TAB 4: GOOGLE DRIVE HUB */}
            {activeTab === 'drive' && (
              <motion.div
                key="drive"
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                transition={{ duration: 0.15 }}
              >
                <DriveBrowser
                  token={token}
                  tree={workspaceTree}
                  loading={driveLoading}
                  onRefresh={() => loadDriveContents(token)}
                  onFileDeleted={() => loadDriveContents(token)}
                  rootFolderCreated={rootFolderCreated}
                  onInitializeFolderStructure={handleInitFolderStructure}
                  initLoading={initLoading}
                  initProgress={initProgress}
                />
              </motion.div>
            )}

            {/* TAB 4.5: CONTACTS */}
            {activeTab === 'contacts' && (
              <motion.div
                key="contacts"
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                transition={{ duration: 0.15 }}
              >
                <ContactsBrowser token={token} />
              </motion.div>
            )}

            {/* TAB 4.6: PICKER */}
            {activeTab === 'picker' && (
              <motion.div
                key="picker"
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                transition={{ duration: 0.15 }}
              >
                <PickerBrowser token={token} />
              </motion.div>
            )}

            {/* TAB 5: FRIDAY REVIEW QUESTIONS */}
            {activeTab === 'review' && (
              <motion.div
                key="review"
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                transition={{ duration: 0.15 }}
                className="space-y-6"
              >
                <div className="bg-elegant-panel border border-elegant-border rounded-xl p-6 space-y-2">
                  <h3 className="font-bold text-elegant-text-main text-lg">Friday Checkout Preparation</h3>
                  <p className="text-xs text-elegant-text-sub leading-relaxed">
                    At the end of Week 1, you will meet with Coach Peter Dreyer for a check-out review. Prepare by testing your knowledge on these crucial conceptual questions.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {PETER_QUESTIONS.map((qa, idx) => {
                    const isOpen = selectedQA === idx;
                    return (
                      <div
                        key={idx}
                        onClick={() => setSelectedQA(isOpen ? null : idx)}
                        className="bg-elegant-card border border-elegant-border rounded-xl p-5 hover:border-elegant-accent transition-all cursor-pointer space-y-2 text-left group"
                      >
                        <div className="flex justify-between items-start gap-4">
                          <span className="font-mono text-xs text-elegant-accent font-bold">Q{idx + 1}. {qa.q}</span>
                          <span className="text-[10px] text-elegant-accent font-semibold uppercase group-hover:underline">
                            {isOpen ? 'Close' : 'Reveal Answer'}
                          </span>
                        </div>
                        {isOpen && (
                          <motion.p
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            className="text-xs text-elegant-text-sub border-t border-elegant-border-subtle pt-2 leading-relaxed"
                          >
                            {qa.a}
                          </motion.p>
                        )}
                      </div>
                    );
                  })}
                </div>
              </motion.div>
            )}

            {/* TAB 6: FULL 7-DAY CURRICULUM */}
            {activeTab === 'curriculum' && (
              <motion.div
                key="curriculum"
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                transition={{ duration: 0.15 }}
                className="space-y-6"
              >
                {/* Curriculum Day Selector */}
                {DAY_INSTRUCTIONS.map((day) => (
                  <div key={day.day} className="bg-elegant-panel border border-elegant-border rounded-xl p-6 space-y-4">
                    <div className="flex justify-between items-center border-b border-elegant-border-subtle pb-3">
                      <div className="flex items-center gap-2.5">
                        <span className="w-8 h-8 rounded-lg bg-elegant-card border border-elegant-border text-elegant-accent flex items-center justify-center font-mono text-xs font-bold">D{day.day}</span>
                        <div>
                          <h4 className="font-bold text-elegant-text-main text-sm">Day {day.day} - {day.title}</h4>
                          <p className="text-xs text-elegant-text-sub font-medium">Focus: {day.focus}</p>
                        </div>
                      </div>
                      <span className="text-xs font-mono font-bold text-elegant-text-muted">Week 1 Plan</span>
                    </div>

                    <div className="space-y-2">
                      <span className="text-[10px] font-mono text-elegant-text-muted uppercase font-bold tracking-wider">Designated Actions</span>
                      <ul className="space-y-2 pl-1">
                        {day.tasks.map((task, tid) => (
                          <li key={tid} className="flex items-start gap-2.5 text-xs text-elegant-text-sub leading-relaxed">
                            <span className="text-elegant-accent font-bold select-none">•</span>
                            <span>{task}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                ))}
              </motion.div>
            )}

          </AnimatePresence>

          {/* Setup Guidelines and Warnings Block */}
          <div className="bg-elegant-card/40 border border-elegant-border rounded-xl p-5 text-xs text-elegant-text-sub leading-relaxed space-y-2">
            <div className="flex items-center gap-1.5 font-bold text-elegant-accent">
              <Calendar className="w-4.5 h-4.5" />
              <span>Study Progress Note</span>
            </div>
            <p>
              Your initial week sets up professional credentials, network checks, and HTML foundations. Do not rush watching course lessons: apply commands on your home machine, compile guide PDFs, build HTML layouts, and release repositories.
            </p>
          </div>

        </div>

      </main>

      {/* 5. FOOTER */}
      <footer className="bg-elegant-panel border-t border-elegant-border py-6 mt-12 text-center text-xs text-elegant-text-muted">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-2">
          <p>© 2026 IT Career Pivot Workspace. Compiled for Shane Smith with guidelines by Coach Peter Dreyer.</p>
          <div className="flex justify-center gap-4 text-[11px] font-mono">
            <span>Server-side credentials secured</span>
            <span>•</span>
            <span>Google Drive API v3</span>
            <span>•</span>
            <span>Google Docs API v1</span>
          </div>
        </div>
      </footer>

    </div>
  );
}
