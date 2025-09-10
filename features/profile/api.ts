import { supabase } from '../../lib/supabase';

export type Profile = {
  id: string;
  name: string | null;
  username: string | null;
  outfit_style: string | null;
  photo_url: string | null;
  gender: string | null;
  sizes: Record<string, any> | null;
  phone_number: string | null;
  phone_country_code: string | null;
  region: string | null;
  created_at: string | null;
  updated_at: string | null;
};

export async function getMyProfile() {
  const { data: { user }, error: userErr } = await supabase.auth.getUser();
  if (userErr) throw userErr;
  if (!user) throw new Error('Not signed in');

  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single();

  if (error) throw error;
  return data as Profile;
}

export async function updateMyProfile(patch: Partial<Profile>) {
  const { data: { user }, error: userErr } = await supabase.auth.getUser();
  if (userErr) throw userErr;
  if (!user) throw new Error('Not signed in');

  const { data, error } = await supabase
    .from('profiles')
    .update(patch)
    .eq('id', user.id)
    .select()
    .single();

  if (error) throw error;
  return data as Profile;
}

export async function createMyProfile(profile: Partial<Profile>) {
  const { data: { user }, error: userErr } = await supabase.auth.getUser();
  if (userErr) throw userErr;
  if (!user) throw new Error('Not signed in');

  const { data, error } = await supabase
    .from('profiles')
    .insert({
      id: user.id,
      ...profile,
    })
    .select()
    .single();

  if (error) throw error;
  return data as Profile;
}

// Get public profiles for discovery/feed
export async function getPublicProfiles(limit = 20) {
  const { data, error } = await supabase
    .from('profiles')
    .select('id, name, username, photo_url, outfit_style')
    .limit(limit);

  if (error) throw error;
  return data;
}

// Search profiles by username
export async function searchProfiles(query: string, limit = 10) {
  const { data, error } = await supabase
    .from('profiles')
    .select('id, name, username, photo_url, outfit_style')
    .ilike('username', `%${query}%`)
    .limit(limit);

  if (error) throw error;
  return data;
}


