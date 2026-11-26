<?php
ini_set('display_errors', '0');
require_once __DIR__ . '/../../db.php';
header('Cache-Control: no-store');

function dashboard_response(int $statusCode, array $payload): void {
    http_response_code($statusCode);
    echo json_encode($payload, JSON_UNESCAPED_UNICODE);
    exit();
}

$headers = function_exists('getallheaders') ? getallheaders() : [];
$authorization = $headers['Authorization'] ?? $headers['authorization'] ?? ($_SERVER['HTTP_AUTHORIZATION'] ?? '');
if (!preg_match('/^Bearer\s+(.+)$/i', $authorization, $matches)) {
    dashboard_response(401, ['status' => 'error', 'message' => 'Admin login required.']);
}

$tokenHash = hash('sha256', trim($matches[1]));
$tokenStmt = mysqli_prepare($conn, 'SELECT token_hash FROM admin_api_tokens WHERE token_hash = ? AND expires_at > NOW() LIMIT 1');
if (!$tokenStmt) dashboard_response(500, ['status' => 'error', 'message' => 'Could not validate admin session.']);
mysqli_stmt_bind_param($tokenStmt, 's', $tokenHash);
mysqli_stmt_execute($tokenStmt);
$tokenResult = mysqli_stmt_get_result($tokenStmt);
if (!$tokenResult || mysqli_num_rows($tokenResult) !== 1) {
    dashboard_response(401, ['status' => 'error', 'message' => 'Admin session expired.']);
}

function dashboard_count(mysqli $conn, string $sql): int {
    $stmt = mysqli_prepare($conn, $sql);
    if (!$stmt || !mysqli_stmt_execute($stmt)) dashboard_response(500, ['status' => 'error', 'message' => 'Could not load dashboard data.']);
    $row = mysqli_fetch_assoc(mysqli_stmt_get_result($stmt));
    return (int) ($row['total'] ?? 0);
}

$summary = [
    'totalMembers' => dashboard_count($conn, 'SELECT COUNT(*) total FROM users'),
    'newMembersThisMonth' => dashboard_count($conn, "SELECT COUNT(*) total FROM users WHERE created_at >= DATE_FORMAT(CURRENT_DATE, '%Y-%m-01')"),
    'totalQuestions' => dashboard_count($conn, 'SELECT COUNT(*) total FROM questions'),
    'questionsToday' => dashboard_count($conn, 'SELECT COUNT(*) total FROM questions WHERE created_at >= CURRENT_DATE'),
    'totalAnswers' => dashboard_count($conn, 'SELECT COUNT(*) total FROM answers'),
    'answersThisMonth' => dashboard_count($conn, "SELECT COUNT(*) total FROM answers WHERE created_at >= DATE_FORMAT(CURRENT_DATE, '%Y-%m-01')"),
    'totalVotes' => dashboard_count($conn, 'SELECT COUNT(*) total FROM question_votes'),
    'votesThisMonth' => dashboard_count($conn, "SELECT COUNT(*) total FROM question_votes WHERE created_at >= DATE_FORMAT(CURRENT_DATE, '%Y-%m-01')"),
    'totalViews' => dashboard_count($conn, 'SELECT COALESCE(SUM(view_count), 0) total FROM questions'),
    'pinnedQuestions' => dashboard_count($conn, 'SELECT COUNT(*) total FROM questions WHERE is_pinned = 1'),
    'unansweredQuestions' => dashboard_count($conn, 'SELECT COUNT(*) total FROM questions q WHERE NOT EXISTS (SELECT 1 FROM answers a WHERE a.question_id = q.id)'),
];

$questionsStmt = mysqli_prepare($conn, "SELECT q.id, q.title, q.category, q.created_at, u.full_name author, COALESCE(a.answer_count, 0) answer_count, COALESCE(v.vote_count, 0) vote_count FROM questions q INNER JOIN users u ON u.id = q.user_id LEFT JOIN (SELECT question_id, COUNT(*) answer_count FROM answers GROUP BY question_id) a ON a.question_id = q.id LEFT JOIN (SELECT question_id, SUM(vote) vote_count FROM question_votes GROUP BY question_id) v ON v.question_id = q.id ORDER BY q.created_at DESC, q.id DESC LIMIT 20");
if (!$questionsStmt || !mysqli_stmt_execute($questionsStmt)) dashboard_response(500, ['status' => 'error', 'message' => 'Could not load recent questions.']);
$questionsResult = mysqli_stmt_get_result($questionsStmt);
$recentQuestions = [];
while ($row = mysqli_fetch_assoc($questionsResult)) {
    $recentQuestions[] = [
        'id' => (int) $row['id'],
        'title' => $row['title'],
        'author' => $row['author'],
        'category' => $row['category'],
        'answerCount' => (int) $row['answer_count'],
        'voteCount' => (int) $row['vote_count'],
        'createdAt' => $row['created_at'],
    ];
}

$activityStmt = mysqli_prepare($conn, "SELECT kind, text, created_at FROM (SELECT 'question' kind, CONCAT(u.full_name, ' asked: ', q.title) text, q.created_at FROM questions q INNER JOIN users u ON u.id = q.user_id UNION ALL SELECT 'answer' kind, CONCAT(u.full_name, ' answered: ', q.title) text, a.created_at FROM answers a INNER JOIN users u ON u.id = a.user_id INNER JOIN questions q ON q.id = a.question_id) activity ORDER BY created_at DESC LIMIT 8");
if (!$activityStmt || !mysqli_stmt_execute($activityStmt)) dashboard_response(500, ['status' => 'error', 'message' => 'Could not load recent activity.']);
$activityResult = mysqli_stmt_get_result($activityStmt);
$recentActivity = [];
while ($row = mysqli_fetch_assoc($activityResult)) {
    $recentActivity[] = ['kind' => $row['kind'], 'text' => $row['text'], 'createdAt' => $row['created_at']];
}

dashboard_response(200, [
    'status' => 'success',
    'summary' => $summary,
    'recentQuestions' => $recentQuestions,
    'recentActivity' => $recentActivity,
]);
