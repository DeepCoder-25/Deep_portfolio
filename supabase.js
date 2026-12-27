// Supabase client setup
// Replace the placeholders below with your Supabase project URL and anon/public key.
const SUPABASE_URL = 'https://YOUR_SUPABASE_PROJECT_URL.supabase.co';
const SUPABASE_ANON_KEY = 'YOUR_SUPABASE_ANON_KEY';

const supabaseClient = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
window.supabaseClient = supabaseClient;

window.supabaseHelper = {
    getClient: () => supabaseClient,

    insertContact: async (contact) => {
        return await supabaseClient
            .from('contacts')
            .insert([contact]);
    },

    sendContact: async (contact) => {
        return await supabaseClient.functions.invoke('send-contact', {
            body: contact
        });
    },

    fetchProfiles: async () => {
        return await supabaseClient
            .from('profiles')
            .select('*');
    }
};
