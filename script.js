document.addEventListener('DOMContentLoaded', () => {
    const departuresList = document.getElementById('departures-list');
    const clockElement = document.getElementById('clock');

    // Update clock every second
    function updateClock() {
        const now = new Date();
        clockElement.textContent = now.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
    }
    setInterval(updateClock, 1000);
    updateClock();

    // Fetch departures
    async function fetchDepartures() {
        try {
            const response = await fetch('/api/departures');
            if (!response.ok) throw new Error('Network response was not ok');
            const data = await response.json();
            renderDepartures(data.trainServices);
        } catch (error) {
            console.error('Error fetching departures:', error);
            departuresList.innerHTML = `
                <div class="loading-state">
                    <p style="color: var(--status-cancelled)">Failed to load data.</p>
                    <p style="font-size: 0.8rem">Retrying shortly...</p>
                </div>
            `;
        }
    }

    function renderDepartures(services) {
        if (!services || services.length === 0) {
            departuresList.innerHTML = `
                <div class="loading-state">
                    <p>No departures found.</p>
                </div>
            `;
            return;
        }

        const html = services.map(service => {
            const destination = service.destination[0].locationName;
            const via = service.destination[0].via ? service.destination[0].via : '';
            const scheduledTime = service.std;
            const estimatedTime = service.etd;
            const platform = service.platform || '-';

            let statusClass = 'status-ontime';
            let statusText = estimatedTime;

            if (estimatedTime === 'On time') {
                statusClass = 'status-ontime';
            } else if (estimatedTime === 'Cancelled') {
                statusClass = 'status-cancelled';
                statusText = 'Cancelled';
            } else if (estimatedTime === 'Delayed') {
                statusClass = 'status-delayed';
                statusText = 'Delayed';
            } else {
                // It's a time, likely delayed if different from scheduled
                statusClass = 'status-delayed';
            }

            return `
                <div class="departure-row">
                    <div class="col-time">${scheduledTime}</div>
                    <div class="col-dest">
                        ${destination}
                        ${via ? `<span class="via-text">${via}</span>` : ''}
                    </div>
                    <div class="col-plat">${platform}</div>
                    <div class="col-status ${statusClass}">${statusText}</div>
                </div>
            `;
        }).join('');

        departuresList.innerHTML = html;
    }

    // Initial fetch and auto-refresh
    fetchDepartures();
    setInterval(fetchDepartures, 30000); // Refresh every 30 seconds
});
