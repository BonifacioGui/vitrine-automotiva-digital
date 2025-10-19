<?php
include 'db_conexao.php';
header('Content-Type: application/json');

// --- Lendo dados de texto de $_POST (Sintaxe Universal) ---
$id = !empty($_POST['id']) ? (int)$_POST['id'] : null;
$nomeProduto = isset($_POST['nomeProduto']) ? trim($_POST['nomeProduto']) : '';
$descricao = isset($_POST['descricao']) ? trim($_POST['descricao']) : '';
$preco = isset($_POST['preco']) ? (float)$_POST['preco'] : 0.0;
$quantidade = isset($_POST['quantidade']) ? (int)$_POST['quantidade'] : 0;
$status = isset($_POST['status']) ? $_POST['status'] : '';

// --- Validação no backend ---
if (empty($nomeProduto) || empty($descricao) || empty($status) || !is_numeric($preco) || !is_numeric($quantidade)) {
    http_response_code(400);
    echo json_encode(array('mensagem' => 'Erro: Verifique se todos os campos obrigatórios foram preenchidos corretamente.'));
    exit;
}
if ($preco <= 0 || $quantidade < 0) {
    http_response_code(400);
    echo json_encode(array('mensagem' => 'Erro: Preço deve ser maior que zero e quantidade não pode ser negativa.'));
    exit;
}

// --- Lógica de Upload da FOTO PRINCIPAL ---
$caminho_foto_principal_final = '';
if (isset($_FILES['foto_principal']) && $_FILES['foto_principal']['error'] == 0) {
    $pasta_destino = '../uploads/';
    $nome_arquivo = uniqid() . '-' . basename($_FILES['foto_principal']['name']);
    if (move_uploaded_file($_FILES['foto_principal']['tmp_name'], $pasta_destino . $nome_arquivo)) {
        $caminho_foto_principal_final = 'uploads/' . $nome_arquivo;
    }
}

// --- Lógica de Banco de Dados: Salva ou atualiza o PRODUTO primeiro ---
if ($id) {
    // MODO EDIÇÃO
    if (empty($caminho_foto_principal_final)) {
        $sql_foto = "SELECT foto FROM produtos WHERE id = ?";
        $stmt_foto = mysqli_prepare($conexao, $sql_foto);
        mysqli_stmt_bind_param($stmt_foto, 'i', $id);
        mysqli_stmt_execute($stmt_foto);
        mysqli_stmt_bind_result($stmt_foto, $caminho_foto_antigo);
        mysqli_stmt_fetch($stmt_foto);
        $caminho_foto_principal_final = $caminho_foto_antigo ? $caminho_foto_antigo : 'images/placeholder.png';
        mysqli_stmt_close($stmt_foto);
    }
    
    $sql = "UPDATE produtos SET nomeProduto = ?, descricao = ?, preco = ?, quantidade = ?, status = ?, foto = ? WHERE id = ?";
    $stmt = mysqli_prepare($conexao, $sql);
    mysqli_stmt_bind_param($stmt, 'ssdissi', $nomeProduto, $descricao, $preco, $quantidade, $status, $caminho_foto_principal_final, $id);
    $mensagem = 'Produto atualizado. ';

} else {
    // MODO CRIAÇÃO
    $caminho_foto_principal_final = !empty($caminho_foto_principal_final) ? $caminho_foto_principal_final : 'images/placeholder.png';
    $sql = "INSERT INTO produtos (nomeProduto, descricao, preco, quantidade, status, foto) VALUES (?, ?, ?, ?, ?, ?)";
    $stmt = mysqli_prepare($conexao, $sql);
    mysqli_stmt_bind_param($stmt, 'ssdiss', $nomeProduto, $descricao, $preco, $quantidade, $status, $caminho_foto_principal_final);
    $mensagem = 'Produto criado. ';
}

if (!mysqli_stmt_execute($stmt)) {
    http_response_code(500);
    echo json_encode(array('mensagem' => 'Erro ao salvar dados principais do produto: ' . mysqli_stmt_error($stmt)));
    exit;
}
$produto_id = $id ? $id : mysqli_insert_id($conexao);
mysqli_stmt_close($stmt);

// --- Lógica para ATUALIZAR as FOTOS DA GALERIA ---
if (isset($_FILES['fotos_galeria']) && !empty($_FILES['fotos_galeria']['name'][0])) {
    if ($produto_id) {
        $sql_delete_galeria = "DELETE FROM produto_imagens WHERE produto_id = ?";
        $stmt_delete = mysqli_prepare($conexao, $sql_delete_galeria);
        mysqli_stmt_bind_param($stmt_delete, 'i', $produto_id);
        mysqli_stmt_execute($stmt_delete);
        mysqli_stmt_close($stmt_delete);
    }
    
    $fotos_galeria = $_FILES['fotos_galeria'];
    $contador_imagens = 0;
    for ($i = 0; $i < count($fotos_galeria['name']); $i++) {
        if ($fotos_galeria['error'][$i] == 0) {
            $pasta_destino = '../uploads/';
            $nome_arquivo_galeria = uniqid() . '-' . basename($fotos_galeria['name'][$i]);
            if (move_uploaded_file($fotos_galeria['tmp_name'][$i], $pasta_destino . $nome_arquivo_galeria)) {
                $caminho_imagem_db = 'uploads/' . $nome_arquivo_galeria;
                $sql_galeria = "INSERT INTO produto_imagens (produto_id, caminho_imagem) VALUES (?, ?)";
                $stmt_galeria = mysqli_prepare($conexao, $sql_galeria);
                mysqli_stmt_bind_param($stmt_galeria, 'is', $produto_id, $caminho_imagem_db);
                mysqli_stmt_execute($stmt_galeria);
                mysqli_stmt_close($stmt_galeria);
                $contador_imagens++;
            }
        }
    }
    if($contador_imagens > 0) {
        $mensagem .= "$contador_imagens imagem(ns) da galeria salvas.";
    }
}

mysqli_close($conexao);
echo json_encode(array('mensagem' => trim($mensagem)));
?>