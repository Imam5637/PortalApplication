import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://nolotcjgjakontwmjhtj.supabase.co';
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'sb_publishable_T3OZY-rdeUH0DB0jz4Fl6A_B2knwEMy';

export const supabase = createClient(supabaseUrl, supabaseKey);

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          firstName: string;
          lastName: string;
          email: string;
          phone: string;
          designation: string;
          employeeId: string;
          department: string;
          role: string;
          avatarImage: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['profiles']['Row'], 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Database['public']['Tables']['profiles']['Insert']>;
      };
      applications: {
        Row: {
          id: string;
          applicantName: string;
          nid: string;
          email: string;
          phone: string;
          status: 'প্রক্রিয়াধীন' | 'অনুমোদিত' | 'প্রত্যাখ্যাত';
          submittedDate: string;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['applications']['Row'], 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Database['public']['Tables']['applications']['Insert']>;
      };
      users: {
        Row: {
          id: string;
          firstName: string;
          lastName: string;
          email: string;
          phone: string;
          designation: string;
          department: string;
          status: 'সক্রিয়' | 'নিষ্ক্রিয়';
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['users']['Row'], 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Database['public']['Tables']['users']['Insert']>;
      };
    };
  };
};
