document.addEventListener('DOMContentLoaded', () => {
    renderizarProdutosAdmin();
    document.getElementById('busca').addEventListener('input', renderizarProdutosAdmin);
    document.getElementById('filtroStatus').addEventListener('change', renderizarProdutosAdmin);
});

async function renderizarProdutosAdmin() {
    try {
        const response = await fetch('api/get_produtos.php');
        const todosProdutos = await response.json();

        const termoBusca = document.getElementById('busca').value.toLowerCase();
        const statusFiltro = document.getElementById('filtroStatus').value;

        const produtosFiltrados = todosProdutos.filter(produto => {
            const atendeBusca = produto.nomeProduto.toLowerCase().includes(termoBusca) || 
                                produto.descricao.toLowerCase().includes(termoBusca);
            
            // Na página de admin, o filtro 'todos' mostra TUDO, incluindo inativos.
            const atendeStatus = (statusFiltro === 'todos') ? true : produto.status === statusFiltro;
            
            return atendeBusca && atendeStatus;
        });

        exibirCardsAdmin(produtosFiltrados);

    } catch (error) {
        console.error('Erro ao renderizar produtos:', error);
    }
}

function exibirCardsAdmin(listaDeProdutos) {
    const container = document.getElementById('listaProdutos');
    container.innerHTML = '';

    if (listaDeProdutos.length === 0) {
        container.innerHTML = '<div class="col-12"><div class="alert alert-info text-center">Nenhum produto cadastrado.</div></div>';
        return;
    }

    listaDeProdutos.forEach(produto => {
        const col = document.createElement('div');
        col.className = "col-md-4";
        
        // CARD COM BOTÕES DE AÇÃO
        const cardHTML = `
            <div class="card h-100 shadow-sm">
                <img src="${produto.foto || 'images/placeholder.png'}" class="card-img-top" alt="${produto.nomeProduto}" onerror="this.onerror=null;this.src='images/placeholder.png';">
                <div class="card-body d-flex flex-column">
                    <h5 class="card-title">${produto.nomeProduto}</h5>
                    <p class="card-text text-muted small">${produto.descricao}</p>
                    <p class="card-text mt-auto pt-2"><strong>Status:</strong> ${getStatusBadge(produto)}</p>
                </div>
                <div class="card-footer d-flex justify-content-end gap-2">
                    <button class="btn btn-sm btn-warning" onclick="editarProduto(${produto.id})">Editar</button>
                    <button class="btn btn-sm btn-danger" onclick="excluirProduto(${produto.id})">Excluir</button>
                </div>
            </div>
        `;
        col.innerHTML = cardHTML;
        container.appendChild(col);
    });
}

// As funções getStatusBadge e editarProduto são as mesmas, mas precisam estar aqui.
function getStatusBadge(produto) {
    if (produto.status === 'esgotado') return '<span class="badge bg-danger">Esgotado</span>';
    if (produto.status === 'ativo') return '<span class="badge bg-success">Disponível</span>';
    return `<span class="badge bg-secondary">${produto.status}</span>`;
}

function editarProduto(id) {
    window.location.href = `formulario.html?id=${id}`;
}

// NOVA FUNÇÃO PARA EXCLUIR
async function excluirProduto(id) {
    // Pede confirmação para evitar exclusões acidentais
    if (!confirm('Tem certeza que deseja excluir este produto? Esta ação não pode ser desfeita.')) {
        return;
    }

    try {
        const response = await fetch('api/excluir_produto.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id: id })
        });

        const resultado = await response.json();
        alert(resultado.mensagem);

        if (response.ok) {
            renderizarProdutosAdmin(); // Atualiza a lista na tela
        }

    } catch (error) {
        console.error('Erro ao excluir produto:', error);
        alert('Ocorreu um erro ao tentar excluir o produto.');
    }
}