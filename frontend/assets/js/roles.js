/* Renders the action buttons that belong to the logged-in user's role */
const ROLE_ACTIONS = {
  admin: [
    { label: 'Prikaži sve korisnike', run: () => apiFetch('/admin/users') },
    { label: 'Dodaj vozilo (test)', run: () => apiFetch('/admin/vehicles', {
        method: 'POST',
        body: JSON.stringify({ /* polja vašeg vozila */ })
    }) }
  ],
  employee: [
    { label: 'Pregled upita kupaca', run: () => apiFetch('/employee/inquiries') }
  ],
  customer: [
    { label: 'Dodaj u listu želja (vozilo #1)', run: () => apiFetch('/customer/wishlist', {
        method: 'POST',
        body: JSON.stringify({ vehicle_id: 1 })
    }) }
  ]
};

function renderRoleActions() {
  const box = document.getElementById('role-actions');
  const user = Auth.user();
  if (!box || !user) return;

  box.innerHTML = `<h3>Prijavljeni ste kao: ${user.role}</h3>`;
  (ROLE_ACTIONS[user.role] || []).forEach(action => {
    const btn = document.createElement('button');
    btn.className = 'btn';
    btn.textContent = action.label;
    btn.onclick = async () => {
      try {
        const result = await action.run();
        console.log(action.label, result);
        notify('Akcija uspješna: ' + action.label, 'success');
      } catch (err) {
        notify(err.message, 'error');
      }
    };
    box.appendChild(btn);
  });
}

window.addEventListener('hashchange', renderRoleActions);
document.addEventListener('DOMContentLoaded', renderRoleActions);