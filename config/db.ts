import { createClient } from '@supabase/supabase-js'
import { config } from '../config/index';
const supabaseKey=  config.supabaseDB.supabaseKey as string;
const supabaseUrl=config.supabaseDB.supabaseUrl as string;

const supabase = createClient(supabaseUrl, supabaseKey);
console.log("Database Connected Successful");


export { supabase };
