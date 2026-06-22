document.getElementById('equipmentForm').addEventListener('submit', async (e) => {
    e.preventDefault();

    const name = document.getElementById('name').value;
    const type = document.getElementById('type').value;
    const serial_number = document.getElementById('serial_number').value;
    const responseMessage = document.getElementById('responseMessage');

    // Resetear estados del mensaje en cada envío
    responseMessage.textContent = '';
    responseMessage.className = 'message';

    try {
        const response = await fetch('/equipos/', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                name: name,
                type: type,
                serial_number: serial_number
            })
        });

        const data = await response.json();

        if (response.ok) {
            responseMessage.textContent = `¡Equipo registrado con éxito! (ID: ${data.id})`;
            responseMessage.classList.add('success');
            document.getElementById('equipmentForm').reset();
        } else {
            // Captura las validaciones del Service (ej: Número de serie duplicado)
            responseMessage.textContent = `Error: ${data.detail || 'No se pudo procesar la solicitud.'}`;
            responseMessage.classList.add('error');
        }
    } catch (error) {
        responseMessage.textContent = 'Error crítico: No se pudo conectar con el servidor.';
        responseMessage.classList.add('error');
    }
});