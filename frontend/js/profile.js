// Page protégée : pas de token => retour à la connexion
if (!getToken()) window.location.href = 'index.html';

const fields = ['prenom', 'nom', 'email', 'telephone', 'bio'];

function fillForm(user) {
  fields.forEach((f) => (document.getElementById(f).value = user[f] || ''));
  const date = new Date(user.created_at).toLocaleDateString('fr-FR');
  document.getElementById('member-since').textContent = `Membre depuis le ${date}`;
}

async function loadProfile() {
  try {
    fillForm(await apiFetch('/api/profile'));
  } catch (err) {
    if (err.status === 401) return logout();   // token expiré
    showMessage(err.message, 'error');
  }
}

document.getElementById('profile-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const body = {};
  fields.forEach((f) => (body[f] = document.getElementById(f).value));

  try {
    const data = await apiFetch('/api/profile', { method: 'PUT', body: JSON.stringify(body) });
    fillForm(data.user);
    showMessage(data.message, 'success');
  } catch (err) {
    if (err.status === 401) return logout();
    showMessage(err.message, 'error');
  }
});

document.getElementById('logout-btn').addEventListener('click', logout);

loadProfile();
