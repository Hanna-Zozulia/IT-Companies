document.addEventListener('DOMContentLoaded', () => {
    const competitorTableBody = document.querySelector('#competitor-table tbody');
    const addCompetitorForm = document.getElementById('add-competitor-form');
    const api_url = 'http://localhost:3000/api/competitors';

    const fetchAndDisplayCompetitors = async () => {
        try {
            const response = await fetch(api_url);
            if(!response.ok) {
                throw new Error (`HTTP error! Status ${response.status}`);
            }

            const competitors = await response.json();

            competitorTableBody.innerHTML = '';

            competitors.forEach(c => {
                const row = document.createElement('tr');
                row.innerHTML = `
                    <td>${c.ID}</td>
                    <td>${c.CompanyName}</td>
                    <td>${c.Industry}</td>
                    <td>${c.Description}</td>
                    <td>${c.City}</td>
                    <td>${c.RegistrationDate}</td>
                    <td class="actions">
                        <button class="delete-btn" data-id="${c.ID}" title="Delete">
                            <i class="fa-solid fa-trash"></i>
                        </button>
                    </td>
                `;
                competitorTableBody.appendChild(row);
            });

        } catch (error) {
            console.error("fetch error: ", error);
            competitorTableBody.innerHTML = `<tr><td colspan="4">Error loading data. Server is not running?</td></tr>`;
        }
    };

    addCompetitorForm.addEventListener('submit', async(event) => {
        event.preventDefault();
        
        const companyNameInput = document.getElementById('companyName') ;
        const industryInput = document.getElementById('industry');
        const descriptionInput = document.getElementById('description');
        const cityInput = document.getElementById('city');
        const registrationDateInput = document.getElementById('registrationDate');

        const newCompetitor = {
            companyName: companyNameInput.value,
            industry: industryInput.value,
            description:descriptionInput.value,
            city: cityInput.value,
            registrationDate: registrationDateInput.value
        };

        try {
            const response = await fetch(api_url, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(newCompetitor)
            });

            if(!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            companyNameInput.value = '';
            industryInput.value = '';
            descriptionInput.value = '';
            cityInput.value = '';
            registrationDateInput.value = '';
            
            fetchAndDisplayCompetitors();

        } catch (error) {
            console.error('Submit error:', error);
            alert ('Failed to add new competitor. See console for details.');
        }
    });

    competitorTableBody.addEventListener('click', async (e) => {
        if (!e.target.classList.contains('delete-btn')) return;

        const id = e.target.dataset.id;

        if (!confirm('Delete this company?')) return;

        try {
            const response = await fetch(`${api_url}/${id}`, {
                method: 'DELETE'
            });

            if (!response.ok) {
                throw new Error('Delete failed');
            }

            fetchAndDisplayCompetitors();
        } catch (error) {
            console.error(error);
            alert('Failed to delete company');
        }
    });

    fetchAndDisplayCompetitors();
});