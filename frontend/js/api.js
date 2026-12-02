// Fonctions communes à toutes les pages

function saveToken(token) { localStorage.setItem('token', token); }
function getToken() { return localStorage.getItem('token'); }
function logout() {
  localStorage.removeItem('token');
  window.location.href = 'index.html';
}

// Appel à l'API : ajoute automatiquement le token s'il existe
async function apiFetch(url, options = {}) {
  const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) };
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  const response = await fetch(url, { ...options, headers });
  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const error = new Error(data.message || 'Une erreur est survenue');
    error.status = response.status;
    throw error;
  }
  return data;
}

// Affiche un message (type = "error" ou "success") dans l'élément #message
function showMessage(text, type) {
  const box = document.getElementById('message');
  box.textContent = text;           // textContent (et non innerHTML) => pas de faille XSS
  box.className = `message ${type}`;
}
