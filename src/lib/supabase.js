import { createClient } from '@supabase/supabase-js'

// As chaves vêm do arquivo .env (local) ou das variáveis da Vercel (produção).
const url = import.meta.env.VITE_SUPABASE_URL
const chave = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY

export const supabaseConfigurado = Boolean(url && chave)

// Cliente único do Supabase usado por toda a aplicação.
export const supabase = createClient(url ?? 'http://localhost', chave ?? 'chave-ausente')
