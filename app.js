// Variables globales
let vehiculos = JSON.parse(localStorage.getItem('vehiculos')) || [];
const PRECIO_POR_MINUTO = 16.66;
const MONTO_MINIMO = 300;
const MINUTOS_MINIMO = Math.ceil(MONTO_MINIMO / PRECIO_POR_MINUTO); // ≈ 18 minutos
const PRECIO_POR_HORA = 1000;

// Elementos del DOM
const patenteInput = document.getElementById('patente');
const generarTicketBtn = document.getElementById('generarTicket');
const ticketEntrada = document.getElementById('ticketEntrada');
const ticketPatente = document.getElementById('ticketPatente');
const ticketHoraEntrada = document.getElementById('ticketHoraEntrada');
const horaEntradaDisplay = document.getElementById('horaEntradaDisplay');
const imprimirTicketBtn = document.getElementById('imprimirTicket');

const patenteSalidaInput = document.getElementById('patenteSalida');
const calcularCostoBtn = document.getElementById('calcularCosto');
const tiempoTranscurridoDisplay = document.getElementById('tiempoTranscurrido');
const costoTotalDisplay = document.getElementById('costoTotal');
const infoCalculo = document.getElementById('infoCalculo');
const ticketSalida = document.getElementById('ticketSalida');
const salidaPatente = document.getElementById('salidaPatente');
const salidaHoraEntrada = document.getElementById('salidaHoraEntrada');
const salidaHoraSalida = document.getElementById('salidaHoraSalida');
const salidaTiempo = document.getElementById('salidaTiempo');
const salidaCosto = document.getElementById('salidaCosto');
const imprimirSalidaBtn = document.getElementById('imprimirSalida');
const confirmarSalidaBtn = document.getElementById('confirmarSalida');

const cuerpoTabla = document.getElementById('cuerpoTabla');
const cierreDiaBtn = document.getElementById('cierreDia');
const modalCierre = document.getElementById('modalCierre');
const exportarExcelBtn = document.getElementById('exportarExcel');
const cerrarModalBtn = document.getElementById('cerrarModal');
const totalVehiculosElem = document.getElementById('totalVehículos');
const vehiculosActivosElem = document.getElementById('vehículosActivos');
const totalIngresosElem = document.getElementById('totalIngresos');
const promedioTiempoElem = document.getElementById('promedioTiempo');

// Inicializar la aplicación
document.addEventListener('DOMContentLoaded', function() {
    actualizarHistorial();
});

// Generar ticket de entrada
generarTicketBtn.addEventListener('click', function() {
    const patente = patenteInput.value.trim().toUpperCase();

    if (!patente) {
        alert('Por favor, ingrese una patente válida');
        return;
    }

    // Verificar si la patente ya está registrada y no ha salido
    const vehiculoExistente = vehiculos.find(v => v.patente === patente && !v.horaSalida);
    if (vehiculoExistente) {
        alert('Esta patente ya tiene un ticket de entrada activo');
        return;
    }

    const horaEntrada = new Date();
    const nuevoVehiculo = {
        patente: patente,
        horaEntrada: horaEntrada,
        horaSalida: null,
        costo: 0
    };

    vehiculos.push(nuevoVehiculo);
    guardarEnLocalStorage();

    // Mostrar ticket
    ticketPatente.textContent = patente;
    ticketHoraEntrada.textContent = formatearFechaHora(horaEntrada);
    horaEntradaDisplay.textContent = `Hora de entrada: ${formatearFechaHora(horaEntrada)}`;
    ticketEntrada.style.display = 'block';

    // Limpiar campo
    patenteInput.value = '';

    actualizarHistorial();
});

// Calcular costo de estacionamiento
calcularCostoBtn.addEventListener('click', function() {
    const patente = patenteSalidaInput.value.trim().toUpperCase();

    if (!patente) {
        alert('Por favor, ingrese una patente válida');
        return;
    }

    const vehiculo = vehiculos.find(v => v.patente === patente && !v.horaSalida);
    if (!vehiculo) {
        alert('No se encontró un vehículo activo con esa patente');
        return;
    }

    const horaSalida = new Date();
    const minutos = Math.ceil((horaSalida - new Date(vehiculo.horaEntrada)) / (1000 * 60));

    // Calcular costo según la nueva regla
    let costo;
    let metodoCalculo = "";

    if (minutos <= MINUTOS_MINIMO) {
        costo = MONTO_MINIMO;
        metodoCalculo = `Monto mínimo aplicado ($${MONTO_MINIMO} hasta ${MINUTOS_MINIMO} minutos)`;
    } else {
        costo = minutos * PRECIO_POR_MINUTO;
        metodoCalculo = `Cálculo por minuto ($${PRECIO_POR_MINUTO} × ${minutos} minutos)`;
    }

    // Mostrar información
    tiempoTranscurridoDisplay.textContent = `Tiempo estacionado: ${formatearTiempo(minutos)}`;
    costoTotalDisplay.textContent = `Costo total: $${costo.toFixed(0)}`;

    // Mostrar información del cálculo
    infoCalculo.innerHTML = `
        <p><strong>Detalle del cálculo:</strong></p>
        <p>Tiempo: ${minutos} minutos</p>
        <p>Método: ${metodoCalculo}</p>
        <p>Costo final: $${costo.toFixed(0)}</p>
    `;

    // Preparar ticket de salida
    salidaPatente.textContent = patente;
    salidaHoraEntrada.textContent = formatearFechaHora(vehiculo.horaEntrada);
    salidaHoraSalida.textContent = formatearFechaHora(horaSalida);
    salidaTiempo.textContent = formatearTiempo(minutos);
    salidaCosto.textContent = `$${costo.toFixed(0)}`;

    ticketSalida.style.display = 'block';
});

// Confirmar salida del vehículo
confirmarSalidaBtn.addEventListener('click', function() {
    const patente = patenteSalidaInput.value.trim().toUpperCase();
    const vehiculo = vehiculos.find(v => v.patente === patente && !v.horaSalida);

    if (!vehiculo) {
        alert('No se puede confirmar la salida. Verifique la patente.');
        return;
    }

    const horaSalida = new Date();
    const minutos = Math.ceil((horaSalida - new Date(vehiculo.horaEntrada)) / (1000 * 60));

    // Calcular costo según la nueva regla
    let costo;
    if (minutos <= MINUTOS_MINIMO) {
        costo = MONTO_MINIMO;
    } else {
        costo = minutos * PRECIO_POR_MINUTO;
    }

    // Actualizar vehículo
    vehiculo.horaSalida = horaSalida;
    vehiculo.costo = costo;

    guardarEnLocalStorage();

    // Limpiar y ocultar
    patenteSalidaInput.value = '';
    tiempoTranscurridoDisplay.textContent = '';
    costoTotalDisplay.textContent = '';
    infoCalculo.innerHTML = '';
    ticketSalida.style.display = 'none';

    alert(`Salida confirmada. Total a pagar: $${costo.toFixed(0)}`);

    actualizarHistorial();
});

// Funciones de impresión
imprimirTicketBtn.addEventListener('click', function() {
    window.print();
});

imprimirSalidaBtn.addEventListener('click', function() {
    window.print();
});

// Cierre del día
cierreDiaBtn.addEventListener('click', function() {
    const hoy = new Date();
    const inicioDia = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate());
    const finDia = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate() + 1);

    const vehiculosHoy = vehiculos.filter(v => 
        new Date(v.horaEntrada) >= inicioDia && new Date(v.horaEntrada) < finDia
    );

    const vehiculosFinalizados = vehiculosHoy.filter(v => v.horaSalida);
    const vehiculosActivos = vehiculosHoy.filter(v => !v.horaSalida);

    const totalIngresos = vehiculosFinalizados.reduce((sum, v) => sum + v.costo, 0);

    const tiempos = vehiculosFinalizados.map(v => 
        Math.ceil((new Date(v.horaSalida) - new Date(v.horaEntrada)) / (1000 * 60))
    );
    const promedioTiempo = tiempos.length > 0 ? 
        Math.round(tiempos.reduce((sum, t) => sum + t, 0) / tiempos.length) : 0;

    // Actualizar el modal con las estadísticas
    totalVehiculosElem.textContent = vehiculosHoy.length;
    vehiculosActivosElem.textContent = vehiculosActivos.length;
    totalIngresosElem.textContent = `$${totalIngresos.toFixed(0)}`;
    promedioTiempoElem.textContent = `${promedioTiempo} min`;

    // Mostrar el modal
    modalCierre.style.display = 'block';
});

// Exportar a Excel
exportarExcelBtn.addEventListener('click', function() {
    const hoy = new Date();
    const fechaFormateada = hoy.toISOString().split('T')[0].replace(/-/g, '');

    const inicioDia = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate());
    const finDia = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate() + 1);

    const vehiculosHoy = vehiculos.filter(v => 
        new Date(v.horaEntrada) >= inicioDia && new Date(v.horaEntrada) < finDia
    );

    const datosExcel = vehiculosHoy.map(v => {
        const tiempo = v.horaSalida ? 
            Math.ceil((new Date(v.horaSalida) - new Date(v.horaEntrada)) / (1000 * 60)) : 
            Math.ceil((new Date() - new Date(v.horaEntrada)) / (1000 * 60));

        return {
            'Patente': v.patente,
            'Hora de Entrada': formatearFechaHora(new Date(v.horaEntrada)),
            'Hora de Salida': v.horaSalida ? formatearFechaHora(new Date(v.horaSalida)) : 'Activo',
            'Tiempo (minutos)': tiempo,
            'Costo': v.costo > 0 ? `$${v.costo.toFixed(0)}` : 'Pendiente',
            'Estado': v.horaSalida ? 'Finalizado' : 'Activo'
        };
    });

    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.json_to_sheet(datosExcel);

    const wscols = [
        {wch: 10},
        {wch: 20},
        {wch: 20},
        {wch: 15},
        {wch: 12},
        {wch: 12}
    ];
    ws['!cols'] = wscols;

    XLSX.utils.book_append_sheet(wb, ws, `Reporte ${fechaFormateada}`);
    XLSX.writeFile(wb, `estacionamiento_rh_${fechaFormateada}.xlsx`);
});

// Cerrar modal
cerrarModalBtn.addEventListener('click', function() {
    modalCierre.style.display = 'none';
});

window.addEventListener('click', function(event) {
    if (event.target === modalCierre) {
        modalCierre.style.display = 'none';
    }
});

// Funciones auxiliares
function formatearFechaHora(fecha) {
    return new Date(fecha).toLocaleString('es-CL');
}

function formatearTiempo(minutos) {
    const horas = Math.floor(minutos / 60);
    const mins = minutos % 60;

    if (horas > 0) {
        return `${horas} hora${horas > 1 ? 's' : ''} y ${mins} minuto${mins > 1 ? 's' : ''}`;
    } else {
        return `${mins} minuto${mins > 1 ? 's' : ''}`;
    }
}

function guardarEnLocalStorage() {
    localStorage.setItem('vehiculos', JSON.stringify(vehiculos));
}

function actualizarHistorial() {
    cuerpoTabla.innerHTML = '';

    const vehiculosOrdenados = [...vehiculos].sort((a, b) => 
        new Date(b.horaEntrada) - new Date(a.horaEntrada)
    );

    vehiculosOrdenados.forEach(vehiculo => {
        const fila = document.createElement('tr');

        const estado = vehiculo.horaSalida ? 'Finalizado' : 'Activo';
        const horaSalida = vehiculo.horaSalida ? 
            formatearFechaHora(new Date(vehiculo.horaSalida)) : '-';
        const tiempo = vehiculo.horaSalida ? 
            formatearTiempo(Math.ceil((new Date(vehiculo.horaSalida) - new Date(vehiculo.horaEntrada)) / (1000 * 60))) : '-';
        const costo = vehiculo.horaSalida ? `$${vehiculo.costo.toFixed(0)}` : '-';

        fila.innerHTML = `
            <td>${vehiculo.patente}</td>
            <td>${formatearFechaHora(new Date(vehiculo.horaEntrada))}</td>
            <td>${horaSalida}</td>
            <td>${tiempo}</td>
            <td>${costo}</td>
            <td>${estado}</td>
        `;

        cuerpoTabla.appendChild(fila);
    });
}
