// ADA Admin login — Supabase Auth
(function () {
  'use strict';
  const form = document.getElementById('adminLoginForm');
  if (!form) return;

  const errorNode = document.getElementById('loginError');
  const submitButton = document.getElementById('loginSubmit');
  const passwordInput = document.getElementById('adminPassword');
  const toggleButton = document.getElementById('togglePassword');

  function showError(message) {
    errorNode.textContent = message || '';
  }

  toggleButton.addEventListener('click', function () {
    const visible = passwordInput.type === 'password';
    passwordInput.type = visible ? 'text' : 'password';
    toggleButton.textContent = visible ? 'Sembunyikan' : 'Lihat';
    toggleButton.setAttribute('aria-label', visible ? 'Sembunyikan password' : 'Tampilkan password');
  });

  async function isAdmin(user) {
    const { data, error } = await window.adaSupabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .maybeSingle();
    if (error) throw error;
    return Boolean(data && data.role === 'admin');
  }

  form.addEventListener('submit', async function (event) {
    event.preventDefault();
    showError('');
    if (!window.adaSupabase) {
      showError('Koneksi Supabase belum tersedia. Muat ulang halaman atau hubungi pengelola.');
      return;
    }

    submitButton.disabled = true;
    submitButton.textContent = 'Memeriksa akun...';
    const email = document.getElementById('adminEmail').value.trim();
    const password = passwordInput.value;

    try {
      const { data, error } = await window.adaSupabase.auth.signInWithPassword({ email, password });
      if (error) throw error;
      if (!data.user || !(await isAdmin(data.user))) {
        await window.adaSupabase.auth.signOut();
        throw new Error('Akun berhasil dikenali, tetapi tidak memiliki hak akses Admin ADA.');
      }

      const requested = new URLSearchParams(window.location.search).get('next') || 'admin.html';
      const safeNext = /^admin(?:-[a-z-]+)?\.html$/.test(requested) ? requested : 'admin.html';
      window.location.replace(safeNext);
    } catch (error) {
      showError(error.message === 'Invalid login credentials'
        ? 'Email atau password tidak sesuai.'
        : (error.message || 'Login belum berhasil. Silakan coba lagi.'));
      submitButton.disabled = false;
      submitButton.innerHTML = 'Masuk ke Admin <span>↗</span>';
    }
  });
})();
