import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';

export interface Application {
  id?: string;
  applicantName: string;
  nid: string;
  email: string;
  phone: string;
  status: 'প্রক্রিয়াধীন' | 'অনুমোদিত' | 'প্রত্যাখ্যাত';
  submittedDate: string;
}

export const useApplications = () => {
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadApplications = async () => {
      try {
        // Try Supabase first
        const { data, error: supabaseError } = await supabase
          .from('applications')
          .select('*')
          .order('submittedDate', { ascending: false });

        if (supabaseError) {
          console.error('Supabase error:', supabaseError);
        }

        if (data && data.length > 0) {
          setApplications(data as Application[]);
        } else {
          // Fallback to mock data
          setApplications([
            {
              id: '1',
              applicantName: 'করিম আহমেদ',
              nid: 'NIDCAXXXXXX',
              email: 'karim@example.com',
              phone: '+880 1700-000000',
              status: 'অনুমোদিত',
              submittedDate: new Date().toISOString(),
            },
          ]);
        }
      } catch (err) {
        console.error('Error loading applications:', err);
        setError('অ্যাপ্লিকেশন লোড করতে ত্রুটি হয়েছে');
      } finally {
        setLoading(false);
      }
    };

    loadApplications();
  }, []);

  const updateApplication = async (id: string, updates: Partial<Application>) => {
    try {
      const updatedApps = applications.map(app =>
        app.id === id ? { ...app, ...updates } : app
      );
      setApplications(updatedApps);

      // Try to update in Supabase
      if (id) {
        await supabase
          .from('applications')
          .update(updates)
          .eq('id', id);
      }

      return { success: true };
    } catch (err) {
      console.error('Error updating application:', err);
      setError('অ্যাপ্লিকেশন আপডেট করতে ত্রুটি হয়েছে');
      return { success: false, error: err };
    }
  };

  return { applications, loading, error, updateApplication };
};
