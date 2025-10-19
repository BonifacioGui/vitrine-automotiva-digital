<?php
include 'db_conexao.php';
header('Content-Type: application/json');

$sql_produtos = "SELECT * FROM produtos ORDER BY id DESC";
$resultado_produtos = mysqli_query($conexao, $sql_produtos);

// MUDANÇA: Sintaxe alterada de [] para array() para compatibilidade
$produtos = array();

if ($resultado_produtos && mysqli_num_rows($resultado_produtos) > 0) {
    while($produto = mysqli_fetch_assoc($resultado_produtos)) {
        $produto['id'] = (int)$produto['id'];
        
        $produto_id = $produto['id'];
        // MUDANÇA: Sintaxe alterada de [] para array() para compatibilidade
        $imagens_extras = array();
        
        $sql_imagens = "SELECT caminho_imagem FROM produto_imagens WHERE produto_id = ?";
        $stmt = mysqli_prepare($conexao, $sql_imagens);
        mysqli_stmt_bind_param($stmt, 'i', $produto_id);
        mysqli_stmt_execute($stmt);
        
        mysqli_stmt_bind_result($stmt, $caminho_imagem_resultado);
        while (mysqli_stmt_fetch($stmt)) {
            $imagens_extras[] = $caminho_imagem_resultado;
        }
        mysqli_stmt_close($stmt);

        $produto['imagens_extras'] = $imagens_extras;
        $produtos[] = $produto;
    }
}

mysqli_close($conexao);
echo json_encode($produtos);
?>