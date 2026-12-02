document.getElementById('register-form').addEventListener('submit', async (e) => {
  e.preventDefault();

  const password = document.getElementById('password').value;
  if (password !== document.getElementById('confirm').value) {
    return showMessage('Les mots de passe ne correspondent pas', 'error');
  }

  try {
    await apiFetch('/api/register', {
      method: 'POST',
      body: JSON.stringify({
        prenom: document.getElementById('prenom').value,
        nom: document.getElementById('nom').value,
        email: document.getElementById('email').value,
        password,
      }),
    });
    showMessage('Compte créé ! Redirection vers la connexion...', 'success');
    setTimeout(() => (window.location.href = 'index.html'), 1500);
  } catch (err) {
    showMessage(err.message, 'error');
  }
});
