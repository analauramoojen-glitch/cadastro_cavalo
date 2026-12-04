const API_URL = '/cavalos';

const horseList = document.querySelector('#horse-list');
const notice = document.querySelector('#notice');
const horseForm = document.querySelector('#horse-form');
const searchResults = document.querySelector('#search-results');

function showNotice(message, isError = false) {
    notice.textContent = message;
    notice.classList.toggle('error', isError);
    notice.hidden = false;
}

async function request(path = '', options = {}) {
    const response = await fetch(`${API_URL}${path}`, {
        ...options,
        headers: {
            ...(options.body ? { 'Content-Type': 'application/json' } : {}),
            ...options.headers,
        },
    });
    const responseText = await response.text();
    let data;

    try {
        data = responseText ? JSON.parse(responseText) : null;
    } catch {
        data = responseText;
    }

    if (!response.ok) {
        const message = data && typeof data === 'object' && data.message
            ? data.message
            : `A solicitação falhou (HTTP ${response.status}).`;
        throw new Error(message);
    }

    return data;
}

function formatHeight(height) {
    if (height === undefined || height === null || height === '') {
        return 'Altura não informada';
    }
    const value = Number(height);
    return Number.isFinite(value)
        ? `${value.toLocaleString('pt-BR')} m`
        : `${height} m`;
}

function createHorseCard(horse) {
    const id = horse._id || horse.id || '';
    const title = horse.nome || 'Cavalo sem nome';
    const breed = horse.raca || 'Raça não informada';
    const details = [
        horse.idade !== undefined && horse.idade !== null && horse.idade !== '' ? `${horse.idade} anos` : '',
        horse.pelagem,
    ].filter(Boolean).join(' · ') || 'Idade e pelagem não informadas';

    return `
        <article class="horse-card">
            <div class="horse-card-top">
                <h3>${escapeHtml(title)}</h3>
                <span class="horse-type">${escapeHtml(breed)}</span>
            </div>
            <p class="horse-origin">${escapeHtml(details)}</p>
            <div class="horse-meta">
                <span>${escapeHtml(String(id))}</span>
                <span class="horse-price">${escapeHtml(formatHeight(horse.altura))}</span>
            </div>
            <div class="card-actions">
                <button class="small-button" type="button" data-action="edit" data-id="${escapeHtml(String(id))}">Editar</button>
                <button class="small-button remove" type="button" data-action="delete" data-id="${escapeHtml(String(id))}">Excluir</button>
            </div>
        </article>
    `;
}

function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, (character) => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;',
    })[character]);
}

function renderHorses(horses) {
    if (!Array.isArray(horses) || horses.length === 0) {
        horseList.innerHTML = '<p class="empty-state">Nenhum cavalo encontrado. Cadastre o primeiro cavalo da coleção.</p>';
        return;
    }
    horseList.innerHTML = horses.map(createHorseCard).join('');
}

async function loadHorses() {
    horseList.innerHTML = '<p class="empty-state">Carregando cavalos...</p>';
    try {
        const horses = await request();
        renderHorses(horses);
    } catch (error) {
        horseList.innerHTML = '<p class="empty-state">Não foi possível carregar a coleção.</p>';
        showNotice(error.message, true);
    }
}

function readHorseForm() {
    const formData = new FormData(horseForm);
    const horse = {
        nome: formData.get('nome').trim(),
        raca: formData.get('raca').trim(),
        pelagem: formData.get('pelagem').trim(),
    };
    const idade = formData.get('idade');
    const altura = formData.get('altura');

    if (idade !== '') {
        horse.idade = Number(idade);
    }
    if (altura !== '') {
        horse.altura = Number(altura);
    }
    return horse;
}

function startEditing(horse) {
    document.querySelector('#horse-id').value = horse._id || horse.id || '';
    document.querySelector('#nome').value = horse.nome || '';
    document.querySelector('#raca').value = horse.raca || '';
    document.querySelector('#idade').value = horse.idade ?? '';
    document.querySelector('#altura').value = horse.altura ?? '';
    document.querySelector('#pelagem').value = horse.pelagem || '';
    document.querySelector('#form-title').textContent = 'Editar cavalo';
    document.querySelector('#submit-horse').textContent = 'Salvar alterações';
    document.querySelector('#cancel-edit').hidden = false;
    horseForm.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

function resetHorseForm() {
    horseForm.reset();
    document.querySelector('#horse-id').value = '';
    document.querySelector('#form-title').textContent = 'Cadastrar cavalo';
    document.querySelector('#submit-horse').textContent = 'Cadastrar cavalo';
    document.querySelector('#cancel-edit').hidden = true;
}

function renderSearchResults(horses) {
    if (!Array.isArray(horses)) {
        horses = horses ? [horses] : [];
    }
    if (horses.length === 0) {
        searchResults.innerHTML = '<p class="empty-state">Nenhum cavalo encontrado.</p>';
        return;
    }
    searchResults.innerHTML = horses.map((horse) => `
        <div class="search-result">
            <strong>${escapeHtml(horse.nome || 'Cavalo sem nome')}</strong>
            <span> · ${escapeHtml(horse.raca || 'Raça não informada')}</span>
            <span> · ${escapeHtml(String(horse._id || horse.id || ''))}</span>
        </div>
    `).join('');
}

horseForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    const id = document.querySelector('#horse-id').value;
    const isEditing = Boolean(id);

    try {
        await request(isEditing ? `/${encodeURIComponent(id)}` : '', {
            method: isEditing ? 'PUT' : 'POST',
            body: JSON.stringify(readHorseForm()),
        });
        showNotice(isEditing ? 'Cavalo atualizado com sucesso.' : 'Cavalo cadastrado com sucesso.');
        resetHorseForm();
        await loadHorses();
    } catch (error) {
        showNotice(error.message, true);
    }
});

document.querySelector('#cancel-edit').addEventListener('click', resetHorseForm);
document.querySelector('#refresh-button').addEventListener('click', loadHorses);

document.querySelector('#search-name-form').addEventListener('submit', async (event) => {
    event.preventDefault();
    const name = new FormData(event.currentTarget).get('nome').trim();
    try {
        const horses = await request(`/nome/${encodeURIComponent(name)}`);
        renderSearchResults(horses);
        showNotice(Array.isArray(horses) && horses.length ? 'Busca concluída.' : 'Nenhum cavalo encontrado.');
    } catch (error) {
        renderSearchResults([]);
        showNotice(error.message, true);
    }
});

horseList.addEventListener('click', async (event) => {
    const button = event.target.closest('button[data-action]');
    if (!button) {
        return;
    }
    const id = button.dataset.id;
    if (button.dataset.action === 'edit') {
        try {
            const horse = await request(`/${encodeURIComponent(id)}`);
            startEditing(horse);
        } catch (error) {
            showNotice(error.message, true);
        }
        return;
    }
    if (button.dataset.action === 'delete' && window.confirm('Tem certeza de que deseja excluir este cavalo?')) {
        try {
            await request(`/${encodeURIComponent(id)}`, { method: 'DELETE' });
            showNotice('Solicitação de exclusão concluída.');
            await loadHorses();
        } catch (error) {
            showNotice(error.message, true);
        }
    }
});

loadHorses();