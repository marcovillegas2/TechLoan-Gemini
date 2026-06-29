const API_URL = 'http://localhost:8000';

document.addEventListener('DOMContentLoaded', () => {
    loadEquipment();
    document.getElementById('equipment-form').addEventListener('submit', saveEquipment);
});

async function loadEquipment() {
    try {
        const res = await fetch(`${API_URL}/equipment`);
        if (!res.ok) throw new Error('Error al cargar equipos');
        const data = await res.json();
        renderTable(data);
    } catch (error) {
        console.error(error);
        alert('Ocurrió un error al cargar la lista de equipos.');
    }
}

function renderTable(equipments) {
    const tbody = document.querySelector('#equipment-table tbody');
    const emptyMsg = document.getElementById('empty-message');
    tbody.innerHTML = '';

    if (equipments.length === 0) {
        emptyMsg.style.display = 'block';
        document.getElementById('equipment-table').style.display = 'none';
        return;
    }

    emptyMsg.style.display = 'none';
    document.getElementById('equipment-table').style.display = 'table';

    equipments.forEach(eq => {
        const tr = document.createElement('tr');
        const statusClass = eq.status === 'DISPONIBLE' ? 'status-disponible' : 'status-prestado';
        tr.innerHTML = `
            <td>${eq.code}</td>
            <td>${eq.name}</td>
            <td>${eq.category}</td>
            <td><span class="status-badge ${statusClass}">${eq.status}</span></td>
            <td>
                <button class="btn btn-edit" onclick='editEquipment(${JSON.stringify(eq)})'>Editar</button>
                <button class="btn btn-danger" onclick="deleteEquipment(${eq.id})">Eliminar</button>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

async function saveEquipment(e) {
    e.preventDefault();
    const id = document.getElementById('eq-id').value;
    const data = {
        code: document.getElementById('eq-code').value,
        name: document.getElementById('eq-name').value,
        category: document.getElementById('eq-category').value,
        description: document.getElementById('eq-description').value,
        status: document.getElementById('eq-status').value
    };

    const method = id ? 'PUT' : 'POST';
    const url = id ? `${API_URL}/equipment/${id}` : `${API_URL}/equipment`;

    try {
        const res = await fetch(url, {
            method: method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });

        if (!res.ok) {
            const err = await res.json().catch(()=>({}));
            alert(err.detail || 'Error al guardar el equipo.');
            return;
        }

        alert(`Equipo ${id ? 'actualizado' : 'registrado'} correctamente.`);
        resetForm();
        loadEquipment();
    } catch (error) {
        console.error(error);
        alert('Error de conexión.');
    }
}

function editEquipment(eq) {
    document.getElementById('eq-id').value = eq.id;
    document.getElementById('eq-code').value = eq.code;
    document.getElementById('eq-name').value = eq.name;
    document.getElementById('eq-category').value = eq.category;
    document.getElementById('eq-description').value = eq.description || '';
    document.getElementById('eq-status').value = eq.status;
    document.getElementById('btn-save').textContent = 'Actualizar';
}

function resetForm() {
    document.getElementById('equipment-form').reset();
    document.getElementById('eq-id').value = '';
    document.getElementById('btn-save').textContent = 'Registrar';
}

async function deleteEquipment(id) {
    if (!confirm('¿Está seguro de eliminar este equipo?')) return;
    try {
        const res = await fetch(`${API_URL}/equipment/${id}`, { method: 'DELETE' });
        if (!res.ok) {
            const err = await res.json().catch(()=>({}));
            alert(err.detail || 'Error al eliminar el equipo.');
            return;
        }
        loadEquipment();
    } catch (error) {
        console.error(error);
        alert('Error de conexión.');
    }
}