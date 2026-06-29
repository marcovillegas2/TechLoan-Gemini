const API_URL = 'http://localhost:8000';
let currentEquipments = [];
let currentBorrowers = [];

document.addEventListener('DOMContentLoaded', () => {
    initView();
    document.getElementById('loan-form').addEventListener('submit', submitLoan);
    // Autofill borrower info if DNI exists (optional UX enhancement, keeping it simple as requested)
    document.getElementById('br-dni').addEventListener('blur', checkBorrowerExists);
});

async function initView() {
    await Promise.all([loadEquipments(), loadBorrowers()]);
    await loadLoans();
}

async function loadEquipments() {
    try {
        const res = await fetch(`${API_URL}/loans/available-equipment`);
        if (res.ok) {
            currentEquipments = await res.json();
            const select = document.getElementById('ln-equipment');
            select.innerHTML = '<option value="">-- Seleccionar Equipo --</option>';
            currentEquipments.forEach(eq => {
                select.innerHTML += `<option value="${eq.id}">${eq.code} - ${eq.name}</option>`;
            });
        }
    } catch (e) { console.error("Error equipos", e); }
}

async function loadBorrowers() {
    try {
        const res = await fetch(`${API_URL}/borrowers`);
        if (res.ok) {
            currentBorrowers = await res.json();
        }
    } catch (e) { console.error("Error borrowers", e); }
}

async function loadLoans() {
    try {
        const [resLoans, resEqs, resBrs] = await Promise.all([
            fetch(`${API_URL}/loans`),
            fetch(`${API_URL}/equipment`),
            fetch(`${API_URL}/borrowers`)
        ]);

        if (!resLoans.ok) throw new Error('Error al cargar préstamos');

        const loans = await resLoans.json();
        const eqs = await resEqs.json().catch(()=>[]);
        const brs = await resBrs.json().catch(()=>[]);

        renderTable(loans, eqs, brs);
    } catch (error) {
        console.error(error);
        alert('Error al cargar la tabla de préstamos.');
    }
}

function renderTable(loans, allEqs, allBrs) {
    const tbody = document.querySelector('#loan-table tbody');
    const emptyMsg = document.getElementById('empty-message');
    tbody.innerHTML = '';

    if (loans.length === 0) {
        emptyMsg.style.display = 'block';
        document.getElementById('loan-table').style.display = 'none';
        return;
    }

    emptyMsg.style.display = 'none';
    document.getElementById('loan-table').style.display = 'table';

    loans.forEach(loan => {
        const eq = allEqs.find(e => e.id === loan.equipment_id) || { name: `ID:${loan.equipment_id}` };
        const br = allBrs.find(b => b.id === loan.borrower_id) || { full_name: `ID:${loan.borrower_id}`, dni: 'N/A' };

        let statusClass = 'status-activo';
        if (loan.status === 'DEVUELTO') statusClass = 'status-devuelto';
        if (loan.status === 'VENCIDO') statusClass = 'status-vencido';

        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${eq.name}</td>
            <td>${br.full_name}</td>
            <td>${br.dni}</td>
            <td>${loan.loan_date}</td>
            <td>${loan.due_date}</td>
            <td><span class="status-badge ${statusClass}">${loan.status}</span></td>
            <td>
                ${loan.status === 'ACTIVO' || loan.status === 'VENCIDO' 
                    ? `<button class="btn btn-success" onclick="returnLoan(${loan.id})">Devolver</button>`
                    : `<button class="btn btn-disabled" disabled>Devuelto</button>`}
            </td>
        `;
        tbody.appendChild(tr);
    });
}

function checkBorrowerExists() {
    const dniInput = document.getElementById('br-dni').value.trim();
    const existing = currentBorrowers.find(b => b.dni === dniInput);
    if (existing) {
        document.getElementById('br-name').value = existing.full_name;
        document.getElementById('br-email').value = existing.email;
        document.getElementById('br-phone').value = existing.phone;
        document.getElementById('br-dept').value = existing.department;
    }
}

async function submitLoan(e) {
    e.preventDefault();
    const dni = document.getElementById('br-dni').value.trim();

    const start = document.getElementById('ln-start').value;
    const end = document.getElementById('ln-end').value;

    if (new Date(end) <= new Date(start)) {
        alert("La fecha límite debe ser posterior a la fecha de préstamo.");
        return;
    }

    try {
        let borrowerId = null;
        const existing = currentBorrowers.find(b => b.dni === dni);

        if (existing) {
            borrowerId = existing.id;
        } else {
            // Crear Borrower
            const brData = {
                dni: dni,
                full_name: document.getElementById('br-name').value,
                email: document.getElementById('br-email').value,
                phone: document.getElementById('br-phone').value,
                department: document.getElementById('br-dept').value
            };
            const resBr = await fetch(`${API_URL}/borrowers`, {
                method: 'POST',
                headers: {'Content-Type': 'application/json'},
                body: JSON.stringify(brData)
            });
            if (!resBr.ok) {
                const err = await resBr.json().catch(() => ({}));
                throw new Error(err.detail || 'Error al registrar solicitante');
            }
            const newBr = await resBr.json();
            borrowerId = newBr.id;
        }

        // Crear Préstamo
        const lnData = {
            equipment_id: parseInt(document.getElementById('ln-equipment').value),
            borrower_id: borrowerId,
            loan_date: start,
            due_date: end,
            return_date: null,
            status: "ACTIVO"
        };

        const resLn = await fetch(`${API_URL}/loans`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(lnData)
        });

        if (!resLn.ok) {
            const err = await resLn.json().catch(()=>({}));
            throw new Error(err.detail || 'Error al registrar préstamo');
        }

        alert('Préstamo registrado correctamente.');
        document.getElementById('loan-form').reset();
        initView(); // Refresh all
    } catch (error) {
        console.error(error);
        alert(error.message);
    }
}

async function returnLoan(id) {
    if (!confirm('¿Confirmar la devolución del equipo?')) return;
    try {
        const res = await fetch(`${API_URL}/loans/${id}/return`, { method: 'POST' });
        if (!res.ok) {
            const err = await res.json().catch(()=>({}));
            alert(err.detail || 'Error al procesar devolución');
            return;
        }
        initView();
    } catch (error) {
        console.error(error);
        alert('Error de conexión.');
    }
}