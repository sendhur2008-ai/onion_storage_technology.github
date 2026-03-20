// Chart Setup
Chart.defaults.color = '#94a3b8';
Chart.defaults.font.family = "'Outfit', sans-serif";

const envCtx = document.getElementById('envChart').getContext('2d');
const gasCtx = document.getElementById('gasChart').getContext('2d');

const timeLabels = ['10:00', '10:05', '10:10', '10:15', '10:20', '10:25', '10:30'];
let tempHistory = [22, 23, 23.5, 24, 24.5, 24.2, 24.5];
let humHistory = [65, 66, 64, 65, 67, 66, 65];
let gasHistory = [110, 115, 120, 118, 122, 120, 120];

const envChart = new Chart(envCtx, {
    type: 'line',
    data: {
        labels: timeLabels,
        datasets: [
            {
                label: 'Temperature (°C)',
                data: tempHistory,
                borderColor: '#ef4444',
                backgroundColor: 'rgba(239, 68, 68, 0.1)',
                borderWidth: 2,
                tension: 0.4,
                fill: true
            },
            {
                label: 'Humidity (%)',
                data: humHistory,
                borderColor: '#38bdf8',
                backgroundColor: 'rgba(56, 189, 248, 0.1)',
                borderWidth: 2,
                tension: 0.4,
                fill: true
            }
        ]
    },
    options: {
        responsive: true,
        plugins: { legend: { position: 'top' } },
        scales: {
            y: { grid: { color: 'rgba(255,255,255,0.05)' } },
            x: { grid: { color: 'rgba(255,255,255,0.05)' } }
        }
    }
});

const gasChart = new Chart(gasCtx, {
    type: 'bar',
    data: {
        labels: timeLabels,
        datasets: [{
            label: 'Gas Level (PPM)',
            data: gasHistory,
            backgroundColor: '#10b981',
            borderRadius: 6
        }]
    },
    options: {
        responsive: true,
        plugins: { legend: { display: false } },
        scales: {
            y: { grid: { color: 'rgba(255,255,255,0.05)' } },
            x: { grid: { display: false } }
        }
    }
});

// Simulation Logic for Demo
let isDanger = false;
let currentTemp = 24.5;
let currentHum = 65;
let currentGas = 120;

const thresholds = {
    tempMax: 30,
    humMax: 70,
    gasMax: 300
};

// Start Demo Simulation after 5 seconds to simulate an anomaly for judges
setTimeout(() => {
    triggerAnomaly();
}, 5000);

function triggerAnomaly() {
    // Simulate heating and gas buildup
    const anomalyInterval = setInterval(() => {
        currentTemp += 1.8;
        currentHum += 2;
        currentGas += 55;

        updateDashboard();

        if(currentGas > thresholds.gasMax || currentTemp > thresholds.tempMax) {
            triggerAlertState();
            clearInterval(anomalyInterval);
            
            // Start recovery after 8s of fan running
            setTimeout(startRecovery, 8000);
        }
    }, 1500);
}

function startRecovery() {
    const recoveryInterval = setInterval(() => {
        currentTemp -= 1.5;
        currentHum -= 1.5;
        currentGas -= 50;
        
        if(currentTemp <= 25 && currentGas <= 150) {
            clearAlertState();
            clearInterval(recoveryInterval);
        }
        updateDashboard();
    }, 1500);
}

function updateDashboard() {
    // Update DOM texts
    document.getElementById('tempValue').innerText = currentTemp.toFixed(1);
    document.getElementById('humValue').innerText = Math.round(currentHum);
    document.getElementById('gasValue').innerText = Math.round(currentGas);

    // Update Charts
    const nowStr = new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit', second:'2-digit'});
    
    timeLabels.push(nowStr);
    timeLabels.shift();
    
    tempHistory.push(currentTemp);
    tempHistory.shift();
    
    humHistory.push(currentHum);
    humHistory.shift();
    
    gasHistory.push(currentGas);
    gasHistory.shift();

    if(currentGas > thresholds.gasMax || currentTemp > thresholds.tempMax) {
        gasChart.data.datasets[0].backgroundColor = '#ef4444';
    } else {
        gasChart.data.datasets[0].backgroundColor = '#10b981';
    }

    envChart.update();
    gasChart.update();
}

function triggerAlertState() {
    if(isDanger) return;
    isDanger = true;
    
    // UI Effects
    document.getElementById('systemStatus').innerHTML = '<i class="fa-solid fa-triangle-exclamation"></i> DANGER DETECTED';
    document.getElementById('systemStatus').className = 'status-badge pulse-danger';
    
    if(currentTemp > thresholds.tempMax) document.getElementById('tempCard').classList.add('danger-state');
    if(currentGas > thresholds.gasMax) document.getElementById('gasCard').classList.add('danger-state');
    
    // Turn on Fan
    document.getElementById('fanIcon').classList.add('spin');
    document.getElementById('fanStatus').innerText = 'ON (EXHAUST)';
    document.getElementById('fanCard').classList.add('active-fan');
    document.getElementById('fanSub').innerText = 'Activated to clear gases';

    addAlertToTable('Warning: Spoilage Limit Exceeded', 'danger', 'Fan Activated & SMS Sent');
}

function clearAlertState() {
    if(!isDanger) return;
    isDanger = false;
    
    document.getElementById('systemStatus').innerHTML = '<i class="fa-solid fa-circle-check"></i> System Normal';
    document.getElementById('systemStatus').className = 'status-badge pulse-safe';
    
    document.getElementById('tempCard').classList.remove('danger-state');
    document.getElementById('gasCard').classList.remove('danger-state');
    
    // Turn off Fan
    document.getElementById('fanIcon').classList.remove('spin');
    document.getElementById('fanStatus').innerText = 'OFF';
    document.getElementById('fanCard').classList.remove('active-fan');
    document.getElementById('fanSub').innerText = 'Waiting for triggers';

    addAlertToTable('Environment Restored to Optimal', 'success', 'Fan Disabled');
}

function addAlertToTable(msg, type, action) {
    const tbody = document.getElementById('alertsBody');
    const timeStr = new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
    
    const tr = document.createElement('tr');
    tr.innerHTML = `
        <td>${timeStr}</td>
        <td>${msg}</td>
        <td><span class="badge badge-${type}">${type.toUpperCase()}</span></td>
        <td>${action}</td>
    `;
    
    tbody.insertBefore(tr, tbody.firstChild);
}
