<?php
// Nimmt das Anfrageformular entgegen und schickt es per E-Mail. Speichert nichts.
declare(strict_types=1);
const AN  = 'info@biofutter-wls.de';
const VON = 'info@biofutter-wls.de'; // muss ein Postfach der eigenen Domain sein

$json = str_contains($_SERVER['HTTP_ACCEPT'] ?? '', 'application/json');
function antwort(int $code, bool $ok, string $text, bool $json): never {
    http_response_code($code);
    if ($json) { header('Content-Type: application/json; charset=utf-8'); echo json_encode(['ok' => $ok]); exit; }
    header('Content-Type: text/html; charset=utf-8');
    echo '<!doctype html><html lang="de"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Anfrage</title><link rel="stylesheet" href="css/style.css"><main class="seite"><h1>Anfrage</h1><p>' . htmlspecialchars($text) . '</p><p><a href="./">Zur Startseite</a></p></main></html>';
    exit;
}
$feld = fn(string $n): string => is_string($_POST[$n] ?? null) ? trim($_POST[$n]) : '';
$zeile = fn(string $n, int $max): string => substr(preg_replace('/[\r\n\t]+/', ' ', $feld($n)), 0, $max);

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') antwort(405, false, 'Bitte nutzen Sie das Formular auf der Startseite.', $json);
if ($feld('webseite') !== '') antwort(200, true, 'Ihre Anfrage ist gesendet.', $json); // Spam-Falle

$name = $zeile('name', 400);
$kontakt = $zeile('kontakt', 400);
$email = filter_var($kontakt, FILTER_VALIDATE_EMAIL);
$text = $feld('nachricht');
if ($name === '' || (!$email && strlen(preg_replace('/\D/', '', $kontakt)) < 6) || strlen($text) > 16000)
    antwort(422, false, 'Bitte tragen Sie Ihren Namen und eine Telefonnummer oder E-Mail-Adresse ein.', $json);

$inhalt = "Name: $name\nTelefon oder E-Mail: $kontakt\nPLZ und Ort: {$zeile('ort', 400)}\nAnzahl Kühe: {$zeile('kuehe', 20)}\nSorten: {$zeile('sorten', 3000)}\n\n$text\n";
$kopf = ['From' => 'WLS Website <' . VON . '>', 'MIME-Version' => '1.0', 'Content-Type' => 'text/plain; charset=UTF-8', 'Content-Transfer-Encoding' => 'base64'];
if ($email) $kopf['Reply-To'] = $email;
$ok = mail(AN, '=?UTF-8?B?' . base64_encode('Futteranfrage über wls-biofutter.de') . '?=', chunk_split(base64_encode($inhalt)), $kopf);
antwort($ok ? 200 : 500, $ok, $ok ? 'Ihre Anfrage ist gesendet. Wir melden uns bei Ihnen.' : 'Die Anfrage wurde nicht gesendet. Bitte rufen Sie an: 08261 7646-0.', $json);
