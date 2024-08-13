import dotenv from "dotenv";
import { createClient, } from "@supabase/supabase-js";
const { SUPABASE_URL, SUPABASE_KEY } = dotenv.configDotenv()
    .parsed;
class SupabaseClient {
    constructor() {
        if (!SupabaseClient.instance) {
            this.client = createClient(SUPABASE_URL, SUPABASE_KEY);
            SupabaseClient.instance = this;
        }
        return SupabaseClient.instance;
    }
    getClient() {
        return this.client;
    }
}
const instance = new SupabaseClient();
Object.freeze(instance);
export default instance;
