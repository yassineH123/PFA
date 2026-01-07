// js/rides.js
import { apiFetch, showAlert, formatDate } from './utils.js';

// ================ PUBLISH RIDE ================
export function setupPublishRide() {
  const publishForm = document.getElementById('publishForm');
  if (!publishForm) return;

  publishForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const ride = {
      departure: document.getElementById('departure').value.trim(),
      arrival: document.getElementById('arrival').value.trim(),
      date: document.getElementById('date').value,
      hour: document.getElementById('hour').value,
      seats: parseInt(document.getElementById('seats').value),
      price: parseFloat(document.getElementById('price').value),
      restrictions: document.getElementById('restrictions').value.trim()
    };

    // Validation basique
    if (!ride.departure || !ride.arrival || !ride.date || !ride.hour) {
      return showAlert('Veuillez remplir tous les champs obligatoires', 'danger');
    }

    if (ride.seats < 1 || ride.seats > 8) {
      return showAlert('Le nombre de places doit être entre 1 et 8', 'danger');
    }

    if (ride.price < 5) {
      return showAlert('Le prix minimum est de 5 MAD', 'danger');
    }

    const btn = e.target.querySelector('button');
    const originalText = btn.innerHTML;
    btn.disabled = true;
    btn.innerHTML = '<span class="loader"></span> Publication...';

    try {
      await apiFetch('/rides', {
        method: 'POST',
        body: JSON.stringify(ride)
      });
      
      showAlert('Trajet publié avec succès !', 'success');
      publishForm.reset();
      
      // Réinitialiser la date à aujourd'hui
      const today = new Date().toISOString().split('T')[0];
      document.getElementById('date').value = today;
      
    } catch (err) {
      showAlert(err.message || 'Erreur lors de la publication', 'danger');
    } finally {
      btn.disabled = false;
      btn.innerHTML = originalText;
    }
  });

  // Initialiser la date à aujourd'hui
  const dateInput = document.getElementById('date');
  if (dateInput) {
    const today = new Date().toISOString().split('T')[0];
    dateInput.value = today;
    dateInput.min = today; // Empêcher les dates passées
  }
}

// ================ SEARCH RIDES ================
export function setupSearchRides() {
  const searchForm = document.getElementById('searchForm');
  if (!searchForm) return;

  // Gestion de la recherche
  searchForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const params = {
      departure: document.getElementById('departure').value.trim(),
      arrival: document.getElementById('arrival').value.trim(),
      date: document.getElementById('date').value
    };

    // Validation
    if (!params.departure && !params.arrival && !params.date) {
      return showAlert('Veuillez saisir au moins un critère de recherche', 'warning');
    }

    const btn = e.target.querySelector('button');
    const originalText = btn.innerHTML;
    btn.disabled = true;
    btn.innerHTML = '<span class="loader"></span> Recherche...';

    try {
      const query = new URLSearchParams(params).toString();
      const rides = await apiFetch(`/rides?${query}`);
      displayRides(rides);
    } catch (err) {
      showAlert('Erreur de recherche. Vérifiez votre connexion.', 'danger');
    } finally {
      btn.disabled = false;
      btn.innerHTML = originalText;
    }
  });

  // Initialiser la recherche par défaut (tous les trajets)
  loadAllRides();
}

// ================ DISPLAY RIDES ================
export async function displayRides(rides) {
  const resultsDiv = document.getElementById('rideResults');
  if (!resultsDiv) return;

  resultsDiv.innerHTML = '';

  if (!rides || rides.length === 0) {
    resultsDiv.innerHTML = `
      <div class="card text-center" style="padding:60px;">
        <i class="fas fa-car-side fa-5x" style="color:#ddd; margin-bottom:20px;"></i>
        <p style="font-size:1.3rem; color:#888;">Aucun trajet trouvé pour le moment</p>
        <p style="color:#aaa; margin-top:10px;">Essayez d'élargir vos critères de recherche</p>
      </div>`;
    return;
  }

  rides.forEach(ride => {
    const item = document.createElement('div');
    item.className = 'ride-item card';
    item.innerHTML = `
      <div class="ride-info">
        <h3><i class="fas fa-route" style="color:#667eea;"></i> ${ride.departure} → ${ride.arrival}</h3>
        <p><i class="fas fa-calendar"></i> ${formatDate(ride.date + 'T' + ride.hour)}</p>
        <p><i class="fas fa-user"></i> Conducteur: ${ride.driver?.name || 'Anonyme'}</p>
        <p><i class="fas fa-chair"></i> Places disponibles: <strong>${ride.seats}</strong></p>
        <p><i class="fas fa-tag"></i> Prix: <strong style="color:#4facfe; font-size:1.4rem;">${ride.price} MAD</strong></p>
        ${ride.restrictions ? `<p><i class="fas fa-info-circle"></i> ${ride.restrictions}</p>` : ''}
      </div>
      <button class="btn btn-success book-btn" data-id="${ride._id}" ${ride.seats <= 0 ? 'disabled' : ''}>
        <i class="fas fa-ticket-alt"></i> Réserver
      </button>
    `;
    resultsDiv.appendChild(item);
  });

  // Ajouter les événements de réservation
  document.querySelectorAll('.book-btn').forEach(btn => {
    btn.addEventListener('click', async () => {
      if (btn.disabled) return;
      
      const rideId = btn.dataset.id;
      const confirmReservation = confirm('Confirmez-vous la réservation de ce trajet ?');
      
      if (!confirmReservation) return;

      const originalText = btn.innerHTML;
      btn.disabled = true;
      btn.innerHTML = '<span class="loader"></span> Réservation...';

      try {
        await apiFetch(`/rides/${rideId}/book`, { method: 'POST' });
        showAlert('Réservation réussie !', 'success');
        btn.innerHTML = '<i class="fas fa-check"></i> Réservé';
        btn.classList.remove('btn-success');
        btn.classList.add('btn-secondary');
        
        // Mettre à jour le nombre de places disponibles
        const seatsText = btn.closest('.ride-item').querySelector('strong');
        if (seatsText) {
          const currentSeats = parseInt(seatsText.textContent);
          seatsText.textContent = Math.max(0, currentSeats - 1);
        }
        
      } catch (err) {
        showAlert(err.message || 'Erreur lors de la réservation', 'danger');
        btn.disabled = false;
        btn.innerHTML = originalText;
      }
    });
  });
}

// ================ LOAD ALL RIDES ================
async function loadAllRides() {
  try {
    const rides = await apiFetch('/rides');
    displayRides(rides);
  } catch (err) {
    // Silencieux en cas d'erreur
  }
}