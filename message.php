<?php
// message.php: Script zur Verarbeitung des Kontaktformulars und Versand per E-Mail.
require __DIR__ . '/vendor/autoload.php';
use PHPMailer\\PHPMailer\\PHPMailer;
use PHPMailer\\PHPMailer\\Exception;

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

// 5. E-Mail senden mit PHPMailer
$mail = new PHPMailer(true);

$mail->SMTPDebug = 0; // Set to 2 for debugging
$mail->isSMTP();
$mail->Host = 'smtp.gmx.com';
$mail->SMTPAuth = true;
$mail->Username = 'elias.quaer@gmx.de';
$mail->Password = 'cz}JMsZ0964AlwsX'; // TODO: Enter your actual GMX SMTP password here
$mail->SMTPSecure = PHPMailer::ENCRYPTION_STARTTLS;
$mail->Port = 587;

$mail->setFrom('noreply@deine-website.de', 'Web Form');
$mail->addAddress($recipient);
$mail->addReplyTo($email, $name);

$mail->isHTML(false);
$mail->Subject = $subject;
$mail->Body = $message_body;

try {
    $mail->send();
    header("Location: index.html?status=success&message=Ihre Nachricht wurde erfolgreich gesendet und wird bald bearbeitet.");
    exit;
} catch (Exception $e) {
    header("Location: index.html?status=error&message=Es ist ein technischer Fehler beim Senden Ihrer Nachricht aufgetreten: " . $mail->ErrorInfo);
    exit;
}
