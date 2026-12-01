import { createClient } from "@supabase/supabase-js";
import dotenv from "dotenv";

dotenv.config();
const { SUPABASE_URL, SUPABASE_SECRET_KEY } = process.env;
const supabase = SUPABASE_URL && SUPABASE_SECRET_KEY
  ? createClient(SUPABASE_URL, SUPABASE_SECRET_KEY)
  : null;

export const hasSupabase = Boolean(supabase);
export default supabase;
