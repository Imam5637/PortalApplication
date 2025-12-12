import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';

export interface ProfileData {
  id?: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  designation: string;
  employeeId: string;
  department: string;
  role: string;
  avatarImage?: string;
}

export const useProfile = (employeeId: string = 'NID-ADMIN-001') => {
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Load profile from localStorage or Supabase
  useEffect(() => {
    const loadProfile = async () => {
      try {
        // Try to load from Supabase first
        const { data, error: supabaseError } = await supabase
          .from('profiles')
          .select('*')
          .eq('employeeId', employeeId)
          .single();

        if (supabaseError && supabaseError.code !== 'PGRST116') {
          console.error('Supabase error:', supabaseError);
        }

        if (data) {
          setProfile(data as ProfileData);
        } else {
          // Fallback to localStorage
          const saved = localStorage.getItem('adminProfile');
          if (saved) {
            setProfile(JSON.parse(saved));
          }
        }
      } catch (err) {
        console.error('Error loading profile:', err);
        // Fallback to localStorage
        const saved = localStorage.getItem('adminProfile');
        if (saved) {
          setProfile(JSON.parse(saved));
        }
        setError('প্রোফাইল লোড করতে ত্রুটি হয়েছে');
      } finally {
        setLoading(false);
      }
    };

    loadProfile();
  }, [employeeId]);

  const updateProfile = async (updatedData: Partial<ProfileData>) => {
    try {
      const newData = { ...profile, ...updatedData } as ProfileData;
      
      // Save to localStorage
      localStorage.setItem('adminProfile', JSON.stringify(newData));
      
      // Try to save to Supabase
      if (profile?.id) {
        await supabase
          .from('profiles')
          .update(updatedData)
          .eq('id', profile.id);
      } else if (newData.employeeId) {
        await supabase
          .from('profiles')
          .insert([newData]);
      }
      
      setProfile(newData);
      return { success: true };
    } catch (err) {
      console.error('Error updating profile:', err);
      setError('প্রোফাইল আপডেট করতে ত্রুটি হয়েছে');
      return { success: false, error: err };
    }
  };

  return { profile, loading, error, updateProfile };
};
