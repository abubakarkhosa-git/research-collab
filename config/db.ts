import { createClient } from '@supabase/supabase-js'
const supabaseKey=  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImdldHJhZXRveGxrZXZ2dGNrdXd1Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3MjA1MjM2ODAsImV4cCI6MjAzNjA5OTY4MH0.n8pYe8x6T99hD7Alc_Tr21pkgvfKiuSlYtkLq861gno'
const supabaseUrl='https://getraetoxlkevvtckuwu.supabase.co'

const supabase = createClient(supabaseUrl, supabaseKey);

export { supabase };
