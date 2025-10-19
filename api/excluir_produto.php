<?php
include 'db_conexao.php'; // Inclui nossa conexão com o banco

header('Content-Type: application/json');

// Pega os dados enviados pelo JavaScript
$dados = json_decode(file_get_contents('php://input'), true);
$id = isset($dados['id']) ? (int)$dados['id'] : null;

// Se não recebeu um ID, encerra com erro
if (!$id) {
    http_response_code(400); // Bad Request
    // MUDANÇA: Sintaxe de array alterada para compatibilidade
    echo json_encode(array('mensagem' => 'Erro: ID do produto não fornecido.'));
    exit;
}

// Apaga primeiro as imagens da galeria associadas para não deixar lixo no banco
$sql_delete_galeria = "DELETE FROM produto_imagens WHERE produto_id = ?";
$stmt_galeria = mysqli_prepare($conexao, $sql_delete_galeria);
mysqli_stmt_bind_param($stmt_galeria, 'i', $id);
mysqli_stmt_execute($stmt_galeria);
mysqli_stmt_close($stmt_galeria);

// Agora, prepara o comando SQL para apagar o produto principal
$sql = "DELETE FROM produtos WHERE id = ?";
$stmt = mysqli_prepare($conexao, $sql);

// Associa o ID à consulta de forma segura
mysqli_stmt_bind_param($stmt, 'i', $id);

// Executa o comando
if (mysqli_stmt_execute($stmt)) {
    // Verifica se alguma linha foi realmente afetada (se o produto existia)
    if (mysqli_stmt_affected_rows($stmt) > 0) {
        // MUDANÇA: Sintaxe de array alterada
        echo json_encode(array('mensagem' => 'Produto e suas imagens foram excluídos com sucesso.'));
    } else {
        // MUDANÇA: Sintaxe de array alterada
        echo json_encode(array('mensagem' => 'Nenhum produto encontrado com este ID.'));
    }
} else {
    // Se deu erro na execução do SQL
    http_response_code(500); 
    // MUDANÇA: Sintaxe de array alterada
    echo json_encode(array('mensagem' => 'Erro ao excluir o produto no banco de dados.'));
}

// Fecha as conexões
mysqli_stmt_close($stmt);
mysqli_close($conexao);
?>