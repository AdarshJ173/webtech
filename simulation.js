// ===== CLEAN SIMULATION ENGINE =====
// Smart Acoustic Swarm - SIMPLE & WORKING

class WaterPipeNetwork {
    constructor() {
        this.pipes = [];
        this.nodes = [];
        this.valves = [];
        this.leaks = [];
        this.floaters = [];
        this.flowSpeed = 5;
        this.initializeNetwork();
    }

    initializeNetwork() {
        // CRITICAL: Main pipe MUST be split into segments at junctions!
        this.pipes = [
            // Main horizontal pipe segments
            { id: 'P1a', start: {x: 50, y: 300}, end: {x: 200, y: 300}, length: 150 },
            { id: 'P1b', start: {x: 200, y: 300}, end: {x: 400, y: 300}, length: 200 },
            { id: 'P1c', start: {x: 400, y: 300}, end: {x: 600, y: 300}, length: 200 },
            { id: 'P1d', start: {x: 600, y: 300}, end: {x: 750, y: 300}, length: 150 },
            // Branches
            { id: 'P2', start: {x: 200, y: 300}, end: {x: 200, y: 100}, length: 200 },
            { id: 'P3', start: {x: 400, y: 300}, end: {x: 400, y: 500}, length: 200 },
            { id: 'P4', start: {x: 600, y: 300}, end: {x: 600, y: 150}, length: 150 },
            { id: 'P5', start: {x: 200, y: 100}, end: {x: 400, y: 100}, length: 200 },
            { id: 'P6', start: {x: 600, y: 150}, end: {x: 700, y: 150}, length: 100 }
        ];

        this.nodes = [
            { id: 'N1', x: 50, y: 300 },
            { id: 'N2', x: 200, y: 300 },  // Junction: P1a, P1b, P2
            { id: 'N3', x: 400, y: 300 },  // Junction: P1b, P1c, P3
            { id: 'N4', x: 600, y: 300 },  // Junction: P1c, P1d, P4
            { id: 'N5', x: 750, y: 300 },
            { id: 'N6', x: 200, y: 100 },
            { id: 'N7', x: 400, y: 100 },
            { id: 'N8', x: 400, y: 500 },
            { id: 'N9', x: 600, y: 150 },
            { id: 'N10', x: 700, y: 150 }
        ];

        this.valves = [
            { id: 'V1', x: 300, y: 300, pipe: 'P1b', status: 'open' },
            { id: 'V2', x: 500, y: 300, pipe: 'P1c', status: 'open' },
            { id: 'V3', x: 200, y: 200, pipe: 'P2', status: 'open' }
        ];
    }

    deployFloater() {
        if (this.floaters.filter(f => f.status === 'active').length >= 50) {
            console.warn('Max 50 floaters');
            return null;
        }

        const floater = {
            id: 'F' + (this.floaters.length + 1),
            x: 50,
            y: 300,
            currentPipe: 'P1a',
            progress: 0.15,  // Start well away from boundaries
            velocity: this.flowSpeed,
            battery: 100,
            status: 'active',
            distanceTraveled: 0,
            acousticData: [],
            pressureData: [],
            timestamp: Date.now()
        };

        this.floaters.push(floater);
        logEvent('success', `Floater ${floater.id} deployed`);
        return floater;
    }

    updateFloaters(deltaTime) {
        const floatersCopy = [...this.floaters];
        
        floatersCopy.forEach(floater => {
            if (floater.status !== 'active') return;

            const pipe = this.pipes.find(p => p.id === floater.currentPipe);
            if (!pipe) return;

            // Simple forward movement
            const step = (floater.velocity * deltaTime) / pipe.length;
            floater.progress += step;

            // Update position
            floater.x = pipe.start.x + (pipe.end.x - pipe.start.x) * floater.progress;
            floater.y = pipe.start.y + (pipe.end.y - pipe.start.y) * floater.progress;
            floater.distanceTraveled += floater.velocity * deltaTime;

            // Data collection
            this.collectAcousticData(floater);
            this.collectPressureData(floater);

            // Battery
            floater.battery -= 0.005 * deltaTime;
            if (floater.battery <= 0) {
                floater.status = 'depleted';
                floater.battery = 0;
            }

            // Junction detection - reached end of pipe
            if (floater.progress >= 0.95) {
                floater.x = pipe.end.x;
                floater.y = pipe.end.y;
                this.handleJunction(floater);
            }
        });
    }

    handleJunction(floater) {
        const pos = { x: floater.x, y: floater.y };
        
        // Find all connected pipes (excluding current)
        const nextPipes = this.pipes.filter(p => {
            const atStart = Math.abs(p.start.x - pos.x) < 5 && Math.abs(p.start.y - pos.y) < 5;
            const atEnd = Math.abs(p.end.x - pos.x) < 5 && Math.abs(p.end.y - pos.y) < 5;
            return (atStart || atEnd) && p.id !== floater.currentPipe;
        });

        console.log(`Floater ${floater.id} at junction (${pos.x}, ${pos.y}): ${nextPipes.length} pipes found`);

        if (nextPipes.length === 0) {
            floater.status = 'reached_end';
            logEvent('warning', `Floater ${floater.id} reached end`);
            return;
        }

        // SPLIT for each additional pipe
        for (let i = 1; i < nextPipes.length; i++) {
            const clone = this.createClone(floater, nextPipes[i], pos);
            this.floaters.push(clone);
            logEvent('info', `${floater.id} split → ${clone.id}`);
        }

        // Move original floater to first pipe
        this.moveToNextPipe(floater, nextPipes[0], pos);
    }

    createClone(original, targetPipe, pos) {
        const atStart = Math.abs(targetPipe.start.x - pos.x) < 5 && 
                       Math.abs(targetPipe.start.y - pos.y) < 5;

        return {
            id: original.id + '.' + Math.floor(Math.random() * 1000),
            x: pos.x,
            y: pos.y,
            currentPipe: targetPipe.id,
            progress: atStart ? 0.15 : 0.85,
            velocity: original.velocity,
            battery: original.battery,
            status: 'active',
            distanceTraveled: original.distanceTraveled,
            acousticData: [...original.acousticData],
            pressureData: [...original.pressureData],
            timestamp: Date.now()
        };
    }

    moveToNextPipe(floater, nextPipe, pos) {
        const atStart = Math.abs(nextPipe.start.x - pos.x) < 5 && 
                       Math.abs(nextPipe.start.y - pos.y) < 5;
        
        floater.currentPipe = nextPipe.id;
        floater.progress = atStart ? 0.15 : 0.85;
    }

    collectAcousticData(floater) {
        let amplitude = 0.1 + Math.random() * 0.05;
        let frequency = 50 + Math.random() * 20;

        this.leaks.forEach(leak => {
            const dist = Math.sqrt(Math.pow(floater.x - leak.x, 2) + Math.pow(floater.y - leak.y, 2));
            if (dist < 100) {
                const factor = leak.severity * (1 - dist / 100);
                amplitude += factor;
                frequency += 200 * factor;
            }
        });

        floater.acousticData.push({
            timestamp: Date.now(),
            frequency,
            amplitude,
            position: { x: floater.x, y: floater.y }
        });

        if (floater.acousticData.length > 100) floater.acousticData.shift();
    }

    collectPressureData(floater) {
        let pressure = 4.2 + Math.random() * 0.3;

        this.leaks.forEach(leak => {
            const dist = Math.sqrt(Math.pow(floater.x - leak.x, 2) + Math.pow(floater.y - leak.y, 2));
            if (dist < 150) {
                pressure -= leak.severity * 0.5 * (1 - dist / 150);
            }
        });

        floater.pressureData.push({
            timestamp: Date.now(),
            pressure,
            position: { x: floater.x, y: floater.y }
        });

        if (floater.pressureData.length > 100) floater.pressureData.shift();
    }

    simulateLeak() {
        const pipe = this.pipes[Math.floor(Math.random() * this.pipes.length)];
        const t = Math.random();

        const leak = {
            id: 'L' + (this.leaks.length + 1),
            x: pipe.start.x + (pipe.end.x - pipe.start.x) * t,
            y: pipe.start.y + (pipe.end.y - pipe.start.y) * t,
            severity: 0.3 + Math.random() * 0.7,
            pipe: pipe.id,
            detected: false,
            flowRate: 0.5 + Math.random() * 2.5,
            timestamp: Date.now()
        };

        this.leaks.push(leak);
        logEvent('warning', `Leak ${leak.id} on ${leak.pipe}`);
        return leak;
    }

    crossCorrelationAnalysis() {
        if (this.floaters.length < 2) return [];
        const detected = [];

        this.leaks.forEach(leak => {
            if (leak.detected) return;

            const nearby = this.floaters.filter(f => 
                f.acousticData.some(d => {
                    const dist = Math.sqrt(Math.pow(d.position.x - leak.x, 2) + Math.pow(d.position.y - leak.y, 2));
                    return dist < 150;
                })
            );

            if (nearby.length >= 2) {
                const corr = this.calculateCrossCorrelation(nearby[0].acousticData, nearby[1].acousticData);
                if (corr.peak > 0.7) {
                    const est = this.estimatePosition(nearby);
                    leak.detected = true;
                    leak.detectedAt = Date.now();
                    leak.estimatedPosition = est;
                    leak.localizationError = Math.sqrt(Math.pow(leak.x - est.x, 2) + Math.pow(leak.y - est.y, 2));
                    detected.push({ leak, correlation: corr, floaters: nearby.map(f => f.id) });
                }
            }
        });

        return detected;
    }

    calculateCrossCorrelation(d1, d2) {
        if (d1.length === 0 || d2.length === 0) return { peak: 0, timeDelay: 0 };
        
        let maxCorr = 0, bestDelay = 0;
        for (let delay = -10; delay <= 10; delay++) {
            let sum = 0, count = 0;
            for (let i = 0; i < d1.length; i++) {
                const j = i + delay;
                if (j >= 0 && j < d2.length) {
                    sum += d1[i].amplitude * d2[j].amplitude;
                    count++;
                }
            }
            const corr = count > 0 ? sum / count : 0;
            if (corr > maxCorr) {
                maxCorr = corr;
                bestDelay = delay;
            }
        }
        return { peak: Math.min(maxCorr * 2, 1), timeDelay: bestDelay * 10 };
    }

    estimatePosition(floaters) {
        let totalWeight = 0, weightedX = 0, weightedY = 0;
        floaters.forEach(f => {
            f.acousticData.forEach(d => {
                weightedX += d.position.x * d.amplitude;
                weightedY += d.position.y * d.amplitude;
                totalWeight += d.amplitude;
            });
        });
        return { x: weightedX / totalWeight, y: weightedY / totalWeight };
    }

    reset() {
        this.floaters = [];
        this.leaks = [];
        this.initializeNetwork();
    }
}

// Global instance
const waterNetwork = new WaterPipeNetwork();

const simState = {
    running: true,
    lastUpdate: Date.now(),
    totalLeaksDetected: 0,
    totalFloatersDeployed: 0,
    nrwReduction: 0,
    costPerKm: 0,
    uptime: 100
};

function updateSimulation() {
    if (!simState.running) return;

    const now = Date.now();
    const deltaTime = (now - simState.lastUpdate) / 1000;
    simState.lastUpdate = now;

    waterNetwork.updateFloaters(deltaTime);

    // Cleanup
    const inactive = waterNetwork.floaters.filter(f => f.status !== 'active');
    if (inactive.length > 20) {
        waterNetwork.floaters = waterNetwork.floaters.filter(f => 
            f.status === 'active' || inactive.indexOf(f) >= inactive.length - 20
        );
    }

    // Leak detection
    const detected = waterNetwork.crossCorrelationAnalysis();
    detected.forEach(d => {
        simState.totalLeaksDetected++;
        logEvent('success', `Leak ${d.leak.id} detected! Error: ${d.leak.localizationError.toFixed(2)}m`);
    });

    updateKPIs();
    requestAnimationFrame(updateSimulation);
}

function updateKPIs() {
    const detected = waterNetwork.leaks.filter(l => l.detected);
    let avgError = 2.3;
    if (detected.length > 0) {
        avgError = detected.reduce((sum, l) => sum + l.localizationError, 0) / detected.length;
    }
    document.getElementById('kpi-accuracy').textContent = `± ${avgError.toFixed(1)} m`;
    document.getElementById('kpi-leaks').textContent = simState.totalLeaksDetected;
    simState.nrwReduction = Math.min(simState.totalLeaksDetected * 5, 40);
    document.getElementById('kpi-nrw').textContent = `${simState.nrwReduction.toFixed(1)}%`;
    
    const totalDist = waterNetwork.floaters.reduce((sum, f) => sum + f.distanceTraveled, 0) / 1000;
    simState.costPerKm = totalDist > 0 ? Math.max(50, 500 / totalDist) : 0;
    document.getElementById('kpi-cost').textContent = `$${simState.costPerKm.toFixed(0)}`;
    
    const active = waterNetwork.floaters.filter(f => f.status === 'active').length;
    document.getElementById('kpi-floaters').textContent = active;
    document.getElementById('kpi-uptime').textContent = `${simState.uptime}%`;
}

function logEvent(type, message) {
    const log = document.getElementById('systemLog');
    const time = new Date().toLocaleTimeString();
    const entry = document.createElement('div');
    entry.className = `log-entry log-${type}`;
    entry.innerHTML = `<span class="log-time">${time}</span><span class="log-message">${message}</span>`;
    log.insertBefore(entry, log.firstChild);
    while (log.children.length > 50) log.removeChild(log.lastChild);
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = { waterNetwork, simState, updateSimulation, logEvent };
}
