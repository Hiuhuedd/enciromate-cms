'use client';

import { WifiOff, CheckCircle, AlertCircle, Loader2 } from 'lucide-react';

type Status = 'idle' | 'saving' | 'success' | 'error';

export function SaveBar({
  saveStatus,
  isOffline,
}: {
  saveStatus: Status;
  isOffline: boolean;
}) {
  if (saveStatus === 'idle' && !isOffline) return null;

  return (
    <div className={`fixed bottom-4 right-4 z-50 flex items-center gap-2.5 px-4 py-3 rounded-xl shadow-lg text-sm font-medium transition-all
      ${saveStatus === 'saving' ? 'bg-blue-600 text-white' : ''}
      ${saveStatus === 'success' ? 'bg-green-600 text-white' : ''}
      ${saveStatus === 'error' ? 'bg-red-600 text-white' : ''}
      ${saveStatus === 'idle' && isOffline ? 'bg-yellow-500 text-white' : ''}
    `}>
      {saveStatus === 'saving' && <><Loader2 size={16} className="animate-spin" /> Saving to Firestore…</>}
      {saveStatus === 'success' && <><CheckCircle size={16} /> Changes saved successfully</>}
      {saveStatus === 'error' && <><AlertCircle size={16} /> Save failed — check Firestore rules</>}
      {saveStatus === 'idle' && isOffline && <><WifiOff size={16} /> Offline — changes won't persist until reconnected</>}
    </div>
  );
}
