import { createClient } from '@supabase/supabase-js';

// Configuração do Projeto Supabase
const SUPABASE_URL = 'https://azuxprmninsbabkyeqhm.supabase.co';

// Chave Pública (Anon Key) - Segura para uso no Frontend
const SUPABASE_ANON_KEY = 'sb_publishable_q6zc3AVxqPGs4kScuzCw_Q_2D9sB3O7';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);