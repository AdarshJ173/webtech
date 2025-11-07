// ===== VISUALIZATION ENGINE =====
// Rendering and visual display of water network simulation

class NetworkVisualizer {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        this.ctx = this.canvas.getContext('2d');
        this.scale = 1;
        this.offset = { x: 0, y: 0 };
    }

    clear() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    }

    drawPipes(pipes) {
        pipes.forEach(pipe => {
            this.ctx.strokeStyle = '#2196F3';
            this.ctx.lineWidth = Math.sqrt(pipe.diameter) / 2;
            this.ctx.lineCap = 'round';
            
            this.ctx.beginPath();
            this.ctx.moveTo(pipe.start.x, pipe.start.y);
            this.ctx.lineTo(pipe.end.x, pipe.end.y);
            this.ctx.stroke();

            // Draw pipe label
            const midX = (pipe.start.x + pipe.end.x) / 2;
            const midY = (pipe.start.y + pipe.end.y) / 2;
            this.ctx.fillStyle = '#333';
            this.ctx.font = '10px Arial';
            this.ctx.fillText(pipe.id, midX - 10, midY - 5);
        });
    }

    drawNodes(nodes) {
        nodes.forEach(node => {
            // Draw node circle
            this.ctx.fillStyle = '#FF9800';
            this.ctx.strokeStyle = '#F57C00';
            this.ctx.lineWidth = 2;
            
            this.ctx.beginPath();
            this.ctx.arc(node.x, node.y, 8, 0, Math.PI * 2);
            this.ctx.fill();
            this.ctx.stroke();

            // Draw node label
            this.ctx.fillStyle = '#333';
            this.ctx.font = 'bold 11px Arial';
            this.ctx.fillText(node.id, node.x + 12, node.y + 4);
        });
    }

    drawValves(valves) {
        valves.forEach(valve => {
            // Draw valve symbol (square)
            const size = 10;
            this.ctx.fillStyle = valve.status === 'open' ? '#9C27B0' : '#757575';
            this.ctx.strokeStyle = '#333';
            this.ctx.lineWidth = 2;
            
            this.ctx.beginPath();
            this.ctx.rect(valve.x - size/2, valve.y - size/2, size, size);
            this.ctx.fill();
            this.ctx.stroke();

            // Draw label
            this.ctx.fillStyle = '#333';
            this.ctx.font = '9px Arial';
            this.ctx.fillText(valve.id, valve.x + 8, valve.y - 8);
        });
    }

    drawFloaters(floaters) {
        floaters.forEach(floater => {
            // Draw floater with animation
            const radius = 6;
            const pulse = Math.sin(Date.now() / 200) * 2 + radius;
            
            // Glow effect
            const gradient = this.ctx.createRadialGradient(
                floater.x, floater.y, 0,
                floater.x, floater.y, pulse
            );
            gradient.addColorStop(0, '#4CAF50');
            gradient.addColorStop(0.5, 'rgba(76, 175, 80, 0.5)');
            gradient.addColorStop(1, 'rgba(76, 175, 80, 0)');
            
            this.ctx.fillStyle = gradient;
            this.ctx.beginPath();
            this.ctx.arc(floater.x, floater.y, pulse, 0, Math.PI * 2);
            this.ctx.fill();

            // Draw core
            this.ctx.fillStyle = floater.status === 'active' ? '#4CAF50' : '#757575';
            this.ctx.beginPath();
            this.ctx.arc(floater.x, floater.y, radius, 0, Math.PI * 2);
            this.ctx.fill();

            // Draw floater label
            this.ctx.fillStyle = '#1e3c72';
            this.ctx.font = 'bold 10px Arial';
            this.ctx.fillText(floater.id, floater.x - 8, floater.y - 10);

            // Draw battery indicator
            const batteryWidth = 20;
            const batteryHeight = 4;
            const batteryX = floater.x - batteryWidth / 2;
            const batteryY = floater.y + 12;
            
            // Battery outline
            this.ctx.strokeStyle = '#333';
            this.ctx.lineWidth = 1;
            this.ctx.strokeRect(batteryX, batteryY, batteryWidth, batteryHeight);
            
            // Battery fill
            const fillWidth = (floater.battery / 100) * batteryWidth;
            const batteryColor = floater.battery > 50 ? '#4CAF50' : 
                                 floater.battery > 20 ? '#FF9800' : '#F44336';
            this.ctx.fillStyle = batteryColor;
            this.ctx.fillRect(batteryX, batteryY, fillWidth, batteryHeight);
        });
    }

    drawLeaks(leaks) {
        leaks.forEach(leak => {
            // Draw leak with pulsing effect
            const baseRadius = 15;
            const pulse = Math.sin(Date.now() / 300) * 5 + baseRadius;
            
            // Draw warning glow
            const gradient = this.ctx.createRadialGradient(
                leak.x, leak.y, 0,
                leak.x, leak.y, pulse
            );
            gradient.addColorStop(0, leak.detected ? '#FF5722' : 'rgba(244, 67, 54, 0.8)');
            gradient.addColorStop(0.5, 'rgba(244, 67, 54, 0.3)');
            gradient.addColorStop(1, 'rgba(244, 67, 54, 0)');
            
            this.ctx.fillStyle = gradient;
            this.ctx.beginPath();
            this.ctx.arc(leak.x, leak.y, pulse, 0, Math.PI * 2);
            this.ctx.fill();

            // Draw leak symbol (X)
            this.ctx.strokeStyle = leak.detected ? '#FF5722' : '#F44336';
            this.ctx.lineWidth = 3;
            this.ctx.beginPath();
            this.ctx.moveTo(leak.x - 8, leak.y - 8);
            this.ctx.lineTo(leak.x + 8, leak.y + 8);
            this.ctx.moveTo(leak.x + 8, leak.y - 8);
            this.ctx.lineTo(leak.x - 8, leak.y + 8);
            this.ctx.stroke();

            // Draw leak label
            this.ctx.fillStyle = '#F44336';
            this.ctx.font = 'bold 11px Arial';
            this.ctx.fillText(leak.id + (leak.detected ? ' ✓' : ''), leak.x + 15, leak.y - 10);
            
            // Draw severity indicator
            const severityText = `${(leak.severity * 100).toFixed(0)}%`;
            this.ctx.font = '9px Arial';
            this.ctx.fillText(severityText, leak.x + 15, leak.y + 5);

            // If detected, show estimated position
            if (leak.detected && leak.estimatedPosition) {
                this.ctx.strokeStyle = '#4CAF50';
                this.ctx.lineWidth = 2;
                this.ctx.setLineDash([5, 5]);
                this.ctx.beginPath();
                this.ctx.arc(leak.estimatedPosition.x, leak.estimatedPosition.y, 12, 0, Math.PI * 2);
                this.ctx.stroke();
                this.ctx.setLineDash([]);
                
                // Draw line between actual and estimated
                this.ctx.strokeStyle = '#FFC107';
                this.ctx.lineWidth = 1;
                this.ctx.beginPath();
                this.ctx.moveTo(leak.x, leak.y);
                this.ctx.lineTo(leak.estimatedPosition.x, leak.estimatedPosition.y);
                this.ctx.stroke();
            }
        });
    }

    render(network) {
        this.clear();
        
        // Draw in layers
        this.drawPipes(network.pipes);
        this.drawValves(network.valves);
        this.drawLeaks(network.leaks);
        this.drawNodes(network.nodes);
        this.drawFloaters(network.floaters);
    }
}

// Acoustic Chart Visualizer
class AcousticChartVisualizer {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        this.ctx = this.canvas.getContext('2d');
        this.data = [];
        this.maxDataPoints = 100;
    }

    updateData(floaters) {
        // Get acoustic data from all active floaters
        this.data = [];
        floaters.forEach(floater => {
            if (floater.acousticData.length > 0) {
                // Get last N data points
                const recentData = floater.acousticData.slice(-20);
                this.data.push(...recentData);
            }
        });

        // Keep only recent data
        if (this.data.length > this.maxDataPoints) {
            this.data = this.data.slice(-this.maxDataPoints);
        }
    }

    render() {
        const width = this.canvas.width;
        const height = this.canvas.height;
        
        this.ctx.clearRect(0, 0, width, height);

        if (this.data.length === 0) {
            this.ctx.fillStyle = '#999';
            this.ctx.font = '14px Arial';
            this.ctx.textAlign = 'center';
            this.ctx.fillText('No acoustic data available', width / 2, height / 2);
            return;
        }

        // Draw axes
        this.ctx.strokeStyle = '#333';
        this.ctx.lineWidth = 2;
        this.ctx.beginPath();
        this.ctx.moveTo(40, height - 30);
        this.ctx.lineTo(width - 20, height - 30);
        this.ctx.moveTo(40, 20);
        this.ctx.lineTo(40, height - 30);
        this.ctx.stroke();

        // Draw labels
        this.ctx.fillStyle = '#333';
        this.ctx.font = '11px Arial';
        this.ctx.textAlign = 'center';
        this.ctx.fillText('Time', width / 2, height - 5);
        
        this.ctx.save();
        this.ctx.translate(15, height / 2);
        this.ctx.rotate(-Math.PI / 2);
        this.ctx.fillText('Amplitude', 0, 0);
        this.ctx.restore();

        // Find max amplitude for scaling
        const maxAmplitude = Math.max(...this.data.map(d => d.amplitude), 1);

        // Draw waveform
        this.ctx.strokeStyle = '#2196F3';
        this.ctx.lineWidth = 2;
        this.ctx.beginPath();

        const xStep = (width - 60) / this.maxDataPoints;
        const yScale = (height - 60) / maxAmplitude;

        this.data.forEach((point, i) => {
            const x = 40 + i * xStep;
            const y = height - 30 - (point.amplitude * yScale);
            
            if (i === 0) {
                this.ctx.moveTo(x, y);
            } else {
                this.ctx.lineTo(x, y);
            }
        });

        this.ctx.stroke();

        // Draw anomaly threshold line
        const thresholdY = height - 30 - (0.5 * yScale);
        this.ctx.strokeStyle = '#F44336';
        this.ctx.lineWidth = 1;
        this.ctx.setLineDash([5, 5]);
        this.ctx.beginPath();
        this.ctx.moveTo(40, thresholdY);
        this.ctx.lineTo(width - 20, thresholdY);
        this.ctx.stroke();
        this.ctx.setLineDash([]);
        
        this.ctx.fillStyle = '#F44336';
        this.ctx.font = '9px Arial';
        this.ctx.textAlign = 'right';
        this.ctx.fillText('Anomaly Threshold', width - 25, thresholdY - 5);
    }
}

// Pressure Chart Visualizer
class PressureChartVisualizer {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        this.ctx = this.canvas.getContext('2d');
        this.data = [];
        this.maxDataPoints = 200;
    }

    updateData(floaters) {
        // Collect pressure data from all floaters
        const newData = [];
        floaters.forEach(floater => {
            if (floater.pressureData.length > 0) {
                const recent = floater.pressureData.slice(-10);
                newData.push(...recent);
            }
        });

        // Add to history
        this.data.push(...newData);
        
        // Keep only recent data
        if (this.data.length > this.maxDataPoints) {
            this.data = this.data.slice(-this.maxDataPoints);
        }
    }

    render() {
        const width = this.canvas.width;
        const height = this.canvas.height;
        
        this.ctx.clearRect(0, 0, width, height);

        // Draw background grid
        this.ctx.strokeStyle = '#e0e0e0';
        this.ctx.lineWidth = 1;
        for (let i = 0; i < 5; i++) {
            const y = 20 + i * (height - 40) / 4;
            this.ctx.beginPath();
            this.ctx.moveTo(50, y);
            this.ctx.lineTo(width - 20, y);
            this.ctx.stroke();
        }

        // Draw axes
        this.ctx.strokeStyle = '#333';
        this.ctx.lineWidth = 2;
        this.ctx.beginPath();
        this.ctx.moveTo(50, height - 30);
        this.ctx.lineTo(width - 20, height - 30);
        this.ctx.moveTo(50, 20);
        this.ctx.lineTo(50, height - 30);
        this.ctx.stroke();

        // Draw labels
        this.ctx.fillStyle = '#333';
        this.ctx.font = '12px Arial';
        this.ctx.textAlign = 'center';
        this.ctx.fillText('Time (samples)', width / 2, height - 5);
        
        this.ctx.save();
        this.ctx.translate(15, height / 2);
        this.ctx.rotate(-Math.PI / 2);
        this.ctx.fillText('Pressure (bar)', 0, 0);
        this.ctx.restore();

        // Y-axis labels
        this.ctx.textAlign = 'right';
        this.ctx.font = '10px Arial';
        for (let i = 0; i <= 4; i++) {
            const y = 20 + i * (height - 40) / 4;
            const pressure = 5 - (i * 1.25);
            this.ctx.fillText(pressure.toFixed(1), 45, y + 4);
        }

        if (this.data.length === 0) {
            this.ctx.fillStyle = '#999';
            this.ctx.font = '14px Arial';
            this.ctx.textAlign = 'center';
            this.ctx.fillText('No pressure data available', width / 2, height / 2);
            return;
        }

        // Draw pressure line
        this.ctx.strokeStyle = '#673AB7';
        this.ctx.lineWidth = 2;
        this.ctx.beginPath();

        const xStep = (width - 70) / this.maxDataPoints;
        const yScale = (height - 50) / 5; // 0-5 bar range

        this.data.forEach((point, i) => {
            const x = 50 + i * xStep;
            const y = height - 30 - ((point.pressure) * yScale / 1.25);
            
            if (i === 0) {
                this.ctx.moveTo(x, y);
            } else {
                this.ctx.lineTo(x, y);
            }
        });

        this.ctx.stroke();

        // Draw normal pressure band
        const normalMin = height - 30 - (3.8 * yScale / 1.25);
        const normalMax = height - 30 - (4.5 * yScale / 1.25);
        
        this.ctx.fillStyle = 'rgba(76, 175, 80, 0.1)';
        this.ctx.fillRect(50, normalMax, width - 70, normalMin - normalMax);
        
        this.ctx.strokeStyle = '#4CAF50';
        this.ctx.lineWidth = 1;
        this.ctx.setLineDash([3, 3]);
        this.ctx.beginPath();
        this.ctx.moveTo(50, normalMin);
        this.ctx.lineTo(width - 20, normalMin);
        this.ctx.moveTo(50, normalMax);
        this.ctx.lineTo(width - 20, normalMax);
        this.ctx.stroke();
        this.ctx.setLineDash([]);
    }
}

// Correlation Chart Visualizer
class CorrelationChartVisualizer {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        this.ctx = this.canvas.getContext('2d');
        this.correlationData = [];
    }

    updateData(network) {
        // Calculate cross-correlation for visualization
        if (network.floaters.length >= 2) {
            const f1 = network.floaters[0];
            const f2 = network.floaters[1];
            
            if (f1.acousticData.length > 0 && f2.acousticData.length > 0) {
                this.correlationData = [];
                
                // Calculate correlation for different time delays
                for (let delay = -50; delay <= 50; delay++) {
                    let sum = 0;
                    let count = 0;
                    
                    for (let i = 0; i < Math.min(f1.acousticData.length, 50); i++) {
                        const j = i + delay;
                        if (j >= 0 && j < f2.acousticData.length) {
                            sum += f1.acousticData[i].amplitude * f2.acousticData[j].amplitude;
                            count++;
                        }
                    }
                    
                    const correlation = count > 0 ? sum / count : 0;
                    this.correlationData.push({ delay, correlation });
                }
            }
        }
    }

    render() {
        const width = this.canvas.width;
        const height = this.canvas.height;
        
        this.ctx.clearRect(0, 0, width, height);

        // Draw axes
        this.ctx.strokeStyle = '#333';
        this.ctx.lineWidth = 2;
        this.ctx.beginPath();
        this.ctx.moveTo(width / 2, 20);
        this.ctx.lineTo(width / 2, height - 30);
        this.ctx.moveTo(50, height - 30);
        this.ctx.lineTo(width - 50, height - 30);
        this.ctx.stroke();

        // Draw labels
        this.ctx.fillStyle = '#333';
        this.ctx.font = '12px Arial';
        this.ctx.textAlign = 'center';
        this.ctx.fillText('Time Delay (samples)', width / 2, height - 5);
        
        this.ctx.save();
        this.ctx.translate(15, height / 2);
        this.ctx.rotate(-Math.PI / 2);
        this.ctx.fillText('Correlation Coefficient', 0, 0);
        this.ctx.restore();

        if (this.correlationData.length === 0) {
            this.ctx.fillStyle = '#999';
            this.ctx.font = '14px Arial';
            this.ctx.textAlign = 'center';
            this.ctx.fillText('Waiting for multiple floaters...', width / 2, height / 2);
            return;
        }

        // Find max correlation for scaling
        const maxCorr = Math.max(...this.correlationData.map(d => Math.abs(d.correlation)), 0.1);

        // Draw correlation bars
        const barWidth = (width - 100) / this.correlationData.length;
        const yScale = (height - 60) / (maxCorr * 2);

        this.correlationData.forEach((point, i) => {
            const x = 50 + i * barWidth;
            const barHeight = Math.abs(point.correlation) * yScale;
            const y = height - 30 - barHeight;
            
            this.ctx.fillStyle = point.correlation > 0.7 ? '#4CAF50' : 
                                point.correlation > 0.4 ? '#FF9800' : '#2196F3';
            this.ctx.fillRect(x, y, Math.max(barWidth - 1, 1), barHeight);
        });

        // Draw peak marker
        const maxPoint = this.correlationData.reduce((max, p) => 
            p.correlation > max.correlation ? p : max, this.correlationData[0]);
        
        if (maxPoint.correlation > 0.5) {
            const peakX = 50 + (maxPoint.delay + 50) * barWidth;
            const peakY = height - 30 - (maxPoint.correlation * yScale);
            
            this.ctx.strokeStyle = '#F44336';
            this.ctx.lineWidth = 2;
            this.ctx.beginPath();
            this.ctx.arc(peakX, peakY, 8, 0, Math.PI * 2);
            this.ctx.stroke();
            
            this.ctx.fillStyle = '#F44336';
            this.ctx.font = 'bold 11px Arial';
            this.ctx.fillText(`Peak: ${maxPoint.correlation.toFixed(2)}`, peakX, peakY - 15);
        }
    }
}

// Create visualizer instances
const networkVisualizer = new NetworkVisualizer('pipeNetwork');
const acousticChart = new AcousticChartVisualizer('acousticChart');
const pressureChart = new PressureChartVisualizer('pressureChart');
const correlationChart = new CorrelationChartVisualizer('correlationChart');

// Render loop
function renderVisualization() {
    // Render network
    networkVisualizer.render(waterNetwork);
    
    // Update and render charts
    acousticChart.updateData(waterNetwork.floaters);
    acousticChart.render();
    
    pressureChart.updateData(waterNetwork.floaters);
    pressureChart.render();
    
    correlationChart.updateData(waterNetwork);
    correlationChart.render();
    
    requestAnimationFrame(renderVisualization);
}
