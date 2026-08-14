// =====================================================================
// MIDAS STUDIO — Configuración de Supabase (proyecto "midas-studio")
// =====================================================================
// Estas dos constantes son PÚBLICAS a propósito: la "publishable key" de
// Supabase está diseñada para vivir en el frontend (la seguridad real la
// da Row Level Security en la base de datos, no el secreto de esta key).
// Project ref: vpyglvkewpblisfmoibj — proyecto separado de cualquier otro
// proyecto Supabase de la cuenta (no comparte datos con otros sitios).
const SUPABASE_URL = "https://vpyglvkewpblisfmoibj.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_ybvSS3a7ndWvxhqFb0QxNw_iLoYmunU";

const supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);
