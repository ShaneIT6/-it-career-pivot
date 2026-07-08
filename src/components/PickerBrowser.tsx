import React, { useState, useEffect } from 'react';
import { FileUp, File, CheckCircle2 } from 'lucide-react';

interface PickerBrowserProps {
  token: string | null;
}

export default function PickerBrowser({ token }: PickerBrowserProps) {
  const [pickerApiLoaded, setPickerApiLoaded] = useState(false);
  const [pickedFile, setPickedFile] = useState<{ name: string; url: string } | null>(null);

  useEffect(() => {
    const loadGoogleApi = () => {
      if (window.gapi) {
        window.gapi.load('picker', () => {
          setPickerApiLoaded(true);
        });
      }
    };

    if (!window.gapi) {
      // If script isn't loaded yet, try again in a bit
      const timer = setInterval(() => {
        if (window.gapi) {
          clearInterval(timer);
          loadGoogleApi();
        }
      }, 500);
      return () => clearInterval(timer);
    } else {
      loadGoogleApi();
    }
  }, []);

  const handlePickFile = () => {
    if (!token || !pickerApiLoaded || !window.google || !window.google.picker) return;

    const pickerOrigin =
      window.location.ancestorOrigins && window.location.ancestorOrigins.length > 0
        ? window.location.ancestorOrigins[window.location.ancestorOrigins.length - 1]
        : window.location.origin;

    const picker = new window.google.picker.PickerBuilder()
      .addView(window.google.picker.ViewId.DOCS)
      .setOAuthToken(token)
      .setCallback((data: any) => {
        if (data.action === window.google.picker.Action.PICKED) {
          const file = data.docs[0];
          setPickedFile({
            name: file.name,
            url: file.url,
          });
        }
      })
      .setOrigin(pickerOrigin)
      .build();

    picker.setVisible(true);
  };

  return (
    <div className="space-y-6">
      <div className="bg-elegant-panel border border-elegant-border rounded-xl p-6">
        <div className="flex justify-between items-center mb-4 border-b border-elegant-border-subtle pb-4">
          <div>
            <h3 className="font-bold text-elegant-text-main text-lg">Google Picker Integration</h3>
            <p className="text-xs text-elegant-text-sub">Pick files directly from your Google Drive.</p>
          </div>
          <button
            onClick={handlePickFile}
            disabled={!token || !pickerApiLoaded}
            className="px-4 py-1.5 bg-indigo-900/30 hover:bg-indigo-800/40 text-indigo-400 border border-indigo-500/30 text-xs font-semibold rounded-lg transition-colors flex items-center justify-center gap-1.5 disabled:opacity-50"
          >
            <FileUp className="w-3.5 h-3.5" />
            <span>Select File</span>
          </button>
        </div>

        {!token ? (
          <div className="text-center py-8 text-elegant-text-muted text-sm">
            Sign in with Google to use the file picker.
          </div>
        ) : pickedFile ? (
          <div className="bg-emerald-950/20 border border-emerald-500/20 rounded-lg p-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <CheckCircle2 className="w-5 h-5 text-emerald-400" />
              <div>
                <p className="text-xs text-emerald-400 font-medium">Selected File</p>
                <p className="text-sm font-bold text-elegant-text-main">{pickedFile.name}</p>
              </div>
            </div>
            <a
              href={pickedFile.url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[11px] font-semibold bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 px-3 py-1.5 rounded transition-colors whitespace-nowrap flex items-center gap-1.5"
            >
              <span>Open in Drive</span>
              <File className="w-3 h-3" />
            </a>
          </div>
        ) : (
          <div className="text-center py-8 text-elegant-text-muted text-sm border border-dashed border-elegant-border rounded-lg">
            No file selected yet.
          </div>
        )}
      </div>
    </div>
  );
}
