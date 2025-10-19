// ===================================================================
// === ARQUIVO js/app.js - VERSÃO FINAL COM GALERIA CORRIGIDA ===
// ===================================================================

document.addEventListener('DOMContentLoaded', () => {
    renderizarProdutos();
    document.getElementById('busca').addEventListener('input', renderizarProdutos);
    document.getElementById('filtroStatus').addEventListener('change', renderizarProdutos);

    const galeriaModal = document.getElementById('galeriaModal');
    if (galeriaModal) {
        galeriaModal.addEventListener('show.bs.modal', event => {
            const cardImageTrigger = event.relatedTarget;
            const imagens = JSON.parse(cardImageTrigger.getAttribute('data-bs-images'));
            const nomeProduto = cardImageTrigger.getAttribute('data-bs-title');
            
            const modalTitle = galeriaModal.querySelector('.modal-title');
            modalTitle.textContent = "Galeria: " + nomeProduto;

            const carrosselContainer = document.getElementById('carrosselImagensContainer');
            carrosselContainer.innerHTML = '';

            if (!imagens || imagens.length === 0) {
                carrosselContainer.innerHTML = '<div class="carousel-item active"><p class="text-center p-5">Nenhuma imagem extra disponível.</p></div>';
                return;
            }

            imagens.forEach((imgSrc, index) => {
                if (!imgSrc) return;
                const div = document.createElement('div');
                div.className = `carousel-item ${index === 0 ? 'active' : ''}`;
                div.innerHTML = `<img src="${imgSrc}" class="d-block w-100" style="height: 450px; object-fit: contain;" alt="Imagem de ${nomeProduto}">`;
                carrosselContainer.appendChild(div);
            });
        });
    }
});

async function renderizarProdutos() {
    try {
        const response = await fetch('api/get_produtos.php');
        const todosProdutos = await response.json();
        
        const termoBusca = document.getElementById('busca').value.toLowerCase();
        const statusFiltro = document.getElementById('filtroStatus').value;

        const produtosFiltrados = todosProdutos.filter(produto => {
            if (produto.status === 'inativo') {
                return false;
            }
            const atendeBusca = produto.nomeProduto.toLowerCase().includes(termoBusca) || produto.descricao.toLowerCase().includes(termoBusca);
            let atendeStatus = true;
            if (statusFiltro !== 'todos') {
                if (statusFiltro === 'esgotado') {
                    atendeStatus = parseInt(produto.quantidade) === 0;
                } else if (statusFiltro === 'ativo') {
                    atendeStatus = parseInt(produto.quantidade) > 0;
                }
            }
            return atendeBusca && atendeStatus;
        });
        exibirCards(produtosFiltrados);
    } catch (error) {
        console.error("Erro ao renderizar produtos: ", error);
    }
}

function exibirCards(listaDeProdutos) {
    const container = document.getElementById('listaProdutos');
    container.innerHTML = '';

    if (listaDeProdutos.length === 0) {
        container.innerHTML = '<div class="col-12"><div class="alert alert-warning text-center">Nenhum produto encontrado.</div></div>';
        return;
    }

    listaDeProdutos.forEach(produto => {
        const col = document.createElement('div');
        col.className = "col-12 col-md-6 col-lg-4 mb-4";
        
        // CORREÇÃO APLICADA AQUI: Garante que as imagens não se repitam na galeria
        const todasAsImagens = [...new Set([produto.foto, ...(produto.imagens_extras || [])])].filter(img => img);
        
        const cardHTML = `
            <div class="card h-100 shadow-sm">
                <img src="${produto.foto || 'images/placeholder.png'}" 
                     class="card-img-top" alt="${produto.nomeProduto}"
                     onerror="this.onerror=null;this.src='images/placeholder.png';" style="cursor: pointer;"
                     data-bs-toggle="modal" data-bs-target="#galeriaModal"
                     data-bs-images='${JSON.stringify(todasAsImagens)}' data-bs-title="${produto.nomeProduto}">
                
                <div class="card-body d-flex flex-column">
                    <h5 class="card-title">${produto.nomeProduto}</h5>
                    <p class="card-text text-muted small">${produto.descricao}</p>
                    
                    <div class="mt-auto pt-2">
                        <p class="card-text fs-5 fw-bold">${parseFloat(produto.preco).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</p>
                        <p class="card-text">
                            <strong>Estoque:</strong> ${produto.quantidade} | 
                            <strong>Disponibilidade:</strong> ${getStatusBadge(produto)}
                        </p>
                    </div>
                </div>
            </div>`;
        col.innerHTML = cardHTML;
        container.appendChild(col);
    });
}

// Lógica correta do badge, baseada na quantidade
function getStatusBadge(produto) {
    if (parseInt(produto.quantidade) === 0) {
        return '<span class="badge bg-danger">Esgotado</span>';
    }
    // Se tem estoque, o status 'ativo' ou 'inativo' do sistema é respeitado
    if (produto.status === 'inativo') {
         return `<span class="badge bg-secondary">Inativo (Oculto)</span>`;
    }
    return '<span class="badge bg-success">Disponível</span>';
}