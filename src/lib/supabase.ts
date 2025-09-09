// src/supabase.ts
import "react-native-get-random-values";
import "react-native-url-polyfill/auto";

import AsyncStorage from "@react-native-async-storage/async-storage";
import { createClient } from "@supabase/supabase-js";

export const SUPABASE_URL = "https://dtcqdqzlddhosbkliqbw.supabase.co";
export const SUPABASE_ANON =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImR0Y3FkcXpsZGRob3Nia2xpcWJ3Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTU1NDk2NjgsImV4cCI6MjA3MTEyNTY2OH0.9j3SA0oBAJJPuTdo_bcIFFBBVpKwELlgM-P1nTo1Z_4";

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON, {
  auth: {
    // RN needs AsyncStorage; cast quiets older supabase-js TS defs
    storage: AsyncStorage as any,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});
