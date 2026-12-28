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

    if (error || !data || !data.data) {
      return window.WILDPETS_DEFAULT_DATA;
    }
    return data.data;
  } catch (err) {
    console.warn('Menggunakan data default lokal:', err);
    return window.WILDPETS_DEFAULT_DATA;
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
    alert('Gagal menyimpan ke database online. Pastikan kamu sudah login admin.');
    return false;
  }
  return true;
};
