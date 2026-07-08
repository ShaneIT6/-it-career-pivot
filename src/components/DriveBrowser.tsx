import React, { useState } from 'react';
import { Folder, FolderOpen, FileText, Trash2, ArrowUpRight, RefreshCw, Loader2, CheckCircle2 } from 'lucide-react';
import { FolderNode, DriveFile, deleteDriveFile } from '../lib/workspace';

interface DriveBrowserProps {
  token: string | null;
  tree: FolderNode[];
  loading: boolean;
  onRefresh: () => void;
  onFileDeleted: () => void;
  rootFolderCreated: boolean;
  onInitializeFolderStructure: () => void;
  initLoading: boolean;
  initProgress: string;
}

export default function DriveBrowser({
  token,
  tree,
  loading,
  onRefresh,
  onFileDeleted,
  rootFolderCreated,
  onInitializeFolderStructure,
  initLoading,
  initProgress
}: DriveBrowserProps) {
  const [expandedFolders, setExpandedFolders] = useState<Record<string, boolean>>({
    '03_IT_Support_Notes': true // Expand Support Notes by default
  });

  const toggleFolder = (folderName: string) => {
    setExpandedFolders((prev) => ({
      ...prev,
      [folderName]: !prev[folderName]
    }));
  };

  const handleDelete = async (file: DriveFile) => {
    if (!token) return;

    // MANDATORY confirmation dialog as per Workspace Integration guidelines
    const confirmMsg = `Are you sure you want to permanently delete "${file.name}" from your Google Drive? This action cannot be undone.`;
    if (!window.confirm(confirmMsg)) {
      return;
    }

    try {
      await deleteDriveFile(token, file.id);
      onFileDeleted();
    } catch (e: any) {
      console.error(e);
      alert(`Failed to delete file: ${e.message || e}`);
    }
  };

  if (!token) {
    return (
      <div className="bg-elegant-panel border border-dashed border-elegant-border rounded-xl p-8 text-center">
        <Folder className="w-12 h-12 text-elegant-text-muted mx-auto mb-3" />
        <h4 className="font-semibold text-elegant-text-main text-sm mb-1">Google Drive Hub Offline</h4>
        <p className="text-xs text-elegant-text-sub max-w-md mx-auto mb-4">
          Please sign in with Google to connect your study planner, verify your folder structure, and sync documents.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-elegant-panel border border-elegant-border rounded-xl overflow-hidden shadow-none">
      {/* Header */}
      <div className="bg-[#0c0c0e] px-6 py-4 border-b border-elegant-border flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <FolderOpen className="w-5 h-5 text-elegant-accent" />
          <div>
            <h3 className="font-semibold text-elegant-text-main text-sm">Google Drive Workspace Hub</h3>
            <p className="text-[11px] text-elegant-text-sub">Live cloud sync for Shane's "IT Career Pivot" file tree</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {rootFolderCreated && (
            <button
              onClick={onRefresh}
              disabled={loading}
              className="p-1.5 hover:bg-elegant-card rounded-lg text-elegant-text-sub hover:text-elegant-text-main transition-colors flex items-center gap-1.5 text-xs font-semibold border border-transparent hover:border-elegant-border"
              title="Refresh Folder Contents"
            >
              {loading ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin text-elegant-accent" />
              ) : (
                <RefreshCw className="w-3.5 h-3.5" />
              )}
              <span>Refresh</span>
            </button>
          )}
        </div>
      </div>

      {/* Body */}
      <div className="p-6">
        {!rootFolderCreated ? (
          <div className="text-center py-6">
            <Folder className="w-14 h-14 text-elegant-text-muted mx-auto mb-4" />
            <h4 className="font-semibold text-elegant-text-main text-sm mb-1">No IT Career Folder Structure Found</h4>
            <p className="text-xs text-elegant-text-sub max-w-md mx-auto mb-6">
              Establish the recommended folder matrix directly on your Google Drive. This creates a main "IT Career Pivot" folder containing the 8 designated subfolders.
            </p>

            <button
              onClick={onInitializeFolderStructure}
              disabled={initLoading}
              className="px-5 py-2.5 bg-elegant-accent hover:bg-elegant-accent-hover active:bg-elegant-accent text-elegant-bg font-bold text-xs rounded-lg transition-all flex items-center justify-center gap-2 mx-auto disabled:opacity-50"
            >
              {initLoading ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>{initProgress || 'Configuring Drive...'}</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Initialize Folder Structure</span>
                </>
              )}
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex items-center gap-2 bg-emerald-950/20 border border-emerald-500/20 text-emerald-400 px-3.5 py-2 rounded-lg text-xs font-semibold">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
              <span>Drive folder structure is active and synced under folder "IT Career Pivot".</span>
            </div>

            <div className="border border-elegant-border rounded-lg overflow-hidden bg-elegant-bg/30 p-4 space-y-3">
              <span className="text-[10px] font-mono text-elegant-text-muted uppercase font-bold tracking-wider block">Workspace Directory Tree</span>

              {loading && tree.length === 0 ? (
                <div className="flex items-center justify-center py-8 gap-2 text-xs text-elegant-text-sub">
                  <Loader2 className="w-4 h-4 animate-spin text-elegant-accent" />
                  <span>Scanning folders...</span>
                </div>
              ) : (
                <div className="space-y-2 font-mono text-xs text-elegant-text-main">
                  {/* Root Folder Row */}
                  <div className="flex items-center gap-2 font-semibold text-elegant-accent mb-2 border-b border-elegant-border-subtle pb-1.5">
                    <Folder className="w-4 h-4 text-elegant-accent" />
                    <span>IT Career Pivot</span>
                  </div>

                  {/* Subfolders */}
                  <div className="pl-4 space-y-2">
                    {tree.map((folder) => {
                      const isExpanded = expandedFolders[folder.name];
                      return (
                        <div key={folder.id} className="space-y-1">
                          <button
                            onClick={() => toggleFolder(folder.name)}
                            className="flex items-center gap-2 w-full text-left hover:bg-elegant-card p-1 rounded transition-colors text-elegant-text-sub hover:text-elegant-text-main group font-medium"
                          >
                            <span className="text-[10px] text-elegant-text-muted group-hover:text-elegant-text-sub">
                              {isExpanded ? '▼' : '►'}
                            </span>
                            <Folder className="w-3.5 h-3.5 text-amber-500 opacity-90" />
                            <span className="truncate">{folder.name}</span>
                            <span className="text-[10px] text-elegant-text-muted font-normal">
                              ({folder.files.length} doc{folder.files.length !== 1 ? 's' : ''})
                            </span>
                          </button>

                          {isExpanded && (
                            <div className="pl-6 border-l border-elegant-border/30 space-y-1.5 py-1">
                              {folder.files.length === 0 ? (
                                <span className="text-[10px] text-elegant-text-muted italic block pl-1">Empty directory</span>
                              ) : (
                                folder.files.map((file) => (
                                  <div
                                    key={file.id}
                                    className="flex items-center justify-between p-1.5 hover:bg-elegant-card rounded border border-transparent hover:border-elegant-border/30 transition-all text-elegant-text-sub hover:text-elegant-text-main group"
                                  >
                                    <div className="flex items-center gap-2 truncate min-w-0">
                                      <FileText className="w-3.5 h-3.5 text-elegant-accent flex-shrink-0" />
                                      <span className="truncate pr-2 text-elegant-text-main">{file.name}</span>
                                    </div>

                                    <div className="flex items-center gap-2 opacity-80 md:opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
                                      {file.webViewLink && (
                                        <a
                                          href={file.webViewLink}
                                          target="_blank"
                                          rel="noopener noreferrer"
                                          className="p-1 text-elegant-accent hover:text-elegant-accent-hover rounded hover:bg-elegant-bg transition-all"
                                          title="Open Doc"
                                        >
                                          <ArrowUpRight className="w-3.5 h-3.5" />
                                        </a>
                                      )}
                                      <button
                                        onClick={() => handleDelete(file)}
                                        className="p-1 text-rose-500 hover:text-rose-400 rounded hover:bg-rose-950/20 transition-all"
                                        title="Delete File"
                                      >
                                        <Trash2 className="w-3.5 h-3.5" />
                                      </button>
                                    </div>
                                  </div>
                                ))
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
