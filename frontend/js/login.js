// Si déjà connecté, on va directement au profil
if (getToken()) window.location.href = 'profile.html';

document.getElementById('login-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  try {
    const data = await apiFetch('/api/login', {
      method: 'POST',
      body: JSON.stringify({
        email: document.getElementById('email').value,
        password: document.getElementById('password').value,
      }),
    });
    saveToken(data.token);
    window.location.href = 'profile.html';
  } catch (err) {
    showMessage(err.message, 'error');
  }
});
