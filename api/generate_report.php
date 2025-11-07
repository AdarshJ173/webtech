<?php
// ===== GENERATE REPORT API =====
// Backend endpoint for generating leak detection and system reports

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

// Handle preflight requests
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

// Data directory
$dataDir = __DIR__ . '/../data';
$dataFile = $dataDir . '/sensor_data.json';
$historyFile = $dataDir . '/history.json';

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $format = isset($_GET['format']) ? $_GET['format'] : 'json';
    
    // Load current data
    $currentData = null;
    if (file_exists($dataFile)) {
        $currentData = json_decode(file_get_contents($dataFile), true);
    }
    
    // Load history
    $history = [];
    if (file_exists($historyFile)) {
        $history = json_decode(file_get_contents($historyFile), true);
    }
    
    // Generate report
    $report = [
        'report_generated' => date('Y-m-d H:i:s'),
        'system_name' => 'Smart Acoustic Swarm for Urban Water',
        'location' => 'Nagpur Water Distribution Network',
        'report_period' => [
            'start' => count($history) > 0 ? date('Y-m-d H:i:s', $history[0]['server_timestamp']) : 'N/A',
            'end' => date('Y-m-d H:i:s')
        ],
        'summary' => [
            'total_monitoring_sessions' => count($history),
            'current_active_floaters' => $currentData ? count($currentData['floaters']) : 0,
            'total_leaks_detected' => 0,
            'average_localization_accuracy' => 'N/A',
            'nrw_reduction' => 'N/A',
            'cost_efficiency' => 'N/A'
        ],
        'leak_detections' => [],
        'floater_performance' => [],
        'kpi_trends' => []
    ];
    
    // Calculate summary statistics
    if ($currentData) {
        $report['summary']['total_leaks_detected'] = count($currentData['leaks']);
        $report['summary']['average_localization_accuracy'] = $currentData['kpis']['accuracy'];
        $report['summary']['nrw_reduction'] = $currentData['kpis']['nrwReduction'] . '%';
        $report['summary']['cost_efficiency'] = '$' . $currentData['kpis']['costPerKm'] . ' per km';
        
        // Detailed leak information
        foreach ($currentData['leaks'] as $leak) {
            $report['leak_detections'][] = [
                'leak_id' => $leak['id'],
                'severity' => round($leak['severity'] * 100, 1) . '%',
                'position' => $leak['position'],
                'localization_error' => round($leak['localizationError'], 2) . ' meters',
                'detected' => $leak['detected'] ? 'Yes' : 'No'
            ];
        }
        
        // Floater performance
        foreach ($currentData['floaters'] as $floater) {
            $report['floater_performance'][] = [
                'floater_id' => $floater['id'],
                'status' => $floater['status'],
                'battery_level' => round($floater['battery'], 1) . '%',
                'distance_traveled' => round($floater['distanceTraveled'], 2) . ' meters',
                'position' => $floater['position']
            ];
        }
    }
    
    // KPI trends from history
    if (count($history) > 0) {
        $recentHistory = array_slice($history, -10); // Last 10 records
        foreach ($recentHistory as $record) {
            $report['kpi_trends'][] = [
                'timestamp' => date('H:i:s', $record['server_timestamp']),
                'floaters_count' => $record['floaters_count'],
                'leaks_detected' => $record['leaks_detected'],
                'kpis' => $record['kpis']
            ];
        }
    }
    
    // Output based on format
    if ($format === 'json') {
        echo json_encode($report, JSON_PRETTY_PRINT);
    } elseif ($format === 'text') {
        // Generate text report
        $textReport = "=" . str_repeat("=", 70) . "\n";
        $textReport .= "  SMART ACOUSTIC SWARM - WATER LEAK DETECTION REPORT\n";
        $textReport .= "=" . str_repeat("=", 70) . "\n\n";
        $textReport .= "Generated: " . $report['report_generated'] . "\n";
        $textReport .= "System: " . $report['system_name'] . "\n";
        $textReport .= "Location: " . $report['location'] . "\n\n";
        
        $textReport .= "SUMMARY\n";
        $textReport .= str_repeat("-", 70) . "\n";
        $textReport .= "Total Monitoring Sessions: " . $report['summary']['total_monitoring_sessions'] . "\n";
        $textReport .= "Active Floaters: " . $report['summary']['current_active_floaters'] . "\n";
        $textReport .= "Leaks Detected: " . $report['summary']['total_leaks_detected'] . "\n";
        $textReport .= "Localization Accuracy: " . $report['summary']['average_localization_accuracy'] . "\n";
        $textReport .= "NRW Reduction: " . $report['summary']['nrw_reduction'] . "\n";
        $textReport .= "Cost Efficiency: " . $report['summary']['cost_efficiency'] . "\n\n";
        
        if (count($report['leak_detections']) > 0) {
            $textReport .= "LEAK DETECTIONS\n";
            $textReport .= str_repeat("-", 70) . "\n";
            foreach ($report['leak_detections'] as $leak) {
                $textReport .= "  - " . $leak['leak_id'] . ": Severity " . $leak['severity'];
                $textReport .= ", Error " . $leak['localization_error'] . "\n";
            }
            $textReport .= "\n";
        }
        
        if (count($report['floater_performance']) > 0) {
            $textReport .= "FLOATER PERFORMANCE\n";
            $textReport .= str_repeat("-", 70) . "\n";
            foreach ($report['floater_performance'] as $floater) {
                $textReport .= "  - " . $floater['floater_id'] . ": " . $floater['status'];
                $textReport .= " (Battery: " . $floater['battery_level'] . ")\n";
            }
            $textReport .= "\n";
        }
        
        $textReport .= "=" . str_repeat("=", 70) . "\n";
        
        header('Content-Type: text/plain');
        echo $textReport;
    } else {
        echo json_encode([
            'success' => false,
            'error' => 'Invalid format',
            'message' => 'Valid formats are: json, text'
        ]);
    }
    
} else {
    echo json_encode([
        'success' => false,
        'error' => 'Only GET method is allowed'
    ]);
}
?>
