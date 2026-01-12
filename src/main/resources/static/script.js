// Base URL for your Spring Boot API
const API_BASE = 'http://localhost:8080/api/events';
// Logout function
document.getElementById('logoutBtn').addEventListener('click', function() {
    // Remove login state
    localStorage.removeItem('isLoggedIn');
    // Redirect to login page
    window.location.href = 'login.html';
});
// Attendee List Modal
const attendeeModal = document.getElementById('attendeeModal');
const attendeeModalTitle = document.getElementById('attendeeModalTitle');
const attendeeList = document.getElementById('attendeeList');
const closeAttendeeBtn = document.getElementById('closeAttendeeModalBtn');

closeAttendeeBtn.onclick = () => attendeeModal.style.display = 'none';
window.onclick = (event) => {
    if (event.target === attendeeModal || event.target === modal) {
        attendeeModal.style.display = 'none';
        modal.style.display = 'none';
    }
};

// Load and show attendees when clicking count
function showAttendees(eventId, eventName) {
    attendeeModalTitle.textContent = `Attendees for "${eventName}"`;
    attendeeList.innerHTML = '<p>Loading attendees...</p>';
    attendeeModal.style.display = 'flex';

    fetch(`${API_BASE}/${eventId}/attendees`)
        .then(response => response.json())
        .then(attendees => {
            if (attendees.length === 0) {
                attendeeList.innerHTML = '<p class="no-attendees">No one has registered yet.</p>';
                return;
            }

            attendeeList.innerHTML = attendees.map(attendee => `
                <div class="attendee-item">
                    <strong>${attendee.name}</strong><br>
                    <span style="color:#aaa;">${attendee.email}</span>
                    ${attendee.phone ? `<br><span style="color:#aaa;">${attendee.phone}</span>` : ''}
                </div>
            `).join('');
        })
        .catch(err => {
            attendeeList.innerHTML = '<p style="color:red;">Error loading attendees</p>';
        });
}
function deleteEvent(eventId, eventName) {
    if (!confirm(`Are you sure you want to delete "${eventName}"?\nThis will also delete all registrations and cannot be undone.`)) {
        return;
    }

    fetch(`${API_BASE}/${eventId}`, {
        method: 'DELETE'
    })
    .then(response => {
        if (response.ok) {
            // Remove the card from UI
            document.querySelector(`.event-card:has(#count-${eventId})`)?.remove();
            // Or simply reload all events
            loadEvents();
        } else {
            alert('Failed to delete event');
        }
    })
    .catch(err => {
        alert('Error: ' + err.message);
    });
}

function openEditModal(id, name, description, dateTime, location, maxCapacity) {
    // Switch modal to edit mode
    document.querySelector('.modal-content h2').textContent = 'Edit Event';
    document.getElementById('createMsg').textContent = '';
    
    // Fill form with current data
    document.getElementById('newName').value = name;
    document.getElementById('newDescription').value = description || '';
    document.getElementById('newDateTime').value = dateTime.slice(0, 16); // remove seconds
    document.getElementById('newLocation').value = location;
    document.getElementById('newMaxCapacity').value = maxCapacity || '';

    // Store event ID for update
    window.currentEditId = id;

    // Change button text
    document.querySelector('.create-event-btn').textContent = 'Update Event';

    // Show modal
    modal.style.display = 'flex';
}

// Override form submit for both create and update
document.getElementById('createEventForm').addEventListener('submit', async (e) => {
    e.preventDefault();

    const name = document.getElementById('newName').value.trim();
    const description = document.getElementById('newDescription').value.trim() || null;
    const dateTime = document.getElementById('newDateTime').value;
    const location = document.getElementById('newLocation').value.trim();
    const maxCapacity = document.getElementById('newMaxCapacity').value || null;

    if (!name || !dateTime || !location) {
        document.getElementById('createMsg').textContent = 'Name, date/time, and location are required!';
        document.getElementById('createMsg').style.color = 'red';
        return;
    }

    const eventData = {
        name,
        description,
        dateTime: dateTime + ':00',
        location,
        maxCapacity: maxCapacity ? parseInt(maxCapacity) : null
    };

    try {
        let response;
        if (window.currentEditId) {
            // UPDATE existing event (PUT)
            response = await fetch(`${API_BASE}/${window.currentEditId}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(eventData)
            });
        } else {
            // CREATE new event (POST)
            response = await fetch(API_BASE, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(eventData)
            });
        }

        if (response.ok) {
            document.getElementById('createMsg').textContent = window.currentEditId ? 'Event updated successfully!' : 'Event created successfully!';
            document.getElementById('createMsg').style.color = 'green';
            setTimeout(() => {
                modal.style.display = 'none';
                delete window.currentEditId; // reset
                document.querySelector('.modal-content h2').textContent = 'Create New Event';
                document.querySelector('.create-event-btn').textContent = 'Create Event';
                loadEvents();
            }, 1500);
        } else {
            const error = await response.text();
            document.getElementById('createMsg').textContent = error || 'Operation failed';
            document.getElementById('createMsg').style.color = 'red';
        }
    } catch (err) {
        document.getElementById('createMsg').textContent = 'Network error';
        document.getElementById('createMsg').style.color = 'red';
    }
});

// Main function: Load all events when the page opens
async function loadEvents() {
    try {
        // Fetch the list of events from the backend
        const response = await fetch(API_BASE);
        if (!response.ok) throw new Error('Failed to load events');

        // Convert JSON response to JavaScript array
        const events = await response.json();

        // Get the container where events will be displayed
        const eventsList = document.getElementById('eventsList');
        eventsList.innerHTML = ''; // Clear "Loading..." message

        // If no events, show message
        if (events.length === 0) {
            eventsList.innerHTML = '<p>No events found.</p>';
            return;
        }

        // Loop through each event and create a card
        events.forEach(event => {
            const card = document.createElement('div');
            card.className = 'event-card';

            // Format date nicely (Indian style)
            const formattedDate = new Date(event.dateTime).toLocaleString('en-IN', {
                day: '2-digit',
                month: 'long',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            });

            // Build the HTML for one event card
            card.innerHTML = `
        <div class="event-header">
        <h3 class="event-name">${event.name}</h3>
            <div class="event-actions">
                <button class="edit-btn" onclick="openEditModal(${event.id}, '${event.name.replace(/'/g, "\\'")}', '${event.description ? event.description.replace(/'/g, "\\'") : ''}', '${event.dateTime}', '${event.location}', ${event.maxCapacity})" title="Edit event">✏️</button>
                <button class="delete-btn" onclick="deleteEvent(${event.id}, '${event.name.replace(/'/g, "\\'")}')" title="Delete event">🗑️</button>
            </div>
        </div>
        <p class="event-desc">${event.description || 'No description available'}</p>
        <div class="event-info">
            <strong>Date & Time:</strong> ${formattedDate}<br>
            <strong>Location:</strong> ${event.location}<br>
            <strong>Max Capacity:</strong> ${event.maxCapacity || 'No limit'}
        </div>
        <div class="attendee-count">
            Registered Attendees: <span class="clickable-count" onclick="showAttendees(${event.id}, '${event.name.replace(/'/g, "\\'")}')" id="count-${event.id}">Loading...</span>
        </div>
        <div class="register-form">
            <input type="text" placeholder="Your Name" id="name-${event.id}" required>
            <input type="email" placeholder="Your Email" id="email-${event.id}" required>
            <button class="register-btn" onclick="register(${event.id})">Register</button>
        </div>
        <div id="msg-${event.id}"></div>
    `;

            // Add the card to the page
            eventsList.appendChild(card);

            // Load the real attendee count for this event
            loadAttendeeCount(event.id);
        });
    } catch (err) {
        // If backend is down or error, show friendly message
        document.getElementById('eventsList').innerHTML = 
            '<p style="color:red; text-align:center;">Error: Could not load events. Is the backend running?</p>';
    }
}

// Load attendee count for a specific event
async function loadAttendeeCount(eventId) {
    try {
        const response = await fetch(`${API_BASE}/${eventId}/attendees`);
        const attendees = await response.json();
        // Update the count on the page
        document.getElementById(`count-${eventId}`).textContent = attendees.length;
    } catch (err) {
        document.getElementById(`count-${eventId}`).textContent = 'Error';
    }
}

// Register a new attendee for an event
async function register(eventId) {
    const nameInput = document.getElementById(`name-${eventId}`);
    const emailInput = document.getElementById(`email-${eventId}`);
    const msgEl = document.getElementById(`msg-${eventId}`);

    const name = nameInput.value.trim();
    const email = emailInput.value.trim();

    // Basic validation
    if (!name || !email) {
        msgEl.innerHTML = '<p style="color:red;">Please fill both name and email!</p>';
        return;
    }

    try {
        const response = await fetch(`${API_BASE}/${eventId}/attendees`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, email })
        });

        if (response.ok) {
            msgEl.innerHTML = '<p class="registered">Successfully registered! 🎉</p>';
            nameInput.value = '';
            emailInput.value = '';
            loadAttendeeCount(eventId); // Update count instantly
        } else {
            const errorText = await response.text();
            msgEl.innerHTML = `<p style="color:red;">Error: ${errorText || 'Registration failed'}</p>`;
        }
    } catch (err) {
        msgEl.innerHTML = '<p style="color:red;">Network error. Is the server running?</p>';
    }
}

// Live search/filter as you type
function filterEvents() {
    const query = document.getElementById('searchInput').value.toLowerCase();
    const cards = document.querySelectorAll('.event-card');

    cards.forEach(card => {
        const text = card.textContent.toLowerCase();
        card.style.display = text.includes(query) ? 'block' : 'none';
    });
}

// ==================== CREATE EVENT MODAL LOGIC ====================

const modal = document.getElementById('createModal');
const openBtn = document.getElementById('openCreateModalBtn');
const closeBtn = document.getElementById('closeModalBtn');

// Open modal
openBtn.onclick = () => {
    modal.style.display = 'flex';
    document.getElementById('createMsg').textContent = '';
    document.getElementById('createEventForm').reset();
};

// Close modal (X button or click outside)
closeBtn.onclick = () => modal.style.display = 'none';
window.onclick = (event) => {
    if (event.target === modal) modal.style.display = 'none';
};

// Submit new event
document.getElementById('createEventForm').addEventListener('submit', async (e) => {
    e.preventDefault();

    const name = document.getElementById('newName').value.trim();
    const description = document.getElementById('newDescription').value.trim() || null;
    const dateTime = document.getElementById('newDateTime').value;
    const location = document.getElementById('newLocation').value.trim();
    const maxCapacity = document.getElementById('newMaxCapacity').value || null;

    // Frontend validation
    if (!name || !dateTime || !location) {
        document.getElementById('createMsg').textContent = 'Name, date/time, and location are required!';
        document.getElementById('createMsg').style.color = 'red';
        return;
    }

    // Format data for backend (add seconds to dateTime)
    const eventData = {
        name,
        description,
        dateTime: dateTime + ':00',
        location,
        maxCapacity: maxCapacity ? parseInt(maxCapacity) : null
    };

    try {
        const response = await fetch(API_BASE, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(eventData)
        });

        if (response.ok) {
            document.getElementById('createMsg').textContent = 'Event created successfully!';
            document.getElementById('createMsg').style.color = 'green';
            setTimeout(() => {
                modal.style.display = 'none';
                loadEvents(); // Refresh list to show new event
            }, 1500);
        } else {
            const error = await response.text();
            document.getElementById('createMsg').textContent = error || 'Failed to create event';
            document.getElementById('createMsg').style.color = 'red';
        }
    } catch (err) {
        document.getElementById('createMsg').textContent = 'Network error';
        document.getElementById('createMsg').style.color = 'red';
    }
});

// Start loading events when page loads
loadEvents();