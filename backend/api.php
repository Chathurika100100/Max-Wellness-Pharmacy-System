<?php
// Simple PHP API Backend for Max Wellness Pharmacy
// Place this in your server root along with database connection config

header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE");

$host = 'localhost';
$db   = 'max_wellness_db';
$user = 'root';
$pass = '';
$charset = 'utf8mb4';

$dsn = "mysql:host=$host;dbname=$db;charset=$charset";
$options = [
    PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
    PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
    PDO::ATTR_EMULATE_PREPARES   => false,
];

try {
    $pdo = new PDO($dsn, $user, $pass, $options);
} catch (\PDOException $e) {
    throw new \PDOException($e->getMessage(), (int)$e->getCode());
}

$method = $_SERVER['REQUEST_METHOD'];
$request = explode('/', trim($_SERVER['PATH_INFO'] ?? '', '/'));
$table = $request[0] ?? null;

// Basic Router
if ($method === 'GET' && $table === 'items') {
    $stmt = $pdo->query("SELECT * FROM items");
    echo json_encode($stmt->fetchAll());
} 
elseif ($method === 'POST' && $table === 'items') {
    $data = json_decode(file_get_contents('php://input'), true);
    $sql = "INSERT INTO items (id, category, brand_name, generic_name, quantity, buying_price, selling_price, alert_quantity) VALUES (?,?,?,?,?,?,?,?)";
    $stmt = $pdo->prepare($sql);
    $stmt->execute([$data['id'], $data['category'], $data['brandName'], $data['genericName'], $data['quantity'], $data['buyingPrice'], $data['sellingPrice'], $data['alertQuantity']]);
    echo json_encode(['status' => 'success']);
}
elseif ($method === 'POST' && $table === 'sales') {
    $data = json_decode(file_get_contents('php://input'), true);
    // Transaction
    $pdo->beginTransaction();
    try {
        // Insert Sale
        $stmt = $pdo->prepare("INSERT INTO sales (id, total_amount, total_profit) VALUES (?, ?, ?)");
        $stmt->execute([$data['id'], $data['totalAmount'], $data['totalProfit']]);
        
        // Update Items and Insert Sale Items
        foreach ($data['items'] as $item) {
            $stmtItem = $pdo->prepare("UPDATE items SET quantity = quantity - ? WHERE id = ?");
            $stmtItem->execute([$item['cartQuantity'], $item['id']]);
            
            $stmtSaleItem = $pdo->prepare("INSERT INTO sale_items (sale_id, item_id, quantity, price_at_sale) VALUES (?, ?, ?, ?)");
            $stmtSaleItem->execute([$data['id'], $item['id'], $item['cartQuantity'], $item['sellingPrice']]);
        }
        $pdo->commit();
        echo json_encode(['status' => 'success']);
    } catch (Exception $e) {
        $pdo->rollBack();
        http_response_code(500);
        echo json_encode(['error' => $e->getMessage()]);
    }
}
// Add handlers for other routes (petty_cash, logs, returns) similarly...
?>