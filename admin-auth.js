// ADA Admin authentication guard — server-validated Supabase Auth + profiles.role
(function () {
  'use strict';

  const LOGIN_URL = 'admin-login.html';
  const PUBLIC_URL = 'index.html';
  let verificationInProgress = false;

  function hideAdmin() {
    document.body.classList.add('admin-auth-pending');
    document.body.classList.remove('admin-auth-ready');
  }

  function redirectToLogin() {
    hideAdmin();
    const next = encodeURIComponent(window.location.pathname.split('/').pop() || 'admin.html');
    window.location.replace(LOGIN_URL + '?next=' + next);
  }

  async function clearLocalSession(client) {
    try {
      if (client) await client.auth.signOut({ scope: 'local' });
    } catch (error) {
      console.warn('Could not clear local ADA session:', error);
    }
  }

  async function verifyAdmin() {
    if (verificationInProgress) return false;
    verificationInProgress = true;
    hideAdmin();

    const client = window.adaSupabase;
    if (!client) {
      verificationInProgress = false;
      window.location.replace(LOGIN_URL + '?error=config');
      return false;
    }

    try {
      // getUser() validates the access token with Supabase Auth, rather than
      // trusting only a possibly stale browser-side session snapshot.
      const { data: userData, error: userError } = await client.auth.getUser();
      const user = userData && userData.user;

      if (userError || !user) {
        await clearLocalSession(client);
        redirectToLogin();
        return false;
      }

      const { data: profile, error: profileError } = await client
        .from('profiles')
        .select('role')
        .eq('id', user.id)
        .maybeSingle();

      if (profileError || !profile || profile.role !== 'admin') {
        await clearLocalSession(client);
        redirectToLogin();
        return false;
      }

      const emailNode = document.querySelector('[data-admin-email]');
      if (emailNode) emailNode.textContent = user.email || 'Admin';

      document.body.classList.remove('admin-auth-pending');
      document.body.classList.add('admin-auth-ready');
      return true;
    } catch (error) {
      console.error('ADA admin session verification failed:', error);
      await clearLocalSession(client);
      redirectToLogin();
      return false;
    } finally {
      verificationInProgress = false;
    }
  }

  async function logoutAndGo(target) {
    const client = window.adaSupabase;
    hideAdmin();

    if (client) {
      try {
        const { error } = await client.auth.signOut({ scope: 'local' });
        if (error) throw error;
      } catch (error) {
        console.error('ADA logout failed:', error);
        document.body.classList.remove('admin-auth-pending');
        document.body.classList.add('admin-auth-ready');
        window.alert('Logout belum berhasil. Periksa koneksi internet, lalu coba lagi.');
        return;
      }
    }

    window.location.replace(target || PUBLIC_URL);
  }

  document.addEventListener('DOMContentLoaded', async function () {
    const allowed = await verifyAdmin();
    if (!allowed) return;

    document.querySelectorAll('[data-admin-logout]').forEach(function (button) {
      button.addEventListener('click', function (event) {
        event.preventDefault();
        logoutAndGo(PUBLIC_URL);
      });
    });

    document.querySelectorAll('a[href="index.html"], a[href="detail.html"]').forEach(function (link) {
      link.addEventListener('click', function (event) {
        event.preventDefault();
        logoutAndGo(link.getAttribute('href'));
      });
    });
  });

  // Re-check whenever the browser restores this page, including Back/Forward cache.
  window.addEventListener('pageshow', function (event) {
    if (event.persisted) verifyAdmin();
  });

  window.addEventListener('pagehide', hideAdmin);
})();