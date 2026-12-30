const SUPABASE_URL = 'https://ferowgmcsztctfjtvidh.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_fLgX3LQg929FSyIYG0QE7Q_AUjh71fM';
const supabaseClient = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// Fungsi ambil data terbaru dari Supabase (untuk User & Admin)
window.loadWildpetsFromSupabase = async function () {
  try {
    const { data, error } = await supabaseClient
      .from('wildpets_store')
      .select('data')
      .eq('id', 1)
      .single();

    if (error) {
      console.warn('Gagal memuat data Supabase, memakai cache lokal:', error.message || error);
      return null;
    }
    if (!data || !data.data) {
      return window.WILDPETS_DEFAULT_DATA;
    }
    // Data disimpan sebagai satu JSONB; bagian highlights ikut tersimpan otomatis.
    // Normalisasi fallback dilakukan di store.js agar data lama tetap mendapat default keunggulan.
    return data.data;
  } catch (err) {
    console.warn('Gagal memuat data Supabase, memakai cache lokal:', err);
    return null;
  }
};

// Fungsi simpan perubahan data ke Supabase (khusus Admin)
window.saveWildpetsToSupabase = async function (newData) {
  const { error } = await supabaseClient
    .from('wildpets_store')
    .upsert({
      id: 1,
      data: newData,
      updated_at: new Date().toISOString()
    });

  if (error) {
    console.error('Gagal menyimpan ke Supabase:', error);
    return false;
  }
  return true;
};
