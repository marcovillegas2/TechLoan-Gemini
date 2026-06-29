const API_URL = 'http://localhost:8000';

document.addEventListener('DOMContentLoaded', () => {
    loadSummary();
    loadCharts();
    loadOverdueUsers();
});

async function loadSummary() {
    try {
        const res = await fetch(`${API_URL}/dashboard/summary`);
        if (res.ok) {
            const data = await res.json();
            document.getElementById('val-total-eq').textContent = data.total_equipment || 0;
            document.getElementById('val-avail-eq').textContent = data.available_equipment || 0;
            document.getElementById('val-loaned-eq').textContent = data.loaned_equipment || 0;
            document.getElementById('val-overdue-ln').textContent = data.overdue_loans || 0;
        }
    } catch (e) {
        console.error("Error al cargar resumen:", e);
    }
}

async function loadCharts() {
    try {
        const res = await fetch(`${API_URL}/dashboard/charts`);
        if (res.ok) {
            const data = await res.json();

            // Gráfico 1: Equipos (Pie)
            drawPieChart('chart-equipment', data.equipment_distribution, ['#1E3A8A', '#F59E0B']); // Azul y Naranja

            // Gráfico 2: Préstamos (Bar)
            drawBarChart('chart-loans', data.loan_distribution, ['#1E3A8A', '#16A34A', '#DC2626']); // Azul, Verde, Rojo
        }
    } catch (e) {
        console.error("Error al cargar gráficos:", e);
    }
}

async function loadOverdueUsers() {
    try {
        const res = await fetch(`${API_URL}/dashboard/overdue-users`);
        if (res.ok) {
            const data = await res.json();
            const tbody = document.querySelector('#overdue-table tbody');
            const emptyMsg = document.getElementById('empty-message');
            tbody.innerHTML = '';

            if (data.length === 0) {
                emptyMsg.style.display = 'block';
                document.getElementById('overdue-table').style.display = 'none';
                return;
            }

            emptyMsg.style.display = 'none';
            document.getElementById('overdue-table').style.display = 'table';

            data.forEach(item => {
                const tr = document.createElement('tr');
                tr.className = 'row-danger';
                tr.innerHTML = `
                    <td>${item.borrower_name}</td>
                    <td>${item.dni}</td>
                    <td>${item.equipment_name}</td>
                    <td>${item.due_date}</td>
                    <td>${item.days_overdue} días</td>
                    <td><span class="status-badge">${item.status}</span></td>
                `;
                tbody.appendChild(tr);
            });
        }
    } catch (e) {
        console.error("Error al cargar vencidos:", e);
    }
}

function drawPieChart(canvasId, dataObj, colors) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    let total = 0;
    for (let key in dataObj) total += dataObj[key];

    if (total === 0) {
        ctx.fillStyle = '#6B7280';
        ctx.font = '14px sans-serif';
        ctx.fillText("Sin datos", canvas.width / 2 - 30, canvas.height / 2);
        return;
    }

    let currentAngle = 0;
    let colorIdx = 0;
    let legendY = 30;
    const cx = canvas.width / 2 - 50;
    const cy = canvas.height / 2;
    const radius = Math.min(cx, cy) - 10;

    for (let key in dataObj) {
        const val = dataObj[key];
        if (val === 0) { colorIdx++; continue; }

        let sliceAngle = (val / total) * 2 * Math.PI;

        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.arc(cx, cy, radius, currentAngle, currentAngle + sliceAngle);
        ctx.fillStyle = colors[colorIdx % colors.length];
        ctx.fill();

        currentAngle += sliceAngle;

        // Legend
        ctx.fillRect(canvas.width - 100, legendY, 15, 15);
        ctx.fillStyle = '#1F2937';
        ctx.font = '12px sans-serif';
        ctx.fillText(`${key} (${val})`, canvas.width - 75, legendY + 12);
        legendY += 25;

        colorIdx++;
    }
}

function drawBarChart(canvasId, dataObj, colors) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    let max = 0;
    for (let key in dataObj) if (dataObj[key] > max) max = dataObj[key];

    if (max === 0) {
        ctx.fillStyle = '#6B7280';
        ctx.font = '14px sans-serif';
        ctx.fillText("Sin datos", canvas.width / 2 - 30, canvas.height / 2);
        return;
    }

    const keys = Object.keys(dataObj);
    const barWidth = 40;
    const spacing = 30;
    const totalWidth = keys.length * barWidth + (keys.length - 1) * spacing;
    let x = (canvas.width - totalWidth) / 2;
    const bottomY = canvas.height - 30;
    const maxHeight = canvas.height - 60;

    let colorIdx = 0;
    keys.forEach(key => {
        const val = dataObj[key];
        const height = (val / max) * maxHeight;

        ctx.fillStyle = colors[colorIdx % colors.length];
        ctx.fillRect(x, bottomY - height, barWidth, height);

        ctx.fillStyle = '#1F2937';
        ctx.font = '12px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(key, x + barWidth / 2, bottomY + 15);
        ctx.fillText(val, x + barWidth / 2, bottomY - height - 5);

        x += barWidth + spacing;
        colorIdx++;
    });
}