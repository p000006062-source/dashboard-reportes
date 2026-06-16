document.addEventListener('DOMContentLoaded', () => {
    // --- NAVEGACIÓN ENTRE VISTAS ---
    const btnPanel = document.getElementById('btn-panel');
    const btnAnalytics = document.getElementById('btn-analytics');
    const viewPanel = document.getElementById('view-panel');
    const viewAnalytics = document.getElementById('view-analytics');

    btnPanel.addEventListener('click', () => {
        btnPanel.classList.add('active');
        btnAnalytics.classList.remove('active');
        viewPanel.classList.add('active-view');
        viewAnalytics.classList.remove('active-view');
    });

    btnAnalytics.addEventListener('click', () => {
        btnAnalytics.classList.add('active');
        btnPanel.classList.remove('active');
        viewAnalytics.classList.add('active-view');
        viewPanel.classList.remove('active-view');
        renderCharts(); // Dibuja las gráficas cada vez que abres esta vista
    });

    // --- LÓGICA DE DATOS ---
    const form = document.getElementById('reportForm');
    const tableBody = document.getElementById('tableBody');
    let reports = JSON.parse(localStorage.getItem('adminReports')) || [];

    // Actualiza tarjetas superiores
    const updateStats = () => {
        document.getElementById('totalCount').textContent = reports.length;
        const completed = reports.filter(r => r.status === 'Completado').length;
        document.getElementById('completedCount').textContent = completed;
        document.getElementById('pendingCount').textContent = reports.length - completed;
    };

    // Renderiza la tabla
    const renderTable = () => {
        tableBody.innerHTML = '';
        const reversedReports = [...reports].reverse(); // Más recientes primero

        reversedReports.forEach((report, index) => {
            const realIndex = reports.length - 1 - index;
            const row = document.createElement('tr');
            
            row.innerHTML = `
                <td><strong>${report.title}</strong></td>
                <td>${report.area}</td>
                <td><span class="badge ${report.priority.toLowerCase()}">${report.priority}</span></td>
                <td><span class="badge ${report.status.toLowerCase()}">${report.status}</span></td>
                <td>
                    <button class="btn-delete" onclick="deleteReport(${realIndex})">
                        <i class="fas fa-trash-alt"></i>
                    </button>
                </td>
            `;
            tableBody.appendChild(row);
        });
        updateStats();
    };

    // Guardar nuevo registro
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        const newReport = {
            title: document.getElementById('title').value,
            area: document.getElementById('area').value,
            priority: document.getElementById('priority').value,
            status: document.getElementById('status').value
        };

        reports.push(newReport);
        localStorage.setItem('adminReports', JSON.stringify(reports));
        form.reset();
        document.getElementById('priority').value = 'Media';
        renderTable();
    });

    // Eliminar registro
    window.deleteReport = function(index) {
        if(confirm('¿Eliminar este registro?')) {
            reports.splice(index, 1);
            localStorage.setItem('adminReports', JSON.stringify(reports));
            renderTable();
            if(viewAnalytics.classList.contains('active-view')) renderCharts(); // Actualiza gráfica si estás viéndola
        }
    };

    // --- LÓGICA DE GRÁFICAS (Chart.js) ---
    let areaChartInst = null;
    let statusChartInst = null;

    function renderCharts() {
        // 1. Contar datos para gráfica de Áreas
        const areaCounts = { 'Administración': 0, 'Soporte Técnico': 0, 'Control Sanitario': 0 };
        // 2. Contar datos para gráfica de Estados
        const statusCounts = { 'Pendiente': 0, 'Completado': 0 };

        reports.forEach(r => {
            if(areaCounts[r.area] !== undefined) areaCounts[r.area]++;
            if(statusCounts[r.status] !== undefined) statusCounts[r.status]++;
        });

        // Destruir gráficas previas si existen para evitar sobreposición
        if(areaChartInst) areaChartInst.destroy();
        if(statusChartInst) statusChartInst.destroy();

        // Configurar y dibujar gráfica de Áreas (Gráfica de Barras)
        const ctxArea = document.getElementById('areaChart').getContext('2d');
        areaChartInst = new Chart(ctxArea, {
            type: 'bar',
            data: {
                labels: Object.keys(areaCounts),
                datasets: [{
                    label: 'Reportes por Área',
                    data: Object.values(areaCounts),
                    backgroundColor: ['#3498db', '#9b59b6', '#e67e22'],
                    borderRadius: 5
                }]
            },
            options: { responsive: true, maintainAspectRatio: false }
        });

        // Configurar y dibujar gráfica de Estados (Gráfica de Dona)
        const ctxStatus = document.getElementById('statusChart').getContext('2d');
        statusChartInst = new Chart(ctxStatus, {
            type: 'doughnut',
            data: {
                labels: Object.keys(statusCounts),
                datasets: [{
                    data: Object.values(statusCounts),
                    backgroundColor: ['#f39c12', '#2ecc71'] // Naranja y Verde
                }]
            },
            options: { responsive: true, maintainAspectRatio: false }
        });
    }

    // Inicializar app
    renderTable();
});