import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type Profile = {
  id: string;
  email: string;
  full_name: string;
  year: string;
  major: string;
  bio: string;
  avatar_url: string;
  created_at: string;
};

export type Post = {
  id: string;
  user_id: string;
  title: string;
  content: string;
  category: string;
  tags: string[];
  file_urls: Array<{ name: string; url: string; size: number }>;
  likes_count: number;
  rating_sum: number;
  rating_count: number;
  created_at: string;
  updated_at: string;
  profiles?: Profile;
};

export type Comment = {
  id: string;
  post_id: string;
  user_id: string;
  content: string;
  created_at: string;
  profiles?: Profile;
};

export type Like = {
  id: string;
  post_id: string;
  user_id: string;
  created_at: string;
};

export type Rating = {
  id: string;
  post_id: string;
  user_id: string;
  rating: number;
  created_at: string;
};
