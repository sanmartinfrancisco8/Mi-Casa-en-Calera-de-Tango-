<?php
// server/mail.php
header('Content-Type: application/json');

// Cambia esta dirección por tu correo real donde quieras recibir los mensajes
define('DESTINATION_EMAIL', 'tu_correo@dominio.com');

// Honeypot para evitar spam: si el campo oculto tiene contenido, se descarta
if (!empty($_POST['comments'])) {
    echo json_encode(['ok' => false, 'error' => 'Spam detectado']);
    exit;
}

// Validar campos obligatorios
$name = trim($_POST['name'] ?? '');
$email = trim($_POST['email'] ?? '');
$phone = trim($_POST['phone'] ?? '');
$message = trim($_POST['message'] ?? '');

if ($name === '' || $email === '' || $message === '') {
    echo json_encode(['ok' => false, 'error' => 'Todos los campos obligatorios deben estar completos']);
    exit;
}

$subject = 'Consulta desde sitio web';
$body  = "Nombre: $name
";
$body .= "Email: $email
";
if ($phone !== '') {
    $body .= "Teléfono: $phone
";
}
$body .= "Mensaje:
$message
";

$headers  = "From: $email
";
$headers .= "Reply-To: $email
";
$headers .= "X-Mailer: PHP/" . phpversion();

if (mail(DESTINATION_EMAIL, $subject, $body, $headers)) {
    echo json_encode(['ok' => true]);
} else {
    echo json_encode(['ok' => false, 'error' => 'No se pudo enviar el correo.']);
}
?>
