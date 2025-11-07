<?php
// ===== SAVE DATA API =====
// Backend endpoint for storing sensor and leak detection data

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, GET, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

// Handle preflight requests
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

// Data directory
$dataDir = __DIR__ . '/../data';
if (!file_exists($dataDir)) {
    mkdir($dataDir, 0777, true);
}

$dataFile = $dataDir . '/sensor_data.json';
$historyFile = $dataDir . '/history.json';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    // Get JSON input
    $input = file_get_contents('php://input');
    $data = json_decode($input, true);
    
    if ($data === null) {
        echo json_encode([
            'success' => false,
            'error' => 'Invalid JSON data'
        ]);
        exit;
    }
    
    // Add server timestamp
    $data['server_timestamp'] = time();
    $data['server_datetime'] = date('Y-m-d H:i:s');
    
    // Save current data
    file_put_contents($dataFile, json_encode($data, JSON_PRETTY_PRINT));
    
    // Append to history
    $history = [];
    if (file_exists($historyFile)) {
        $historyContent = file_get_contents($historyFile);
        $history = json_decode($historyContent, true);
        if (!is_array($history)) {
            $history = [];
        }
    }
    
    // Add to history
    $history[] = [
        'timestamp' => $data['timestamp'],
        'server_timestamp' => $data['server_timestamp'],
        'floaters_count' => count($data['floaters']),
        'leaks_detected' => count($data['leaks']),
        'kpis' => $data['kpis']
    ];
    
    // Keep only last 1000 entries
    if (count($history) > 1000) {
        $history = array_slice($history, -1000);
    }
    
    file_put_contents($historyFile, json_encode($history, JSON_PRETTY_PRINT));
    
    // Return success
    echo json_encode([
        'success' => true,
        'message' => 'Data saved successfully',
        'timestamp' => $data['server_timestamp'],
        'records_saved' => count($history)
    ]);
    
} else {
    echo json_encode([
        'success' => false,
        'error' => 'Only POST method is allowed'
    ]);
}
?>
