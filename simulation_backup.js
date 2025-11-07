// ===== SIMULATION ENGINE =====
// Smart Acoustic Swarm for Urban Water - Core Simulation Logic

class WaterPipeNetwork {
    constructor() {
        this.pipes = [];
        this.nodes = [];
        this.valves = [];
        this.leaks = [];
        this.floaters = [];
        this.flowSpeed = 5; // m/s
        this.initializeNetwork();
    }

    initializeNetwork() {
        // Create a realistic pipe network layout
        // Main pipe with branches
        this.pipes = [
            // Main horizontal pipe - SPLIT INTO SEGMENTS AT JUNCTIONS!
            { id: 'P1a', start: {x: 50, y: 300}, end: {x: 200, y: 300}, length: 150, diameter: 300 },
            { id: 'P1b', start: {x: 200, y: 300}, end: {x: 400, y: 300}, length: 200, diameter: 300 },
            { id: 'P1c', start: {x: 400, y: 300}, end: {x: 600, y: 300}, length: 200, diameter: 300 },
            { id: 'P1d', start: {x: 600, y: 300}, end: {x: 750, y: 300}, length: 150, diameter: 300 },
            // Branch 1 - upward
            { id: 'P2', start: {x: 200, y: 300}, end: {x: 200, y: 100}, length: 200, diameter: 150 },
            // Branch 2 - downward
            { id: 'P3', start: {x: 400, y: 300}, end: {x: 400, y: 500}, length: 200, diameter: 150 },
            // Branch 3 - upward
            { id: 'P4', start: {x: 600, y: 300}, end: {x: 600, y: 150}, length: 150, diameter: 150 },
            // Secondary horizontal
            { id: 'P5', start: {x: 200, y: 100}, end: {x: 400, y: 100}, length: 200, diameter: 100 },
            // Connecting pipe
            { id: 'P6', start: {x: 600, y: 150}, end: {x: 700, y: 150}, length: 100, diameter: 100 }
        ];

        // Gateway nodes at junctions
        this.nodes = [
            { id: 'N1', x: 50, y: 300, type: 'gateway', connected: ['P1a'] },
            { id: 'N2', x: 200, y: 300, type: 'gateway', connected: ['P1a', 'P1b', 'P2'] },
            { id: 'N3', x: 400, y: 300, type: 'gateway', connected: ['P1b', 'P1c', 'P3'] },
            { id: 'N4', x: 600, y: 300, type: 'gateway', connected: ['P1c', 'P1d', 'P4'] },
            { id: 'N5', x: 750, y: 300, type: 'gateway', connected: ['P1d'] },
            { id: 'N6', x: 200, y: 100, type: 'gateway', connected: ['P2', 'P5'] },
            { id: 'N7', x: 400, y: 100, type: 'gateway', connected: ['P5'] },
            { id: 'N8', x: 400, y: 500, type: 'gateway', connected: ['P3'] },
            { id: 'N9', x: 600, y: 150, type: 'gateway', connected: ['P4', 'P6'] },
            { id: 'N10', x: 700, y: 150, type: 'gateway', connected: ['P6'] }
        ];

        // Valves
        this.valves = [
            { id: 'V1', x: 300, y: 300, pipe: 'P1b', status: 'open' },
            { id: 'V2', x: 500, y: 300, pipe: 'P1c', status: 'open' },
            { id: 'V3', x: 200, y: 200, pipe: 'P2', status: 'open' }
        ];
    }

    deployFloater(startNode = null) {
        // Limit total floaters to prevent performance issues
        const activeFloaters = this.floaters.filter(f => f.status === 'active').length;
        if (activeFloaters >= 50) {
            console.warn('Maximum floater limit reached (50 active floaters)');
            return null;
        }
        
        const floaterId = 'F' + (this.floaters.length + 1);
        const node = startNode || this.nodes[0];
        
        const floater = {
            id: floaterId,
            x: node.x,
            y: node.y,
            velocity: this.flowSpeed,
            currentPipe: 'P1a', // Start on first segment
            battery: 100,
            status: 'active',
            acousticData: [],
            pressureData: [],
            timestamp: Date.now(),
            distanceTraveled: 0,
            progress: 0.1, // Start at 10% to avoid threshold
            previousPipe: null, // Track where we came from
            hasMovedOnce: false // Track if floater has moved at least once
        };
        
        this.floaters.push(floater);
        return floater;
    }

    updateFloaters(deltaTime) {
        // Use a copy to avoid modifying array while iterating
        const floatersCopy = [...this.floaters];
        
        floatersCopy.forEach(floater => {
            if (floater.status !== 'active') return;

            // Find current pipe
            const pipe = this.pipes.find(p => p.id === floater.currentPipe);
            if (!pipe) return;

            // Update progress along pipe
            const distancePerFrame = (floater.velocity * deltaTime) / pipe.length;
            
            // Always move forward along the pipe
            // Direction is determined by initial progress (0 = start to end, 1 = end to start)
            if (floater.progress < 0.5) {
                // Moving from start to end (0 → 1)
                floater.progress += distancePerFrame;
            } else {
                // Moving from end to start (1 → 0)
                floater.progress -= distancePerFrame;
            }

            // Clamp progress for position calculation
            const clampedProgress = Math.max(0, Math.min(1, floater.progress));
            
            // Update position
            floater.x = pipe.start.x + (pipe.end.x - pipe.start.x) * clampedProgress;
            floater.y = pipe.start.y + (pipe.end.y - pipe.start.y) * clampedProgress;
            floater.distanceTraveled += floater.velocity * deltaTime;

            // Collect acoustic data
            this.collectAcousticData(floater);
            
            // Collect pressure data
            this.collectPressureData(floater);

            // Battery drain (slower, more realistic)
            floater.battery -= 0.005 * deltaTime;
            if (floater.battery <= 0) {
                floater.status = 'depleted';
                floater.battery = 0;
            }

            // Mark that floater has moved at least once
            if (!floater.hasMovedOnce && floater.progress > 0.1) {
                floater.hasMovedOnce = true;
            }
            
            // Check if reached end of pipe (either direction)
            // Only trigger if floater has moved at least once (prevents immediate junction at spawn)
            const threshold = 0.05; // 5% threshold
            if (floater.hasMovedOnce && (floater.progress >= (1.0 - threshold) || floater.progress <= threshold)) {
                // Snap to exact node position
                if (floater.progress >= (1.0 - threshold)) {
                    floater.x = pipe.end.x;
                    floater.y = pipe.end.y;
                    floater.progress = 1.0; // Ensure exact value
                    console.log(`Floater ${floater.id} reached END of pipe ${pipe.id} at (${floater.x}, ${floater.y})`);
                } else if (floater.progress <= threshold) {
                    floater.x = pipe.start.x;
                    floater.y = pipe.start.y;
                    floater.progress = 0.0; // Ensure exact value
                    console.log(`Floater ${floater.id} reached START of pipe ${pipe.id} at (${floater.x}, ${floater.y})`);
                }
                this.handleFloaterAtNode(floater);
            }
        });
    }

    handleFloaterAtNode(floater) {
        const tolerance = 10; // Increased tolerance for better junction detection
        const currentPos = { x: Math.round(floater.x), y: Math.round(floater.y) };
        
        console.log(`\n=== Floater ${floater.id} at junction: (${currentPos.x}, ${currentPos.y}) from pipe ${floater.currentPipe} ===`);
        
        // Find all pipes connected to current position
        const connectedPipes = this.pipes.filter(p => {
            const startMatch = Math.abs(p.start.x - currentPos.x) < tolerance && 
                             Math.abs(p.start.y - currentPos.y) < tolerance;
            const endMatch = Math.abs(p.end.x - currentPos.x) < tolerance && 
                           Math.abs(p.end.y - currentPos.y) < tolerance;
            const matches = (startMatch || endMatch) && p.id !== floater.currentPipe;
            
            if (matches) {
                console.log(`  Found connected pipe: ${p.id} (start: ${p.start.x},${p.start.y}, end: ${p.end.x},${p.end.y})`);
            }
            
            return matches;
        });
        
        console.log(`  Total connected pipes found: ${connectedPipes.length}`);
        
        // CRITICAL: Split floater at junctions (like water)
        if (connectedPipes.length > 1) {
            console.log(`  *** JUNCTION DETECTED - Splitting floater ${floater.id} into ${connectedPipes.length} branches ***`);
            // Clone floater for each branch except the first
            for (let i = 1; i < connectedPipes.length; i++) {
                const clonedFloater = this.cloneFloater(floater, connectedPipes[i], currentPos, tolerance);
                this.floaters.push(clonedFloater);
                console.log(`  Created clone: ${clonedFloater.id} on pipe ${connectedPipes[i].id}`);
                logEvent('info', `Floater ${floater.id} split → ${clonedFloater.id} at junction`);
            }
        } else if (connectedPipes.length === 1) {
            console.log(`  Single pipe connection - continuing flow`);
        } else {
            console.log(`  *** NO CONNECTED PIPES - DEAD END ***`);
        }
        
        // Move original floater to first available pipe
        if (connectedPipes.length > 0) {
            const nextPipe = connectedPipes[0];
            this.moveFloaterToPipe(floater, nextPipe, currentPos, tolerance);
            console.log(`  Original floater ${floater.id} moved to pipe ${nextPipe.id}, progress: ${floater.progress}`);
        } else {
            // No more pipes - reached end
            floater.status = 'reached_end';
            logEvent('warning', `Floater ${floater.id} reached network end`);
        }
        console.log(`=== End junction handling ===\n`);
    }
    
    cloneFloater(original, targetPipe, currentPos, tolerance) {
        // Create a clone of the floater for branching
        const cloneId = original.id + '.' + (Math.random() * 1000).toFixed(0);
        
        // Set correct starting progress based on entry point
        const startMatch = Math.abs(targetPipe.start.x - currentPos.x) < tolerance && 
                         Math.abs(targetPipe.start.y - currentPos.y) < tolerance;
        const initialProgress = startMatch ? 0.1 : 0.9; // Well clear of thresholds
        
        const clone = {
            id: cloneId,
            x: currentPos.x,
            y: currentPos.y,
            velocity: original.velocity,
            currentPipe: targetPipe.id,
            battery: original.battery,
            status: 'active',
            acousticData: [...original.acousticData],
            pressureData: [...original.pressureData],
            timestamp: Date.now(),
            distanceTraveled: original.distanceTraveled,
            progress: initialProgress,
            previousPipe: original.currentPipe,
            hasMovedOnce: false // Clones also need to move before junction check
        };
        
        return clone;
    }
    
    moveFloaterToPipe(floater, nextPipe, currentPos, tolerance) {
        floater.previousPipe = floater.currentPipe;
        floater.currentPipe = nextPipe.id;
        
        // Determine if entering from start or end of pipe
        const startMatch = Math.abs(nextPipe.start.x - currentPos.x) < tolerance && 
                         Math.abs(nextPipe.start.y - currentPos.y) < tolerance;
        
        // Set progress: well clear of thresholds to avoid immediate re-trigger
        if (startMatch) {
            floater.progress = 0.1; // Start at 10%
        } else {
            floater.progress = 0.9; // Start at 90%
        }
        
        // Reset movement flag so junction check works on this pipe
        floater.hasMovedOnce = false;
    }

    collectAcousticData(floater) {
        // Generate acoustic signature
        let baseFrequency = 50 + Math.random() * 20; // Hz
        let amplitude = 0.1 + Math.random() * 0.05;

        // Check for nearby leaks and add anomaly
        this.leaks.forEach(leak => {
            const distance = Math.sqrt(
                Math.pow(floater.x - leak.x, 2) + 
                Math.pow(floater.y - leak.y, 2)
            );

            if (distance < 100) { // Within 100 pixels
                // Add leak signature
                const leakAmplitude = leak.severity * (1 - distance / 100);
                amplitude += leakAmplitude;
                baseFrequency += 200 * leakAmplitude; // Higher frequency for leaks
            }
        });

        floater.acousticData.push({
            timestamp: Date.now(),
            frequency: baseFrequency,
            amplitude: amplitude,
            position: { x: floater.x, y: floater.y }
        });

        // Keep only last 100 samples
        if (floater.acousticData.length > 100) {
            floater.acousticData.shift();
        }
    }

    collectPressureData(floater) {
        // Simulate pressure transients
        let pressure = 4.2 + Math.random() * 0.3; // bar

        // Pressure drops near leaks
        this.leaks.forEach(leak => {
            const distance = Math.sqrt(
                Math.pow(floater.x - leak.x, 2) + 
                Math.pow(floater.y - leak.y, 2)
            );

            if (distance < 150) {
                pressure -= leak.severity * 0.5 * (1 - distance / 150);
            }
        });

        floater.pressureData.push({
            timestamp: Date.now(),
            pressure: pressure,
            position: { x: floater.x, y: floater.y }
        });

        // Keep only last 100 samples
        if (floater.pressureData.length > 100) {
            floater.pressureData.shift();
        }
    }

    simulateLeak() {
        // Create a leak at a random position on a pipe
        const randomPipe = this.pipes[Math.floor(Math.random() * this.pipes.length)];
        const t = Math.random(); // Position along pipe

        const leak = {
            id: 'L' + (this.leaks.length + 1),
            x: randomPipe.start.x + (randomPipe.end.x - randomPipe.start.x) * t,
            y: randomPipe.start.y + (randomPipe.end.y - randomPipe.start.y) * t,
            severity: 0.3 + Math.random() * 0.7, // 0.3 to 1.0
            pipe: randomPipe.id,
            detected: false,
            detectedAt: null,
            flowRate: (0.5 + Math.random() * 2.5), // L/s
            timestamp: Date.now()
        };

        this.leaks.push(leak);
        return leak;
    }

    crossCorrelationAnalysis() {
        // Perform cross-correlation between multiple floaters to detect leaks
        if (this.floaters.length < 2) return [];

        const detectedLeaks = [];

        // For each leak, try to detect using cross-correlation
        this.leaks.forEach(leak => {
            if (leak.detected) return;

            // Find floaters that have passed near the leak
            const relevantFloaters = this.floaters.filter(f => {
                return f.acousticData.some(data => {
                    const distance = Math.sqrt(
                        Math.pow(data.position.x - leak.x, 2) + 
                        Math.pow(data.position.y - leak.y, 2)
                    );
                    return distance < 150;
                });
            });

            if (relevantFloaters.length >= 2) {
                // Perform time-delay cross-correlation
                const correlation = this.calculateCrossCorrelation(
                    relevantFloaters[0].acousticData,
                    relevantFloaters[1].acousticData
                );

                if (correlation.peak > 0.7) { // Threshold for detection
                    // Calculate leak position using time delay
                    const estimatedPosition = this.estimateLeakPosition(
                        relevantFloaters,
                        correlation.timeDelay
                    );

                    leak.detected = true;
                    leak.detectedAt = Date.now();
                    leak.estimatedPosition = estimatedPosition;
                    leak.localizationError = Math.sqrt(
                        Math.pow(leak.x - estimatedPosition.x, 2) + 
                        Math.pow(leak.y - estimatedPosition.y, 2)
                    );

                    detectedLeaks.push({
                        leak: leak,
                        correlation: correlation,
                        floaters: relevantFloaters.map(f => f.id)
                    });
                }
            }
        });

        return detectedLeaks;
    }

    calculateCrossCorrelation(data1, data2) {
        // Simplified cross-correlation algorithm
        if (data1.length === 0 || data2.length === 0) {
            return { peak: 0, timeDelay: 0 };
        }

        let maxCorrelation = 0;
        let bestDelay = 0;

        // Try different time delays
        for (let delay = -10; delay <= 10; delay++) {
            let sum = 0;
            let count = 0;

            for (let i = 0; i < data1.length; i++) {
                const j = i + delay;
                if (j >= 0 && j < data2.length) {
                    // Correlate amplitudes
                    sum += data1[i].amplitude * data2[j].amplitude;
                    count++;
                }
            }

            const correlation = count > 0 ? sum / count : 0;
            if (correlation > maxCorrelation) {
                maxCorrelation = correlation;
                bestDelay = delay;
            }
        }

        return {
            peak: Math.min(maxCorrelation * 2, 1), // Normalize
            timeDelay: bestDelay * 10 // Convert to milliseconds
        };
    }

    estimateLeakPosition(floaters, timeDelay) {
        // Use triangulation based on floater positions and time delay
        // Simplified: average position weighted by acoustic amplitude
        let totalWeight = 0;
        let weightedX = 0;
        let weightedY = 0;

        floaters.forEach(floater => {
            floater.acousticData.forEach(data => {
                const weight = data.amplitude;
                weightedX += data.position.x * weight;
                weightedY += data.position.y * weight;
                totalWeight += weight;
            });
        });

        return {
            x: weightedX / totalWeight,
            y: weightedY / totalWeight
        };
    }

    reset() {
        this.floaters = [];
        this.leaks = [];
        this.initializeNetwork();
    }
}

// Create global network instance
const waterNetwork = new WaterPipeNetwork();

// Simulation state
const simState = {
    running: true,
    lastUpdate: Date.now(),
    totalLeaksDetected: 0,
    totalFloatersDeployed: 0,
    nrwReduction: 0,
    costPerKm: 0,
    uptime: 100
};

// Simulation loop
function updateSimulation() {
    if (!simState.running) return;

    const now = Date.now();
    const deltaTime = (now - simState.lastUpdate) / 1000; // seconds
    simState.lastUpdate = now;

    // Update floaters
    waterNetwork.updateFloaters(deltaTime);
    
    // Cleanup inactive floaters (keep last 20)
    const inactiveFloaters = waterNetwork.floaters.filter(f => f.status !== 'active');
    if (inactiveFloaters.length > 20) {
        const toRemove = inactiveFloaters.length - 20;
        waterNetwork.floaters = waterNetwork.floaters.filter((f, i) => {
            if (f.status !== 'active') {
                return inactiveFloaters.indexOf(f) >= toRemove;
            }
            return true;
        });
    }

    // Perform leak detection
    const detectedLeaks = waterNetwork.crossCorrelationAnalysis();
    
    if (detectedLeaks.length > 0) {
        detectedLeaks.forEach(detection => {
            simState.totalLeaksDetected++;
            logEvent('success', `Leak ${detection.leak.id} detected! Localization error: ${detection.leak.localizationError.toFixed(2)}m`);
        });
    }

    // Update KPIs
    updateKPIs();

    // Request next frame
    requestAnimationFrame(updateSimulation);
}

function updateKPIs() {
    // Calculate average localization error
    const detectedLeaks = waterNetwork.leaks.filter(l => l.detected);
    let avgError = 2.3;
    if (detectedLeaks.length > 0) {
        avgError = detectedLeaks.reduce((sum, l) => sum + l.localizationError, 0) / detectedLeaks.length;
    }
    document.getElementById('kpi-accuracy').textContent = `± ${avgError.toFixed(1)} m`;

    // Update leaks detected
    document.getElementById('kpi-leaks').textContent = simState.totalLeaksDetected;

    // Calculate NRW reduction (based on leaks detected)
    simState.nrwReduction = Math.min(simState.totalLeaksDetected * 5, 40);
    document.getElementById('kpi-nrw').textContent = `${simState.nrwReduction.toFixed(1)}%`;

    // Calculate cost per km (decreases as system is used)
    const totalDistance = waterNetwork.floaters.reduce((sum, f) => sum + f.distanceTraveled, 0) / 1000;
    simState.costPerKm = totalDistance > 0 ? Math.max(50, 500 / totalDistance) : 0;
    document.getElementById('kpi-cost').textContent = `$${simState.costPerKm.toFixed(0)}`;

    // Active floaters
    const activeFloaters = waterNetwork.floaters.filter(f => f.status === 'active').length;
    document.getElementById('kpi-floaters').textContent = activeFloaters;

    // System uptime
    document.getElementById('kpi-uptime').textContent = `${simState.uptime}%`;
}

// Logging function
function logEvent(type, message) {
    const logContainer = document.getElementById('systemLog');
    const time = new Date().toLocaleTimeString();
    
    const entry = document.createElement('div');
    entry.className = `log-entry log-${type}`;
    entry.innerHTML = `
        <span class="log-time">${time}</span>
        <span class="log-message">${message}</span>
    `;
    
    logContainer.insertBefore(entry, logContainer.firstChild);
    
    // Keep only last 50 entries
    while (logContainer.children.length > 50) {
        logContainer.removeChild(logContainer.lastChild);
    }
}

// Export for use in other scripts
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { waterNetwork, simState, updateSimulation, logEvent };
}
