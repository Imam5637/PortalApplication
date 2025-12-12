import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';

export interface User {
  id?: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  designation: string;
  department: string;
  status: 'সক্রিয়' | 'নিষ্ক্রিয়';
}

export const useUsers = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadUsers = async () => {
      try {
        // Try Supabase first
        const { data, error: supabaseError } = await supabase
          .from('users')
          .select('*')
          .order('firstName');

        if (supabaseError) {
          console.error('Supabase error:', supabaseError);
        }

        if (data && data.length > 0) {
          setUsers(data as User[]);
        } else {
          // Fallback to mock data
          setUsers([
            {
              id: '1',
              firstName: 'করিম',
              lastName: 'আহমেদ',
              email: 'karim.ahmed@nidw.gov.bd',
              phone: '+880 1700-000001',
              designation: 'যাচাইকরণ অফিসার',
              department: 'ঢাকা দক্ষিণ',
              status: 'সক্রিয়',
            },
          ]);
        }
      } catch (err) {
        console.error('Error loading users:', err);
        setError('ব্যবহারকারী লোড করতে ত্রুটি হয়েছে');
      } finally {
        setLoading(false);
      }
    };

    loadUsers();
  }, []);

  const addUser = async (newUser: User) => {
    try {
      const userWithId = { ...newUser, id: Date.now().toString() };
      setUsers([...users, userWithId]);

      // Try to add to Supabase
      await supabase
        .from('users')
        .insert([userWithId]);

      return { success: true };
    } catch (err) {
      console.error('Error adding user:', err);
      setError('ব্যবহারকারী যোগ করতে ত্রুটি হয়েছে');
      return { success: false, error: err };
    }
  };

  const deleteUser = async (id: string) => {
    try {
      setUsers(users.filter(u => u.id !== id));

      // Try to delete from Supabase
      if (id) {
        await supabase
          .from('users')
          .delete()
          .eq('id', id);
      }

      return { success: true };
    } catch (err) {
      console.error('Error deleting user:', err);
      setError('ব্যবহারকারী মুছতে ত্রুটি হয়েছে');
      return { success: false, error: err };
    }
  };

  return { users, loading, error, addUser, deleteUser };
};
