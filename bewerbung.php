<?php
// Nimmt das Bewerbungsformular entgegen und schickt es mit Anhängen per E-Mail. Speichert nichts.
declare(strict_types=1);
const AN  = 'a.weikmann@wls-biofutter.de';
const VON = 'info@biofutter-wls.de'; // muss ein Postfach der eigenen Domain sein
const MAX_DATEIEN = 3;
const MAX_BYTES = 10 * 1024 * 1024;
const TYPEN = ['application/pdf' => 'pdf', 'image/jpeg' => 'jpg', 'image/png' => 'png'];

$json = str_contains($_SERVER['HTTP_ACCEPT'] ?? '', 'application/json');
function antwort(int $code, bool $ok, string $text, bool $json, string $fehler = ''): never {
    http_response_code($code);
    if ($json) { header('Content-Type: application/json; charset=utf-8'); echo json_encode(['ok' => $ok, 'fehler' => $fehler]); exit; }
    header('Content-Type: text/html; charset=utf-8');
    echo '<!doctype html><html lang="de"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Bewerbung</title><link rel="stylesheet" href="css/style.css"><main class="seite"><h1>Bewerbung</h1><p>' . htmlspecialchars($text) . '</p><p><a href="./#karriere">Zurück zur Website</a></p></main></html>';
    exit;
}
$feld = fn(string $n): string => is_string($_POST[$n] ?? null) ? trim($_POST[$n]) : '';
$zeile = fn(string $n, int $max): string => mb_substr(preg_replace('/[\r\n\t]+/', ' ', $feld($n)), 0, $max);

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') antwort(405, false, 'Bitte nutze das Formular auf der Website.', $json);
if ($feld('webseite') !== '') antwort(200, true, 'Deine Bewerbung ist gesendet.', $json); // Spam-Falle

$name = $zeile('name', 100);
$email = filter_var($zeile('email', 150), FILTER_VALIDATE_EMAIL);
$text = mb_substr($feld('nachricht'), 0, 4000);
if ($name === '' || !$email) antwort(422, false, 'Bitte trag deinen Namen und deine E-Mail-Adresse ein.', $json);

// Anhänge prüfen
$anhaenge = [];
$f = $_FILES['dateien'] ?? null;
if ($f && is_array($f['name'])) {
    $summe = 0;
    foreach ($f['name'] as $i => $original) {
        if ($f['error'][$i] === UPLOAD_ERR_NO_FILE) continue;
        if ($f['error'][$i] !== UPLOAD_ERR_OK) antwort(422, false, 'Eine Datei ist zu groß oder kam nicht vollständig an.', $json, 'dateien');
        $typ = (new finfo(FILEINFO_MIME_TYPE))->file($f['tmp_name'][$i]);
        if (!isset(TYPEN[$typ])) antwort(422, false, 'Bitte nur PDF, JPG oder PNG anhängen.', $json, 'dateien');
        $summe += (int) $f['size'][$i];
        $basis = preg_replace('/[^A-Za-z0-9_-]+/', '-', pathinfo((string) $original, PATHINFO_FILENAME)) ?: 'anhang';
        $anhaenge[] = ['name' => substr($basis, 0, 60) . '.' . TYPEN[$typ], 'typ' => $typ, 'inhalt' => file_get_contents($f['tmp_name'][$i])];
    }
    if (count($anhaenge) > MAX_DATEIEN || $summe > MAX_BYTES) antwort(422, false, 'Bitte höchstens 3 Dateien mit zusammen 10 MB anhängen.', $json, 'dateien');
}

$inhalt = "Bewerbung als Produktionsmitarbeiter (m/w/d)\n\nName: $name\nE-Mail: $email\nTelefon: {$zeile('telefon', 50)}\nFrühester Beginn: {$zeile('start', 100)}\nAnhänge: " . count($anhaenge) . "\n\n$text\n";
$grenze = 'wls-' . bin2hex(random_bytes(12));
$koerper = "--$grenze\r\nContent-Type: text/plain; charset=UTF-8\r\nContent-Transfer-Encoding: base64\r\n\r\n" . chunk_split(base64_encode($inhalt));
foreach ($anhaenge as $a) {
    $koerper .= "--$grenze\r\nContent-Type: {$a['typ']}; name=\"{$a['name']}\"\r\nContent-Transfer-Encoding: base64\r\nContent-Disposition: attachment; filename=\"{$a['name']}\"\r\n\r\n" . chunk_split(base64_encode($a['inhalt']));
}
$koerper .= "--$grenze--\r\n";
$kopf = ['From' => 'WLS Website <' . VON . '>', 'Reply-To' => $email, 'MIME-Version' => '1.0', 'Content-Type' => "multipart/mixed; boundary=\"$grenze\""];
$ok = mail(AN, '=?UTF-8?B?' . base64_encode("Bewerbung Produktion: $name") . '?=', $koerper, $kopf);
antwort($ok ? 200 : 500, $ok, $ok ? 'Deine Bewerbung ist gesendet. Wir melden uns bei dir.' : 'Die Bewerbung wurde nicht gesendet. Bitte ruf uns an: 08261 7646-0.', $json);
