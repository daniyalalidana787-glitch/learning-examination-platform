import { AlertTriangle } from "lucide-react";
import { isSupabaseConfigured } from "../lib/supabase";

export default function ConfigNotice() {
  if (isSupabaseConfigured) return null;
  return <div className="notice notice-warning"><AlertTriangle size={18}/><div><strong>Supabase is not connected yet.</strong><br/>Add your project URL and anon/publishable key to <code>.env</code>, then restart the development server. See README.md.</div></div>;
}
