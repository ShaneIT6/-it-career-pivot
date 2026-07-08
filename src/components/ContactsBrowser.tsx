import React, { useState } from 'react';
import { Users, Mail, Phone, RefreshCw } from 'lucide-react';

interface Contact {
  resourceName: string;
  names?: { displayName: string }[];
  emailAddresses?: { value: string }[];
  phoneNumbers?: { value: string }[];
}

interface ContactsBrowserProps {
  token: string | null;
}

export default function ContactsBrowser({ token }: ContactsBrowserProps) {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchContacts = async () => {
    if (!token) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('https://people.googleapis.com/v1/people/me/connections?personFields=names,emailAddresses,phoneNumbers', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!res.ok) throw new Error('Failed to fetch contacts');
      const data = await res.json();
      setContacts(data.connections || []);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-elegant-panel border border-elegant-border rounded-xl p-6">
        <div className="flex justify-between items-center mb-4 border-b border-elegant-border-subtle pb-4">
          <div>
            <h3 className="font-bold text-elegant-text-main text-lg">Google Contacts Network Hub</h3>
            <p className="text-xs text-elegant-text-sub">View and manage your professional network directly from your Google Account.</p>
          </div>
          <button
            onClick={fetchContacts}
            disabled={!token || loading}
            className="px-4 py-1.5 bg-blue-900/30 hover:bg-blue-800/40 text-blue-400 border border-blue-500/30 text-xs font-semibold rounded-lg transition-colors flex items-center justify-center gap-1.5 disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>{loading ? 'Syncing...' : 'Sync Contacts'}</span>
          </button>
        </div>

        {!token ? (
          <div className="text-center py-8 text-elegant-text-muted text-sm">
            Sign in with Google to view your contacts.
          </div>
        ) : error ? (
          <div className="text-center py-8 text-rose-400 text-sm">
            {error}
          </div>
        ) : contacts.length === 0 ? (
          <div className="text-center py-8 text-elegant-text-muted text-sm border border-dashed border-elegant-border rounded-lg">
            No contacts found. Click Sync Contacts to fetch.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {contacts.map((contact, idx) => (
              <div key={idx} className="bg-elegant-card border border-elegant-border rounded-xl p-4 flex flex-col gap-2 shadow-sm hover:border-elegant-accent/50 transition-colors">
                <div className="flex items-center gap-3 border-b border-elegant-border-subtle pb-3">
                  <div className="w-10 h-10 rounded-full bg-elegant-bg flex items-center justify-center text-elegant-accent">
                    <Users className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-bold text-elegant-text-main text-sm">
                      {contact.names?.[0]?.displayName || 'Unnamed Contact'}
                    </h4>
                    <span className="text-[10px] text-elegant-text-muted font-mono bg-elegant-bg px-2 py-0.5 rounded border border-elegant-border-subtle">
                      Network Connection
                    </span>
                  </div>
                </div>
                <div className="space-y-1.5 pt-1">
                  {contact.emailAddresses?.[0] && (
                    <div className="flex items-center gap-2 text-xs text-elegant-text-sub">
                      <Mail className="w-3.5 h-3.5 text-elegant-accent" />
                      <span>{contact.emailAddresses[0].value}</span>
                    </div>
                  )}
                  {contact.phoneNumbers?.[0] && (
                    <div className="flex items-center gap-2 text-xs text-elegant-text-sub">
                      <Phone className="w-3.5 h-3.5 text-emerald-400" />
                      <span>{contact.phoneNumbers[0].value}</span>
                    </div>
                  )}
                  {!contact.emailAddresses && !contact.phoneNumbers && (
                    <div className="text-[11px] text-elegant-text-muted italic">No contact info available.</div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
