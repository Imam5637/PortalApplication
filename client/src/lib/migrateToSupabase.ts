import { supabase } from './supabase';

export async function migrateApplicationsToSupabase() {
  try {
    const localApps = JSON.parse(localStorage.getItem('submitted_applications') || '[]');
    
    if (localApps.length === 0) {
      console.log('No applications to migrate');
      return { success: true, count: 0 };
    }

    // Migrate to Supabase - upsert to handle duplicates
    for (const app of localApps) {
      const { error } = await supabase
        .from('submitted_applications')
        .upsert({
          ...app,
          created_at: app.created_at || new Date().toISOString(),
          updated_at: new Date().toISOString(),
        }, {
          onConflict: 'id'
        });

      if (error) {
        console.error('Migration error for app:', app.id, error);
        return { success: false, error: error.message };
      }
    }

    // Mark as migrated in localStorage
    localStorage.setItem('migrated_to_supabase', 'true');
    
    return { success: true, count: localApps.length };
  } catch (error: any) {
    console.error('Migration failed:', error);
    return { success: false, error: error.message };
  }
}

export async function getApplicationsFromSupabase() {
  try {
    const { data, error } = await supabase
      .from('submitted_applications')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching applications:', error);
      return [];
    }

    return data || [];
  } catch (error) {
    console.error('Failed to fetch applications:', error);
    return [];
  }
}

export async function getApplicationFromSupabase(id: string) {
  try {
    const { data, error } = await supabase
      .from('submitted_applications')
      .select('*')
      .or(`id.eq.${id},displayId.eq.${id}`)
      .limit(1)
      .single();

    if (error && error.code !== 'PGRST116') { // PGRST116 is "no rows found"
      console.error('Error fetching application:', error);
      return null;
    }

    return data || null;
  } catch (error) {
    console.error('Failed to fetch application:', error);
    return null;
  }
}

export async function updateApplicationInSupabase(id: string, updates: any) {
  try {
    const { data, error } = await supabase
      .from('submitted_applications')
      .update({
        ...updates,
        updated_at: new Date().toISOString(),
      })
      .eq('id', id)
      .select()
      .single();

    if (error) {
      console.error('Error updating application:', error);
      return null;
    }

    return data;
  } catch (error) {
    console.error('Failed to update application:', error);
    return null;
  }
}

export async function searchApplicationsInSupabase(query: string) {
  try {
    const { data, error } = await supabase
      .from('submitted_applications')
      .select('*')
      .or(`id.ilike.%${query}%,displayId.ilike.%${query}%,nid.ilike.%${query}%`);

    if (error) {
      console.error('Error searching applications:', error);
      return [];
    }

    return data || [];
  } catch (error) {
    console.error('Failed to search applications:', error);
    return [];
  }
}
