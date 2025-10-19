document.addEventListener('DOMContentLoaded', async () => {
    const params = new URLSearchParams(window.location.search);
    const idProdutoEdicao = params.get('id');

    if (idProdutoEdicao) {
        try {
            const response = await fetch('api/get_produtos.php');
            const produtos = await response.json();
            const produtoParaEditar = produtos.find(p => p.id == idProdutoEdicao);
            
            if (produtoParaEditar) {
                // Preenche todos os campos, incluindo os novos
                document.getElementById('produtoId').value = produtoParaEditar.id;
                document.getElementById('nomeProduto').value = produtoParaEditar.nomeProduto;
                document.getElementById('descricao').value = produtoParaEditar.descricao;
                document.getElementById('preco').value = parseFloat(produtoParaEditar.preco) > 0 ? produtoParaEditar.preco : '';
                document.getElementById('quantidade').value = parseInt(produtoParaEditar.quantidade) > 0 ? produtoParaEditar.quantidade : '';
                document.getElementById('status').value = produtoParaEditar.status;
            }
            document.querySelector('button[type="submit"]').textContent = 'Atualizar Produto';
        } catch (error) {
            console.error('Erro ao buscar produto para edição:', error);
            Toastify({ text: "Erro ao carregar dados para edição.", style: { background: "#c0392b" } }).showToast();
        }
    }
});

document.getElementById('formProduto').addEventListener('submit', async function (e) {
    e.preventDefault();
    
    const formData = new FormData();
    
    // Adiciona todos os dados de texto ao FormData
    formData.append('id', document.getElementById('produtoId').value);
    formData.append('nomeProduto', document.getElementById('nomeProduto').value.trim());
    formData.append('descricao', document.getElementById('descricao').value.trim());
    formData.append('preco', document.getElementById('preco').value.trim());
    formData.append('quantidade', document.getElementById('quantidade').value.trim());
    formData.append('status', document.getElementById('status').value);

    // Adiciona a foto principal
    const fotoPrincipalInput = document.getElementById('foto_principal');
    if (fotoPrincipalInput.files.length > 0) {
        formData.append('foto_principal', fotoPrincipalInput.files[0]);
    }

    // Adiciona as fotos da galeria
    const fotosGaleriaInput = document.getElementById('fotos_galeria');
    if (fotosGaleriaInput.files.length > 0) {
        for (const file of fotosGaleriaInput.files) {
            formData.append('fotos_galeria[]', file);
        }
    }

    // Envia o pacote completo para o PHP
    try {
        const response = await fetch('api/salvar_produto.php', {
            method: 'POST',
            body: formData
        });

        const resultado = await response.json();

        if (!response.ok) {
            throw new Error(resultado.mensagem || 'Erro desconhecido do servidor.');
        }

        Toastify({
            text: resultado.mensagem,
            duration: 3000,
            destination: "index.html",
            newWindow: false,
            close: true,
            gravity: "top",
            position: "right",
            style: { background: "linear-gradient(to right, #00b09b, #96c93d)" }
        }).showToast();
        
        this.reset();
        document.querySelector('button[type="submit"]').textContent = 'Salvar Produto';
        document.getElementById('produtoId').value = '';
        setTimeout(() => { window.location.href = 'index.html'; }, 2000);

    } catch (error) {
        console.error('Erro ao salvar o produto:', error);
        Toastify({
            text: "Erro ao salvar: " + error.message,
            duration: 5000,
            close: true,
            gravity: "top",
            position: "right",
            style: { background: "linear-gradient(to right, #e74c3c, #c0392b)" }
        }).showToast();
    }
});