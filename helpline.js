// js/helpline.js
// Connects helpline.html to the /api/helpline backend.

const API_BASE = '/api/helpline';

document.addEventListener('DOMContentLoaded', () => {
    loadScamTypes();
    loadResourceDirectory();
    setupMoneyLostToggle();
    setupFormSubmit();
});

// -----------------------------------------------------
// 1. Populate the scam-type dropdown
// -----------------------------------------------------

async function loadScamTypes() {
    const select = document.getElementById('scamType');

    if (!select) {
        console.error('Element #scamType not found in helpline.html');
        return;
    }

    try {
        const res = await fetch(`${API_BASE}/scam-types`);
        const json = await res.json();

        if (!json.success) {
            throw new Error(json.message || 'Failed to load scam types');
        }

        select.innerHTML =
            '<option value="" disabled selected>Select the type of scam</option>';

        json.data.forEach((type) => {
            const opt = document.createElement('option');

            opt.value = type.scam_type_id;
            opt.textContent = type.scam_name;
            opt.title = type.scam_description || '';

            select.appendChild(opt);
        });

    } catch (err) {
        console.error('Scam types error:', err);

        select.innerHTML =
            '<option value="" disabled selected>Could not load scam types — refresh the page</option>';
    }
}

// -----------------------------------------------------
// 2. Show/hide "amount lost" field
// -----------------------------------------------------

function setupMoneyLostToggle() {
    const checkbox = document.getElementById('moneyLost');
    const wrapper = document.getElementById('amountLostWrapper');

    if (!checkbox || !wrapper) {
        console.error('Money lost elements not found');
        return;
    }

    checkbox.addEventListener('change', () => {
        wrapper.classList.toggle('hidden', !checkbox.checked);
    });
}

// -----------------------------------------------------
// 3. Handle questionnaire submission
// -----------------------------------------------------

function setupFormSubmit() {
    const form = document.getElementById('helplineForm');
    const submitBtn = document.getElementById('submitBtn');
    const statusEl = document.getElementById('formStatus');

    if (!form || !submitBtn || !statusEl) {
        console.error('Helpline form elements not found');
        return;
    }

    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        const scamTypeId = document.getElementById('scamType').value;

        if (!scamTypeId) {
            statusEl.textContent = 'Please select a scam type.';
            return;
        }

        const payload = {
            user_id: window.currentUserId || null,
            scam_type_id: Number(scamTypeId),
            additional_details:
                document.getElementById('details').value.trim(),
            money_lost:
                document.getElementById('moneyLost').checked,
            amount_lost:
                document.getElementById('amountLostInput').value || null
        };

        submitBtn.disabled = true;
        statusEl.textContent = 'Finding the right helpline…';

        try {
            const res = await fetch(`${API_BASE}/submit`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(payload)
            });

            const json = await res.json();

            if (!json.success) {
                throw new Error(
                    json.message || 'Submission failed'
                );
            }

            renderResult(json);
            statusEl.textContent = '';

        } catch (err) {
            console.error('Questionnaire error:', err);

            statusEl.textContent =
                'Something went wrong. Please try again.';

        } finally {
            submitBtn.disabled = false;
        }
    });
}

// -----------------------------------------------------
// 4. Render recommended helplines
// -----------------------------------------------------

function renderResult(json) {
    const resultSection =
        document.getElementById('helplineResult');

    const urgentBanner =
        document.getElementById('urgentBanner');

    const cardsWrap =
        document.getElementById('recommendedCards');

    if (!resultSection || !urgentBanner || !cardsWrap) {
        console.error('Result section elements not found');
        return;
    }

    urgentBanner.classList.toggle(
        'hidden',
        !json.urgent
    );

    cardsWrap.innerHTML = '';

    json.recommended_helplines.forEach((h) => {
        cardsWrap.appendChild(
            buildContactCard(h)
        );
    });

    resultSection.classList.remove('hidden');

    resultSection.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
    });
}

// -----------------------------------------------------
// 5. Load full helpline directory
// -----------------------------------------------------

async function loadResourceDirectory() {
    const container =
        document.getElementById('resourceDirectory');

    if (!container) {
        console.error(
            'Element #resourceDirectory not found in helpline.html'
        );
        return;
    }

    try {
        const res =
            await fetch(`${API_BASE}/resources`);

        const json = await res.json();

        if (!json.success) {
            throw new Error(
                json.message || 'Failed to load directory'
            );
        }

        container.innerHTML = '';

        const categoryLabels = {
            cybercrime: 'Cyber Crime',
            bank: 'Bank Fraud',
            financial_fraud: 'Investment / Loan Fraud',
            women_child: 'Women & Child Safety',
            general: 'General / Consumer'
        };

        Object.keys(json.data).forEach((category) => {

            const heading =
                document.createElement('h3');

            heading.className =
                'category-heading';

            heading.textContent =
                categoryLabels[category] || category;

            container.appendChild(heading);

            const grid =
                document.createElement('div');

            grid.className = 'card-grid';

            json.data[category].forEach((h) => {
                grid.appendChild(
                    buildContactCard(h)
                );
            });

            container.appendChild(grid);
        });

    } catch (err) {
        console.error(
            'Resource directory error:',
            err
        );

        container.innerHTML =
            '<p class="form-status">Could not load the directory — refresh the page.</p>';
    }
}

// -----------------------------------------------------
// 6. Shared contact card builder
// -----------------------------------------------------

function buildContactCard(h) {

    const card =
        document.createElement('article');

    card.className = 'contact-card';

    const title =
        document.createElement('h3');

    title.textContent =
        h.helpline_name;

    card.appendChild(title);

    if (h.description) {

        const desc =
            document.createElement('p');

        desc.textContent =
            h.description;

        card.appendChild(desc);
    }

    const number =
        document.createElement('p');

    if (h.phone_number) {

        number.className =
            'contact-number';

        number.textContent =
            h.phone_number;

    } else {

        number.className =
            'contact-number unverified';

        number.textContent =
            'Verify on official website';
    }

    card.appendChild(number);

    if (h.website) {

        const link =
            document.createElement('a');

        link.href =
            h.website;

        link.target =
            '_blank';

        link.rel =
            'noopener noreferrer';

        link.textContent =
            h.website.replace(/^https?:\/\/\/?/, '');

        card.appendChild(link);
    }

    return card;
}