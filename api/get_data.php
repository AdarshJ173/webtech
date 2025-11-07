<?php
// ===== GET DATA API =====
// Backend endpoint for retrieving sensor and historical data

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
    $type = isset($_GET['type']) ? $_GET['type'] : 'current';
    
    if ($type === 'current') {
        // Return current sensor data
        if (file_exists($dataFile)) {
            $data = file_get_contents($dataFile);
            echo $data;
        } else {
            echo json_encode([
                'success' => false,
                'error' => 'No data available',
                'message' => 'No sensor data has been recorded yet'
            ]);
        }
    } elseif ($type === 'history') {
        // Return historical data
        if (file_exists($historyFile)) {
            $data = file_get_contents($historyFile);
            echo $data;
        } else {
            echo json_encode([]);
        }
    } elseif ($type === 'stats') {
        // Return statistics
        $stats = [
            'total_records' => 0,
            'total_floaters' => 0,
            'total_leaks_detected' => 0,
            'avg_accuracy' => 0,
            'latest_timestamp' => null
        ];
        
        if (file_exists($historyFile)) {
            $historyContent = file_get_contents($historyFile);
            $history = json_decode($historyContent, true);
            
            if (is_array($history) && count($history) > 0) {
                $stats['total_records'] = count($history);
                
                $latest = end($history);
                $stats['total_floaters'] = $latest['floaters_count'];
                $stats['total_leaks_detected'] = $latest['leaks_detected'];
                $stats['latest_timestamp'] = $latest['server_timestamp'];
                
                // Calculate average metrics
                $totalLeaks = 0;
                foreach ($history as $record) {
                    $totalLeaks += $record['leaks_detected'];
                }
                $stats['total_leaks_all_time'] = $totalLeaks;
            }
        }
        
        echo json_encode($stats, JSON_PRETTY_PRINT);
    } else {
        echo json_encode([
            'success' => false,
            'error' => 'Invalid type parameter',
            'message' => 'Valid types are: current, history, stats'
        ]);
    }
    
} else {
    echo json_encode([
        'success' => false,
        'error' => 'Only GET method is allowed'
    ]);
}
?>
