// ADA Admin authentication guard — Supabase Auth + profiles.role
(function () {
  'use strict';

  const LOGIN_URL = 'admin-login.html';
  const PUBLIC_URL = 'index.html';

  function redirectToLogin() {
    const next = encodeURIComponent(window.location.pathname.split('/').pop() || 'admin.html');
    window.location.replace(LOGIN_URL + '?next=' + next);
  }

  async function verifyAdmin() {
    const client = window.adaSupabase;
    if (!client) {
      document.body.classList.remove('admin-auth-pending');
      window.location.replace(LOGIN_URL + '?error=config');
      return false;
    }

    const { data: sessionData, error: sessionError } = await client.auth.getSession();
    const session = sessionData && sessionData.session;
    if (sessionError || !session || !session.user) {
      redirectToLogin();
      return false;
    }

    const { data: profile, error: profileError } = await client
      .from('profiles')
      .select('role')
      .eq('id', session.user.id)
      .maybeSingle();

    if (profileError || !profile || profile.role !== 'admin') {
      await client.auth.signOut();
      redirectToLogin();
      return false;
    }

    document.body.classList.remove('admin-auth-pending');
    document.body.classList.add('admin-auth-ready');

    const emailNode = document.querySelector('[data-admin-email]');
    if (emailNode) emailNode.textContent = session.user.email || 'Admin';

    return true;
  }

  async function logoutAndGo(target) {
    const client = window.adaSupabase;
    if (client) await client.auth.signOut();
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

    window.addEventListener('pageshow', function (event) {
      if (event.persisted) {
        document.body.classList.add('admin-auth-pending');
        verifyAdmin();
      }
    });

    window.addEventListener('pagehide', function () {
      document.body.classList.add('admin-auth-pending');
    });
  });
})();
