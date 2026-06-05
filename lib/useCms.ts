'use client';

import { useState, useEffect, useRef } from 'react';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { defaultContent, SiteContent } from '@/lib/content';

type SaveStatus = 'idle' | 'saving' | 'success' | 'error';

export function useCms() {
  const [content, setContent] = useState<SiteContent>(defaultContent);
  const [loading, setLoading] = useState(true);
  const [saveStatus, setSaveStatus] = useState<SaveStatus>('idle');
  const [isOffline, setIsOffline] = useState(false);
  const isMounted = useRef(true);

  useEffect(() => {
    isMounted.current = true;
    return () => { isMounted.current = false; };
  }, []);

  useEffect(() => {
    async function load() {
      try {
        const docRef = doc(db, 'settings', 'siteContent');
        const snap = await getDoc(docRef);
        if (!isMounted.current) return;
        if (snap.exists()) {
          // Merge with defaultContent to ensure all fields exist even after schema updates
          setContent({ ...defaultContent, ...(snap.data() as SiteContent) });
        } else {
          // First-time: seed Firestore with defaults
          await setDoc(docRef, defaultContent);
          setContent(defaultContent);
        }
        setIsOffline(false);
      } catch (error: any) {
        if (!isMounted.current) return;
        console.warn('Firestore unavailable, using local defaults:', error.message);
        setIsOffline(true);
        // Fall back gracefully — don't leave content null
        setContent(defaultContent);
      } finally {
        if (isMounted.current) setLoading(false);
      }
    }
    load();
  }, []);

  const saveContent = async (newContent: SiteContent): Promise<boolean> => {
    setSaveStatus('saving');
    try {
      const docRef = doc(db, 'settings', 'siteContent');
      await setDoc(docRef, newContent);
      setContent(newContent);
      setSaveStatus('success');
      setTimeout(() => setSaveStatus('idle'), 3000);
      return true;
    } catch (error: any) {
      console.error('Failed to save CMS content:', error);
      setSaveStatus('error');
      setTimeout(() => setSaveStatus('idle'), 4000);
      return false;
    }
  };

  // Expose saving boolean for backward compat + richer saveStatus
  const saving = saveStatus === 'saving';

  return { content, loading, saving, saveStatus, isOffline, saveContent, setContent };
}
