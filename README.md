# Smart Acoustic Swarm for Urban Water - Leak Detection System

## Overview
This is a comprehensive web-based simulation of a Smart Acoustic Swarm system for detecting water leaks in urban distribution networks. The system uses floating micro-probes that travel through water mains, collect acoustic and pressure data, and use cross-correlation algorithms to precisely locate leaks.

## Problem Statement
- High Non-Revenue Water (NRW) losses of 30-40% in aging water distribution networks
- Hidden leaks are difficult and expensive to detect
- Traditional methods require manual inspection or expensive equipment

## Solution
**"Float-and-Listen" Leak Localization System**
- Low-cost, flow-floating micro-probes with MEMS hydrophones
- Passive acoustic monitoring while traveling with water flow
- Self-organizing swarm collaboration via time-synchronization
- Acoustic cross-correlation for precise leak localization (2-5m accuracy)
- Edge DSP for data compression and anomaly detection
- NB-IoT/LoRa connectivity at access points

## Technology Stack

### Frontend
- **HTML5**: Structure and layout
- **CSS3**: Styling with responsive design
- **JavaScript (ES6)**: Core simulation engine
- **Canvas API**: Real-time network visualization and charts

### Backend
- **PHP**: RESTful API endpoints
- **JSON**: Data storage and interchange

### Architecture
- Client-side simulation with physics engine
- Real-time visualization using Canvas 2D
- RESTful API for data persistence
- Time-series data storage

## Files Structure

```
C:\webtech\
├── index.html              # Main dashboard interface
├── styles.css              # Complete styling
├── simulation.js           # Core simulation engine
├── visualization.js        # Canvas rendering and charts
├── dashboard.js            # UI controller and interactions
├── api/
│   ├── save_data.php      # Save sensor data endpoint
│   ├── get_data.php       # Retrieve data endpoint
│   └── generate_report.php # Report generation
├── data/                   # Auto-created data directory
│   ├── sensor_data.json   # Current sensor readings
│   └── history.json       # Historical data
└── README.md              # This file
```

## Features

### 1. Real-Time Network Visualization
- Interactive pipe network map with labeled nodes
- Animated floater movement through pipes
- Leak indicators with pulsing effects
- Valve and gateway visualization
- Battery indicators for each floater

### 2. Acoustic Signature Analysis
- Real-time waveform display
- Anomaly detection with threshold indicators
- Multi-floater data aggregation
- Frequency and amplitude monitoring

### 3. Pressure Transient Analysis
- Live pressure monitoring across network
- Normal pressure band indicators
- Transient event detection
- Historical pressure trends

### 4. Cross-Correlation Leak Detection
- Time Delay Cross-Correlation (TDCC) algorithm
- Peak correlation visualization
- Distance estimation using sound speed
- Multi-floater triangulation

### 5. Leak Detection Results
- Detailed leak information
- Localization error metrics
- Severity classification (Low/Medium/High)
- Estimated vs actual position comparison
- Maintenance recommendations

### 6. Key Performance Indicators (KPIs)
- **Localization Accuracy**: Average error in meters
- **Leaks Detected**: Monthly count
- **NRW Reduction**: Percentage improvement
- **Cost Efficiency**: Cost per km inspected
- **Active Floaters**: Current deployment count
- **System Uptime**: 30-day availability

### 7. System Activity Log
- Real-time event tracking
- Color-coded message types (info, warning, error, success)
- Timestamped entries
- Automatic log rotation

## How to Use

### Setup
1. Place all files in `C:\webtech\` directory
2. Set up a local PHP server (e.g., XAMPP, WAMP, or PHP built-in server)
3. Navigate to `http://localhost/webtech/index.html` in your browser

### Using PHP Built-in Server
```bash
cd C:\webtech
php -S localhost:8000
```
Then open: `http://localhost:8000/index.html`

### Controls

#### Deploy New Floater
- Click "Deploy New Floater" button
- Floater will start at Node N1 and travel through the network
- Monitor battery, position, and data collection in the Floater Status panel

#### Simulate Leak
- Click "Simulate Leak" button
- A leak will be randomly placed in the pipe network
- Floaters will detect anomalies when passing near the leak
- System will automatically attempt localization with multiple floaters

#### Flow Speed Control
- Adjust the slider to change water flow speed (1-10 m/s)
- Affects floater velocity and data collection rate
- Higher speeds = faster coverage, but less data per location

#### Reset System
- Click "Reset System" to clear all data
- Removes all floaters and leaks
- Resets KPIs and logs

### Automatic Demonstration
The system automatically:
- Deploys 3 initial floaters (starting at 2 seconds)
- Simulates first leak at 5 seconds
- Simulates second leak at 15 seconds
- Sends data to PHP backend every 5 seconds

## API Endpoints

### 1. Save Data
**Endpoint**: `POST /api/save_data.php`

**Request Body** (JSON):
```json
{
  "timestamp": 1234567890,
  "floaters": [...],
  "leaks": [...],
  "kpis": {...}
}
```

**Response**:
```json
{
  "success": true,
  "message": "Data saved successfully",
  "timestamp": 1234567890,
  "records_saved": 45
}
```

### 2. Get Data
**Endpoint**: `GET /api/get_data.php?type={current|history|stats}`

**Parameters**:
- `type=current`: Returns latest sensor data
- `type=history`: Returns all historical records
- `type=stats`: Returns aggregated statistics

### 3. Generate Report
**Endpoint**: `GET /api/generate_report.php?format={json|text}`

**Parameters**:
- `format=json`: Returns structured JSON report
- `format=text`: Returns plain text report

## Simulation Details

### Floater Physics
- Velocity: Matches water flow speed (1-10 m/s)
- Battery: Drains over time (0.01% per frame)
- Navigation: Follows pipe network, random choices at junctions
- Data Collection: Continuous acoustic and pressure sampling

### Acoustic Signature Generation
- Base Frequency: 50-70 Hz (normal operation)
- Leak Signature: +200 Hz spike
- Amplitude: 0.1-0.15 (normal), higher near leaks
- Detection Range: 100 pixels (adjustable)

### Pressure Simulation
- Normal Range: 3.8-4.5 bar
- Leak Effect: Pressure drop proportional to severity
- Transient Detection: >0.5 bar rapid change

### Leak Localization Algorithm
1. Collect acoustic data from multiple floaters
2. Calculate cross-correlation with time delays
3. Find peak correlation (threshold: 0.7)
4. Triangulate position using weighted averaging
5. Calculate localization error vs actual position

### Detection Criteria
- Minimum 2 floaters required
- Floaters must pass within 150 pixels of leak
- Correlation peak must exceed 0.7
- Acoustic amplitude must show anomaly

## Key Performance Metrics

### Localization Accuracy
- **Target**: ±2-5 meters
- **Calculation**: Euclidean distance between estimated and actual leak position
- **Display**: Average error across all detected leaks

### NRW Reduction
- **Baseline**: 30-40% losses
- **Calculation**: 5% reduction per leak detected (capped at 40%)
- **Impact**: Direct correlation with leak detection success

### Cost Efficiency
- **Initial Cost**: $500/km
- **Improvement**: Decreases as system coverage increases
- **Target**: <$50/km at full deployment

## Technical Specifications

### Browser Compatibility
- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

### Performance
- 60 FPS rendering
- 10 Hz UI update rate
- Real-time data processing
- Efficient canvas rendering

### Data Storage
- JSON file-based storage
- Historical data (last 1000 records)
- Automatic cleanup
- Minimal disk footprint

## Future Enhancements

### Phase 1 (MVP - Complete)
- ✅ Basic floater deployment
- ✅ Acoustic signature simulation
- ✅ Leak detection algorithm
- ✅ Visualization dashboard
- ✅ PHP backend API

### Phase 2 (Planned)
- [ ] Real IoT device integration
- [ ] Machine learning for pattern recognition
- [ ] Mobile app interface
- [ ] GIS integration for real-world mapping
- [ ] Advanced filtering algorithms

### Phase 3 (Planned)
- [ ] Multi-zone deployment
- [ ] Predictive maintenance
- [ ] Integration with SCADA systems
- [ ] Cloud-based analytics
- [ ] Municipal dashboard integration

## Testing Scenarios

### Scenario 1: Basic Detection
1. Deploy 3 floaters
2. Create 1 leak
3. Wait for floaters to pass near leak
4. Verify detection and localization

### Scenario 2: Multiple Leaks
1. Deploy 5 floaters
2. Create 3 leaks in different locations
3. Monitor detection sequence
4. Verify all leaks are detected

### Scenario 3: Battery Depletion
1. Deploy 2 floaters
2. Observe battery drain over time
3. Verify floaters stop when battery depleted
4. Deploy new floaters to continue monitoring

### Scenario 4: Flow Speed Impact
1. Set flow speed to minimum (1 m/s)
2. Deploy floaters and observe coverage
3. Increase flow speed to maximum (10 m/s)
4. Compare detection times and accuracy

## Troubleshooting

### Issue: Floaters not moving
- Check flow speed slider (must be > 0)
- Verify floater status is "active"
- Check browser console for errors

### Issue: Leaks not detected
- Ensure at least 2 floaters are deployed
- Wait for floaters to pass near leak
- Check that floaters have sufficient battery

### Issue: PHP backend errors
- Verify PHP server is running
- Check file permissions on `data/` directory
- Ensure `api/` folder exists

### Issue: Visualization not updating
- Clear browser cache
- Check browser console for JavaScript errors
- Verify all script files are loaded

## Credits & References

### Concept Based On
- Smart Water Network Management Systems
- Acoustic Leak Detection Technology
- Swarm Intelligence Algorithms
- Time Delay Cross-Correlation Methods

### Target Deployment
- Nagpur Water Distribution Network
- Kerala Urban Water Systems
- Cities with high NRW rates

## License
Educational and demonstration purposes.

## Contact
For questions or improvements, refer to project documentation.

---

**System Version**: 1.0.0  
**Last Updated**: October 2025  
**Status**: Fully Functional Simulation
