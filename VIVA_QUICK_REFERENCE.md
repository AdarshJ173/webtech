# VIVA QUICK REFERENCE GUIDE
## Smart Acoustic Swarm - Water Leak Detection System

**Last Updated:** October 2025  
**Use:** Last-minute revision before viva

---

## 🎯 PROJECT IN 30 SECONDS

**What:** Web-based simulation of floating micro-probes detecting water leaks in urban pipe networks

**How:** Floaters travel with water flow, collect acoustic/pressure data, use cross-correlation to locate leaks

**Result:** 2-5 meter accuracy at $50-100 per probe vs. $10,000+ for fixed sensors

**Impact:** Reduces 30-40% Non-Revenue Water losses, saves millions

---

## 🔑 KEY CONCEPTS YOU MUST KNOW

### 1. Float-and-Listen
- Passive monitoring (no propulsion)
- Travels with water flow
- Collects acoustic + pressure data
- Collaborates with other probes (swarm)

### 2. Cross-Correlation
- Compares acoustic signals from 2+ floaters
- Finds time delay between similar patterns
- Uses delay to triangulate leak position
- Threshold: 0.7 for confident detection

### 3. Swarm Intelligence
- Floaters split at junctions
- Each clone explores different path
- Exponential network coverage
- Max 50 active floaters

---

## 📐 CORE FORMULAS

### Movement (Linear Interpolation)
```
position_x = start_x + (end_x - start_x) × progress
position_y = start_y + (end_y - start_y) × progress

where progress ∈ [0, 1]
```

### Progress Update
```
progress_new = progress_old + (velocity × deltaTime) / pipe_length
```

### Euclidean Distance
```
distance = √[(x₂ - x₁)² + (y₂ - y₁)²]
```

### Cross-Correlation
```
correlation(delay) = Σ(signal1[i] × signal2[i + delay]) / count
```

### Weighted Position Estimation
```
estimated_x = Σ(position_x × amplitude) / Σ(amplitude)
estimated_y = Σ(position_y × amplitude) / Σ(amplitude)
```

### Acoustic Influence (Near Leak)
```
factor = severity × (1 - distance / range)
frequency += 200 × factor
amplitude += factor
```

### Pressure Drop (Near Leak)
```
pressure_drop = severity × 0.5 × (1 - distance / range)
```

---

## 💻 TECHNOLOGY STACK

| Technology | Purpose | Key Feature |
|------------|---------|-------------|
| HTML5 | Structure | Canvas elements |
| CSS3 | Styling | Grid + Flexbox layouts |
| JavaScript ES6 | Logic | Classes, arrow functions |
| Canvas API | Graphics | 60 FPS rendering |
| PHP | Backend | RESTful API |
| JSON | Data | Storage format |

---

## 🏗️ ARCHITECTURE

```
CLIENT (Browser)
├─ simulation.js      → Physics, detection
├─ visualization.js   → Canvas rendering
└─ dashboard.js       → UI control
         ↓ HTTP POST/GET
SERVER (PHP)
├─ save_data.php      → Store data
├─ get_data.php       → Retrieve data
└─ generate_report.php → Reports
         ↓
DATA (JSON Files)
├─ sensor_data.json   → Current state
└─ history.json       → Last 1000 records
```

---

## 🔄 HOW FLOATERS MOVE

### Step 1: Calculate Movement
```javascript
const step = (velocity × deltaTime) / pipe.length;
floater.progress += step;
```

### Step 2: Update Position
```javascript
floater.x = pipe.start.x + (pipe.end.x - pipe.start.x) × progress;
floater.y = pipe.start.y + (pipe.end.y - pipe.start.y) × progress;
```

### Step 3: Check Junction
```javascript
if (progress >= 0.95) {
    handleJunction(floater);  // Split or move to next pipe
}
```

**Why 0.95 not 1.0?** Safety buffer prevents overshooting

---

## 🔀 JUNCTION SPLITTING

### When floater reaches junction:
1. **Find connected pipes** (exclude current)
2. **Clone for branches** (1 floater → N floaters)
3. **Original takes first pipe**
4. **Clones take remaining pipes**

### Clone Properties:
- **ID:** parent.id + `.random_number`
- **Progress:** 0.15 (start) or 0.85 (end)
- **Copies:** Battery, velocity, sensor data
- **Why copy data?** Enables correlation between related floaters

---

## 🎵 ACOUSTIC SIGNATURES

### Normal Operation
- **Frequency:** 50-70 Hz
- **Amplitude:** 0.1-0.15

### Near Leak
- **Frequency:** Up to 270 Hz (+200 Hz spike)
- **Amplitude:** >0.5 (high)
- **Range:** 100 pixels
- **Effect:** Proportional to severity and inverse to distance

---

## 📊 PRESSURE MONITORING

### Normal Range
- **Pressure:** 3.8-4.5 bar

### Near Leak
- **Drop:** Up to 0.5 bar
- **Range:** 150 pixels (larger than acoustic)
- **Why larger?** Pressure waves travel farther

### Classification
- **Normal:** 3.8-4.5 bar
- **Warning:** 3.5-3.8 or >4.8 bar
- **Critical:** <3.5 bar

---

## 🔍 LEAK DETECTION ALGORITHM

### Requirements
1. **Minimum 2 floaters** near leak (within 150 pixels)
2. **Correlation peak > 0.7** (high confidence)
3. **Acoustic anomaly detected**

### Process
1. Find floaters that passed near leak
2. Calculate cross-correlation of their acoustic data
3. Check if peak > 0.7
4. Estimate position using weighted average
5. Calculate localization error

### Position Estimation
- Use **weighted average** of floater positions
- **Weight = amplitude** (closer = higher amplitude)
- Naturally biases toward leak

---

## 📈 KEY PERFORMANCE INDICATORS

| KPI | Formula | Target |
|-----|---------|--------|
| Localization Accuracy | Average error (Euclidean distance) | ±2-5 m |
| Leaks Detected | Count of detected leaks | Monthly count |
| NRW Reduction | min(leaks × 5%, 40%) | Up to 40% |
| Cost Efficiency | max(50, 500/distance_km) | $50/km |
| Active Floaters | Count(status='active') | Dynamic |
| System Uptime | Operational time % | 100% |

---

## 🎨 VISUALIZATION

### Canvas Layers (Bottom to Top)
1. Pipes (Blue #2196F3)
2. Valves (Purple #9C27B0)
3. Leaks (Red #F44336)
4. Nodes (Orange #FF9800)
5. Floaters (Green #4CAF50)

### Animation Effects
- **Floater Pulse:** `Math.sin(Date.now() / 200) × 2 + radius`
- **Leak Warning:** Pulsing red circles
- **Battery Bar:** Color-coded (Green→Orange→Red)

### Frame Rate
- **Target:** 60 FPS
- **Method:** `requestAnimationFrame()`
- **Why?** Smooth, browser-optimized animation

---

## 🔌 API ENDPOINTS

### POST /api/save_data.php
- **Purpose:** Save current system state
- **Sends:** Floaters, leaks, KPIs
- **Frequency:** Every 5 seconds
- **Returns:** Success status + record count

### GET /api/get_data.php?type=X
- **current:** Latest sensor data
- **history:** Last 1000 records
- **stats:** Aggregated metrics

### GET /api/generate_report.php?format=X
- **json:** Structured report
- **text:** Human-readable report

---

## 🎓 TOP 15 VIVA QUESTIONS

### Q1: What is cross-correlation?
**A:** Mathematical measure comparing two signals at different time delays to find similarity. Used to detect if two floaters heard the same leak.

### Q2: Why use floating probes?
**A:** Cost-effective ($50-100 vs $10,000), comprehensive coverage, no installation needed, can reach entire network.

### Q3: How do you calculate floater position?
**A:** Linear interpolation: `x = start_x + (end_x - start_x) × progress` where progress is updated based on velocity and time.

### Q4: What is delta time and why needed?
**A:** Time since last frame. Needed for frame-rate independent physics. Same speed at 30 FPS or 60 FPS.

### Q5: How does splitting work at junctions?
**A:** Floater clones itself for each branch. Original takes first pipe, clones take others. Simulates water flow splitting.

### Q6: What is the 0.7 correlation threshold?
**A:** Minimum correlation peak for leak detection. Balances false positives vs. missed detections. 0.7 = high confidence.

### Q7: How is leak position estimated?
**A:** Weighted average of floater positions, using acoustic amplitude as weight. Closer floaters have higher weight.

### Q8: What changes in acoustic signature near leak?
**A:** Frequency increases by +200 Hz, amplitude increases proportionally to severity and inverse to distance.

### Q9: Why Canvas API?
**A:** Hardware-accelerated 2D graphics, 60 FPS with 100+ objects, no DOM overhead, perfect for real-time animation.

### Q10: How does backend API work?
**A:** RESTful PHP endpoints. Client POSTs data every 5 seconds, stored in JSON files, can GET current/history/stats.

### Q11: What is NRW reduction?
**A:** Non-Revenue Water reduction. Formula: min(leaks_detected × 5%, 40%). Each leak = 5% improvement, capped at baseline.

### Q12: Why split pipes at junctions?
**A:** Original single pipe couldn't detect mid-pipe junctions. Splitting enables proper branch detection and floater splitting.

### Q13: How is localization error calculated?
**A:** Euclidean distance between actual and estimated leak position: √[(x_actual - x_est)² + (y_actual - y_est)²]

### Q14: What is the detection range?
**A:** Acoustic: 100 pixels. Pressure: 150 pixels. Pressure travels farther, provides broader indication.

### Q15: Main challenges and solutions?
**A:** 
- Junction detection → Split pipes
- Floater cloning → Unique IDs, copy data
- Frame-rate independence → Delta time
- Real-time rendering → Canvas API
- Memory growth → Cleanup + fixed buffers

---

## 📊 DATA STRUCTURES (MUST MEMORIZE)

### Floater Object
```javascript
{
    id: 'F1',
    x: 150, y: 300,              // Position
    currentPipe: 'P1a',          // Pipe ID
    progress: 0.5,               // 0-1 along pipe
    velocity: 5,                 // m/s
    battery: 85.3,               // %
    status: 'active',            // active/depleted/reached_end
    distanceTraveled: 500,       // meters
    acousticData: [],            // Last 100 samples
    pressureData: [],            // Last 100 samples
    timestamp: 1234567890
}
```

### Pipe Object
```javascript
{
    id: 'P1a',
    start: {x: 50, y: 300},
    end: {x: 200, y: 300},
    length: 150
}
```

### Leak Object
```javascript
{
    id: 'L1',
    x: 325, y: 300,
    severity: 0.65,              // 0-1
    pipe: 'P1b',
    detected: false,
    flowRate: 1.5,               // L/s
    estimatedPosition: {x, y},
    localizationError: 3.2       // meters
}
```

---

## ⚡ CRITICAL NUMBERS

| Metric | Value | Why |
|--------|-------|-----|
| Max Floaters | 50 | Performance limit |
| Buffer Size | 100 samples | 1.67s history at 60 FPS |
| Junction Threshold | progress ≥ 0.95 | 5% safety buffer |
| Correlation Threshold | 0.7 | Confidence threshold |
| Detection Range (Acoustic) | 100 pixels | Leak influence radius |
| Detection Range (Pressure) | 150 pixels | Broader effect |
| Normal Frequency | 50-70 Hz | Water flow noise |
| Leak Frequency | +200 Hz | High-pitched whistle |
| Normal Amplitude | 0.1-0.15 | Quiet |
| Leak Amplitude | >0.5 | Loud |
| Normal Pressure | 3.8-4.5 bar | Urban network |
| Max Pressure Drop | 0.5 bar | Near severe leak |
| Battery Drain | 0.005%/sec | 5.5 hour lifetime |
| Frame Rate | 60 FPS | 16.67 ms/frame |
| UI Update Rate | 10 Hz | 100 ms interval |
| Backend Sync | 5 seconds | Data persistence |

---

## 🚀 QUICK DEMO SEQUENCE

**What happens when you run the system:**

1. **T=0s:** System initializes, network rendered
2. **T=2s:** Auto-deploys 3 floaters at N1
3. **T=5s:** First leak simulated on random pipe
4. **T=7s:** Floaters reach N2, split into 6 floaters
5. **T=10s:** Some floaters detect anomalies (high amplitude/frequency)
6. **T=12s:** Cross-correlation analysis runs
7. **T=13s:** Leak detected (correlation > 0.7), position estimated
8. **T=15s:** Second leak simulated
9. **T=20s:** More floaters split, network coverage increases
10. **T=25s:** Second leak detected

**User can:**
- Deploy more floaters (button)
- Create more leaks (button)
- Adjust flow speed (slider 1-10 m/s)
- Reset system (button)

---

## 📝 FUNCTION ROLES (SIMULATION.JS)

| Function | Purpose | Key Action |
|----------|---------|------------|
| `deployFloater()` | Create new probe | Initialize at N1, 100% battery |
| `updateFloaters(dt)` | Physics loop | Move, collect data, check junction |
| `handleJunction()` | Branch management | Find pipes, create clones, split |
| `collectAcousticData()` | Sample sound | Generate frequency + amplitude |
| `collectPressureData()` | Sample pressure | Generate pressure value |
| `simulateLeak()` | Create leak | Random pipe + position |
| `crossCorrelationAnalysis()` | Detect leaks | Compare signals, estimate position |
| `calculateCrossCorrelation()` | Compare signals | Find max correlation over delays |
| `estimatePosition()` | Locate leak | Weighted average by amplitude |

---

## 🎨 COLOR SCHEME

| Element | Color | Hex | Meaning |
|---------|-------|-----|---------|
| Pipes | Blue | #2196F3 | Water infrastructure |
| Floaters | Green | #4CAF50 | Active probes |
| Nodes | Orange | #FF9800 | Junctions/gateways |
| Leaks | Red | #F44336 | Problems/alerts |
| Valves | Purple | #9C27B0 | Control points |

---

## 💡 IMPRESSIVE FACTS FOR VIVA

1. **Cost Savings:** 100x cheaper than traditional methods ($100 vs $10,000)

2. **Real-World Impact:** 15% NRW reduction = $16.4M/year for 1M city

3. **Scalability:** One probe splits into 50+ within minutes

4. **Accuracy:** 2-5 meter precision in kilometers of pipes

5. **Performance:** 60 FPS with 50 floaters + 10 leaks = 3000+ render calls/sec

6. **Coverage:** Complete network coverage with passive flow

7. **Innovation:** Combines swarm intelligence + acoustic signal processing

8. **Deployment:** No installation, just "deploy and forget"

---

## 🔧 DEBUGGING TIPS

**If floaters not moving:**
- Check flow speed > 0
- Verify status = 'active'
- Check battery > 0

**If leaks not detected:**
- Need ≥2 floaters near leak
- Wait for floaters to pass
- Check correlation logs

**If visualization frozen:**
- Check browser console for errors
- Verify all files loaded
- Clear cache and refresh

---

## 📚 STUDY STRATEGY

### 1 Hour Before Viva
- Review this document
- Run the system, watch floaters split
- Create leak, watch detection

### 30 Minutes Before
- Memorize: Formulas, data structures, key numbers
- Review: Top 15 questions

### 10 Minutes Before
- Deep breath!
- Remember: You built this, you understand it
- Focus on: WHY (concepts) not just HOW (code)

---

## 🎯 CONFIDENCE BOOSTERS

**You can explain:**
✅ Why floating is better than fixed sensors  
✅ How cross-correlation finds leaks  
✅ Why floaters split at junctions  
✅ How position is calculated (lerp)  
✅ What delta time does (frame-rate independence)  
✅ Why 0.7 correlation threshold  
✅ How weighted average estimates position  
✅ Why Canvas over SVG/DOM  
✅ How REST API works  
✅ What each KPI means  

**You understand:**
✅ The real-world problem (30-40% NRW losses)  
✅ The innovation (passive swarm monitoring)  
✅ The mathematics (lerp, distance, correlation)  
✅ The architecture (client-server separation)  
✅ The challenges (junction detection, splitting)  

**You built:**
✅ Complete simulation engine  
✅ Real-time visualization  
✅ Backend API system  
✅ Multiple detection algorithms  
✅ Professional dashboard  

---

## 🏆 FINAL TIPS

1. **Speak confidently** - You know this inside out
2. **Use diagrams** - Draw on board if needed
3. **Give examples** - "For instance, when floater at (200,300)..."
4. **Connect to real-world** - Always link to actual problem
5. **If stuck** - Start with problem, then solution
6. **Show enthusiasm** - This is cool technology!

---

**Remember:** This is YOUR project. You understand it better than anyone. Trust your preparation! 💪

**Good luck!** 🍀✨

