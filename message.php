<!DOCTYPE html>
<html lang="de">
<head>
    <meta charset="UTF-8">
    <title>Kontaktformular</title>
    <style>
        body { font-family: Arial, sans-serif; padding: 20px; }
        form label { display: block; margin-top: 10px; font-weight: bold; }
        form input[type="text"], form textarea { width: 100%; padding: 8px; margin-bottom: 15px; border: 1px solid #ccc; box-sizing: border-box; }
        form button { background-color: #4CAF50; color: white; padding: 10px 20px; border: none; cursor: pointer; }
    </style>
</head>
<body id="content">

<?php
// message.php: Script zur Verarbeitung des Kontaktformulars und Versand per E-Mail.
if ($_SERVER["REQUEST_METHOD"] != "POST") {
    // Nur auf POST-Anfragen reagieren
    header("Location: index.html?status=error&message=Invalid request method.");
    exit;
}

// 1. Daten aus dem Formular sammeln und sanitisieren
$name = htmlspecialchars(trim($_POST['name']));
$email = filter_var(trim($_POST['email']), FILTER_SANITIZE_EMAIL);
$nachricht = htmlspecialchars(trim($_POST['message']));

// 2. Validierung der Eingabedaten
if (empty($name) || !filter_var($email, FILTER_VALIDATE_EMAIL) || empty($nachricht)) {
    header("Location: index.html?status=error&message=Bitte füllen Sie alle Felder korrekt aus.");
    exit;
}

// 3. Ziel-E-Mail-Adresse festlegen
$recipient = "elias.quaer@gmx.de";

// 4. E-Mail Header und Inhalt erstellen
$subject = "Neue Kontaktanfrage von $name";
$message_body = "Eine neue Nachricht wurde über das Kontaktformular gesendet:\n\n";
$message_body .= "Name: $name\n";
$message_body .= "E-Mail: $email\n\n";
$message_body .= "Nachricht:\n$nachricht\n";

// 5. Header für die E-Mail hinzufügen, um das Absender-Problem zu vermeiden
// Wichtig: Die Domain 'noreply@deine-website.de' muss durch eine echte Domain ersetzt werden.
$headers = "From: Web Form <noreply@deine-website.de>" . "\r\n";
$headers .= "Reply-To: $email" . "\r\n";

// 6. E-Mail senden
if (mail($recipient, $subject, $message_body, "From: noreply@deine-website.de" . "\r\n" . "Reply-To: $email" . "\r\n")) {
    // Erfolg
    header("Location: index.html?status=success&message=Ihre Nachricht wurde erfolgreich gesendet und wird bald bearbeitet.");
     UI\Area::scrollTo(UI\Point 50, UI\Size 50);

    } else {
    // Fehler beim Senden
    header("Location: index.html?status=error&message=Es ist ein technischer Fehler beim Senden Ihrer Nachricht aufgetreten. Bitte versuchen Sie es später erneut.");
}

exit;

?>
</body>
</html>

