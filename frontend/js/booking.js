// js/booking.js - Logique pour réservation, embedded dans search.html et bookings.html.// js/booking.js
import { apiFetch, showAlert, formatDate } from './utils.js';

// ================ LOAD USER BOOKINGS ================
export async function loadUserBookings() {
  try {
    const bookings = await apiFetch('/bookings');
    displayBookings(bookings);
  } catch (err) {
    showAlert(err.message || 'Erreur lors du chargement des réservations', 'danger');
  }
}

// ================ DISPLAY BOOKINGS ================
function displayBookings(bookings) {
  const tbody = document.querySelector('#bookingsTable tbody');
  const noBookingsMsg = document.getElementById('noBookings');
  
  if (!tbody) return;

  tbody.innerHTML = '';

  if (!bookings || bookings.length === 0) {
    if (noBookingsMsg) noBookingsMsg.style.display = 'block';
    return;
  }

  if (noBookingsMsg) noBookingsMsg.style.display = 'none';

  bookings.forEach(booking => {
    const row = document.createElement('tr');
    
    // Déterminer le statut avec badge coloré
    let statusBadge = '';
    if (booking.status === 'confirmed') {
      statusBadge = '<span class="badge badge-success">Confirmée</span>';
    } else if (booking.status === 'pending') {
      statusBadge = '<span class="badge badge-warning">En attente</span>';
    } else if (booking.status === 'cancelled') {
      statusBadge = '<span class="badge badge-danger">Annulée</span>';
    } else {
      statusBadge = `<span class="badge badge-secondary">${booking.status}</span>`;
    }

    row.innerHTML = `
      <td>
        <strong>${booking.ride?.departure || 'N/A'} → ${booking.ride?.arrival || 'N/A'}</strong>
        ${booking.ride?.driver?.name ? `<br><small>Conducteur: ${booking.ride.driver.name}</small>` : ''}
      </td>
      <td>${booking.ride?.date && booking.ride?.hour ? formatDate(booking.ride.date + 'T' + booking.ride.hour) : 'N/A'}</td>
      <td><strong>${booking.ride?.price || '0'} MAD</strong></td>
      <td>${statusBadge}</td>
      <td>
        ${booking.status === 'pending' ? `
          <button class="btn btn-sm btn-outline-danger cancel-btn" data-id="${booking._id}">
            <i class="fas fa-times"></i> Annuler
          </button>
        ` : ''}
      </td>
    `;
    
    tbody.appendChild(row);
  });

  // Ajouter les événements d'annulation
  document.querySelectorAll('.cancel-btn').forEach(btn => {
    btn.addEventListener('click', async () => {
      const bookingId = btn.dataset.id;
      const confirmCancel = confirm('Êtes-vous sûr de vouloir annuler cette réservation ?');
      
      if (!confirmCancel) return;

      const originalText = btn.innerHTML;
      btn.disabled = true;
      btn.innerHTML = '<span class="loader"></span>';

      try {
        await apiFetch(`/bookings/${bookingId}/cancel`, { method: 'PUT' });
        showAlert('Réservation annulée avec succès', 'success');
        
        // Recharger la liste
        setTimeout(() => loadUserBookings(), 1000);
        
      } catch (err) {
        showAlert(err.message || 'Erreur lors de l\'annulation', 'danger');
        btn.disabled = false;
        btn.innerHTML = originalText;
      }
    });
  });
}

// ================ CANCEL BOOKING ================
export async function cancelBooking(bookingId) {
  if (!bookingId) {
    showAlert('ID de réservation manquant', 'danger');
    return false;
  }

  try {
    await apiFetch(`/bookings/${bookingId}/cancel`, { method: 'PUT' });
    showAlert('Réservation annulée avec succès', 'success');
    return true;
  } catch (err) {
    showAlert(err.message || 'Erreur lors de l\'annulation', 'danger');
    return false;
  }
}

// ================ CREATE BOOKING ================
export async function createBooking(rideId) {
  if (!rideId) {
    showAlert('ID de trajet manquant', 'danger');
    return false;
  }

  try {
    await apiFetch(`/rides/${rideId}/book`, { method: 'POST' });
    showAlert('Réservation créée avec succès !', 'success');
    return true;
  } catch (err) {
    showAlert(err.message || 'Erreur lors de la réservation', 'danger');
    return false;
  }
}