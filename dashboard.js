// ===== DASHBOARD CONTROLLER =====
// UI interactions and data display management

// Initialize dashboard on page load
document.addEventListener('DOMContentLoaded', function() {
    initializeDashboard();
    setupEventListeners();
    startSimulation();
});

function initializeDashboard() {
    logEvent('info', 'Dashboard initialized - Smart Acoustic Swarm System Online');
    updateSystemTime();
    setInterval(updateSystemTime, 1000);
}

function updateSystemTime() {
    const now = new Date();
    const timeString = now.toLocaleTimeString();
    document.getElementById('system-time').textContent = `System Time: ${timeString}`;
}

function setupEventListeners() {
    // Deploy Floater button
    document.getElementById('deployFloater').addEventListener('click', function() {
        const floater = waterNetwork.deployFloater();
        if (floater) {
            simState.totalFloatersDeployed++;
            logEvent('success', `Floater ${floater.id} deployed successfully at Node N1`);
            logEvent('info', `Battery: ${floater.battery}%, Status: ${floater.status}`);
        } else {
            logEvent('error', 'Cannot deploy floater: Maximum limit reached (50 active floaters)');
        }
    });

    // Simulate Leak button
    document.getElementById('simulateLeak').addEventListener('click', function() {
        const leak = waterNetwork.simulateLeak();
        logEvent('warning', `Leak ${leak.id} simulated on pipe ${leak.pipe}`);
        logEvent('warning', `Severity: ${(leak.severity * 100).toFixed(0)}%, Flow Rate: ${leak.flowRate.toFixed(2)} L/s`);
    });

    // Reset Simulation button
    document.getElementById('resetSimulation').addEventListener('click', function() {
        if (confirm('Are you sure you want to reset the entire simulation?')) {
            waterNetwork.reset();
            simState.totalLeaksDetected = 0;
            simState.totalFloatersDeployed = 0;
            simState.nrwReduction = 0;
            clearLeakResults();
            logEvent('info', 'System reset completed - All data cleared');
        }
    });

    // Flow Speed slider
    document.getElementById('flowSpeed').addEventListener('input', function(e) {
        const speed = parseInt(e.target.value);
        waterNetwork.flowSpeed = speed;
        document.getElementById('flowSpeedValue').textContent = speed;
        
        // Update all floaters' velocity
        waterNetwork.floaters.forEach(floater => {
            floater.velocity = speed;
        });
        
        logEvent('info', `Flow speed adjusted to ${speed} m/s`);
    });
}

function startSimulation() {
    // Start both simulation and visualization loops
    updateSimulation();
    renderVisualization();
    
    // Start UI update loop
    setInterval(updateUI, 100); // Update UI 10 times per second
}

function updateUI() {
    updateFloaterList();
    updateAcousticStatus();
    updatePressureStatus();
    updateCorrelationStatus();
    updateLeakResults();
}

function updateFloaterList() {
    const listContainer = document.getElementById('floaterList');
    
    if (waterNetwork.floaters.length === 0) {
        listContainer.innerHTML = '<p class="no-data">No floaters deployed. Click "Deploy New Floater" to start.</p>';
        return;
    }

    listContainer.innerHTML = '';
    
    waterNetwork.floaters.forEach(floater => {
        const floaterDiv = document.createElement('div');
        floaterDiv.className = 'floater-item';
        
        const statusClass = floater.status === 'active' ? 'status' : 
                           floater.status === 'depleted' ? 'status-warning' : 'status-error';
        
        const currentPipe = waterNetwork.pipes.find(p => p.id === floater.currentPipe);
        const pipeInfo = currentPipe ? currentPipe.id : 'Unknown';
        
        floaterDiv.innerHTML = `
            <h4>${floater.id}</h4>
            <p><strong>Status:</strong> <span class="${statusClass}">${floater.status.toUpperCase()}</span></p>
            <p><strong>Current Pipe:</strong> ${pipeInfo}</p>
            <p><strong>Position:</strong> (${floater.x.toFixed(0)}, ${floater.y.toFixed(0)})</p>
            <p><strong>Battery:</strong> <span class="battery">${floater.battery.toFixed(1)}%</span></p>
            <p><strong>Distance Traveled:</strong> ${floater.distanceTraveled.toFixed(1)} m</p>
            <p><strong>Acoustic Samples:</strong> ${floater.acousticData.length}</p>
            <p><strong>Pressure Samples:</strong> ${floater.pressureData.length}</p>
        `;
        
        listContainer.appendChild(floaterDiv);
    });
}

function updateAcousticStatus() {
    // Calculate overall anomaly score
    let totalAnomaly = 0;
    let sampleCount = 0;
    
    waterNetwork.floaters.forEach(floater => {
        floater.acousticData.forEach(data => {
            // Anomaly is deviation from normal amplitude
            const normalAmplitude = 0.15;
            const deviation = Math.abs(data.amplitude - normalAmplitude);
            totalAnomaly += deviation;
            sampleCount++;
        });
    });
    
    const avgAnomaly = sampleCount > 0 ? totalAnomaly / sampleCount : 0;
    const anomalyScore = Math.min(avgAnomaly * 10, 1.0);
    
    document.getElementById('anomalyScore').textContent = anomalyScore.toFixed(2);
    
    let statusText = 'Normal Operation';
    if (anomalyScore > 0.7) {
        statusText = 'High Anomaly Detected - Investigating';
    } else if (anomalyScore > 0.4) {
        statusText = 'Moderate Anomaly Detected - Monitoring';
    }
    
    document.getElementById('acousticStatus').textContent = statusText;
}

function updatePressureStatus() {
    // Calculate average pressure and transient events
    let totalPressure = 0;
    let sampleCount = 0;
    let transientCount = 0;
    
    waterNetwork.floaters.forEach(floater => {
        floater.pressureData.forEach((data, i) => {
            totalPressure += data.pressure;
            sampleCount++;
            
            // Check for transients (rapid pressure changes)
            if (i > 0) {
                const prevPressure = floater.pressureData[i - 1].pressure;
                if (Math.abs(data.pressure - prevPressure) > 0.5) {
                    transientCount++;
                }
            }
        });
    });
    
    const avgPressure = sampleCount > 0 ? totalPressure / sampleCount : 4.2;
    
    document.getElementById('avgPressure').textContent = avgPressure.toFixed(2);
    document.getElementById('transientEvents').textContent = transientCount;
    
    const pressureStatus = document.getElementById('pressureStatus');
    if (avgPressure < 3.5) {
        pressureStatus.textContent = 'CRITICAL - Low Pressure';
        pressureStatus.className = 'status-critical';
    } else if (avgPressure < 3.8 || avgPressure > 4.8) {
        pressureStatus.textContent = 'WARNING - Abnormal';
        pressureStatus.className = 'status-warning';
    } else {
        pressureStatus.textContent = 'Normal';
        pressureStatus.className = 'status-normal';
    }
}

function updateCorrelationStatus() {
    if (waterNetwork.floaters.length < 2) {
        document.getElementById('peakCorrelation').textContent = '0.00';
        document.getElementById('timeDelay').textContent = '0';
        document.getElementById('estimatedDistance').textContent = '--';
        return;
    }
    
    // Get correlation data from last analysis
    const f1 = waterNetwork.floaters[0];
    const f2 = waterNetwork.floaters[1];
    
    if (f1.acousticData.length > 0 && f2.acousticData.length > 0) {
        const correlation = waterNetwork.calculateCrossCorrelation(
            f1.acousticData,
            f2.acousticData
        );
        
        document.getElementById('peakCorrelation').textContent = correlation.peak.toFixed(2);
        document.getElementById('timeDelay').textContent = correlation.timeDelay;
        
        // Estimate distance using time delay and sound speed in water (~1480 m/s)
        const soundSpeed = 1480; // m/s
        const distance = Math.abs(correlation.timeDelay / 1000 * soundSpeed);
        document.getElementById('estimatedDistance').textContent = distance.toFixed(1) + ' m';
    }
}

function updateLeakResults() {
    const resultsContainer = document.getElementById('leakResults');
    const detectedLeaks = waterNetwork.leaks.filter(l => l.detected);
    
    if (detectedLeaks.length === 0) {
        if (waterNetwork.leaks.length > 0) {
            resultsContainer.innerHTML = `
                <p class="no-data">
                    ${waterNetwork.leaks.length} leak(s) present but not yet detected. 
                    Deploy more floaters for better detection coverage.
                </p>
            `;
        } else {
            resultsContainer.innerHTML = '<p class="no-data">No leaks detected. System monitoring...</p>';
        }
        return;
    }
    
    resultsContainer.innerHTML = '';
    
    detectedLeaks.forEach(leak => {
        const leakDiv = document.createElement('div');
        leakDiv.className = 'leak-item';
        
        const severityClass = leak.severity > 0.7 ? 'severity-high' :
                             leak.severity > 0.4 ? 'severity-medium' : 'severity-low';
        
        const severityLabel = leak.severity > 0.7 ? 'HIGH' :
                             leak.severity > 0.4 ? 'MEDIUM' : 'LOW';
        
        const detectionTime = new Date(leak.detectedAt).toLocaleTimeString();
        const estimatedPos = leak.estimatedPosition || { x: 0, y: 0 };
        
        leakDiv.innerHTML = `
            <h4>Leak Detected: ${leak.id}</h4>
            <p><strong>Severity:</strong> <span class="leak-severity ${severityClass}">${severityLabel}</span> (${(leak.severity * 100).toFixed(0)}%)</p>
            <p><strong>Pipe:</strong> ${leak.pipe}</p>
            <p><strong>Actual Position:</strong> (${leak.x.toFixed(1)}, ${leak.y.toFixed(1)})</p>
            <p><strong>Estimated Position:</strong> (${estimatedPos.x.toFixed(1)}, ${estimatedPos.y.toFixed(1)})</p>
            <p><strong>Localization Error:</strong> ${leak.localizationError.toFixed(2)} meters</p>
            <p><strong>Flow Rate:</strong> ${leak.flowRate.toFixed(2)} L/s</p>
            <p><strong>Detected At:</strong> ${detectionTime}</p>
            <p><strong>Recommended Action:</strong> Dispatch maintenance team to inspect location</p>
        `;
        
        resultsContainer.appendChild(leakDiv);
    });
}

function clearLeakResults() {
    const resultsContainer = document.getElementById('leakResults');
    resultsContainer.innerHTML = '<p class="no-data">No leaks detected. System monitoring...</p>';
}

// Auto-deploy initial floaters after a short delay
setTimeout(function() {
    logEvent('info', 'Auto-deploying initial floaters for system demonstration...');
    
    // Deploy 3 floaters
    for (let i = 0; i < 3; i++) {
        setTimeout(function() {
            document.getElementById('deployFloater').click();
        }, i * 1000);
    }
    
    // Simulate a leak after 5 seconds
    setTimeout(function() {
        document.getElementById('simulateLeak').click();
    }, 5000);
    
    // Simulate another leak after 15 seconds
    setTimeout(function() {
        document.getElementById('simulateLeak').click();
    }, 15000);
    
}, 2000);

// Send data to PHP backend periodically
setInterval(function() {
    sendDataToBackend();
}, 5000);

function sendDataToBackend() {
    const data = {
        timestamp: Date.now(),
        floaters: waterNetwork.floaters.map(f => ({
            id: f.id,
            status: f.status,
            battery: f.battery,
            position: { x: f.x, y: f.y },
            distanceTraveled: f.distanceTraveled
        })),
        leaks: waterNetwork.leaks.filter(l => l.detected).map(l => ({
            id: l.id,
            severity: l.severity,
            position: { x: l.x, y: l.y },
            detected: l.detected,
            localizationError: l.localizationError
        })),
        kpis: {
            accuracy: document.getElementById('kpi-accuracy').textContent,
            leaksDetected: simState.totalLeaksDetected,
            nrwReduction: simState.nrwReduction,
            costPerKm: simState.costPerKm
        }
    };

    // Send to PHP backend
    fetch('api/save_data.php', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(data)
    })
    .then(response => response.json())
    .then(result => {
        if (result.success) {
            console.log('Data saved to backend successfully');
        }
    })
    .catch(error => {
        console.error('Error saving data to backend:', error);
    });
}

// Export for debugging
window.debugInfo = function() {
    console.log('=== SYSTEM DEBUG INFO ===');
    console.log('Active Floaters:', waterNetwork.floaters.length);
    console.log('Total Leaks:', waterNetwork.leaks.length);
    console.log('Detected Leaks:', waterNetwork.leaks.filter(l => l.detected).length);
    console.log('Simulation State:', simState);
    console.log('Network:', waterNetwork);
};
