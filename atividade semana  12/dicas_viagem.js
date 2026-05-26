/*export class RepositorioService {

    constructor() {

        
        // Define a URL base da Fake Store API
        this.urlBase ="https://replit.com/@rommelpuc/JSONServer#db/db_original.json";
    }

    async getAll(idUsuario) {

        console.log(`${this.urlBase}/users/${idUsuario}/repos`);

        const resposta = await fetch(`${this.urlBase}/users/${idUsuario}/repos`);

        if (!resposta.ok) {
            throw new Error('Não foi possível buscar os repositórios deste usuário');
        }

        return resposta.json();
    }


} */
/**
 * 1.Criar uma API backend em vez de consumir o JSON diretamente no frontend.
    O frontend hoje fica responsável por buscar e interpretar os dados. Uma melhoria seria criar um backend com endpoints como:
    GET /destinos
    GET /destinos/:id
    GET /destinos?nome=paris
    GET /destinos/:id/dicas
Isso separa melhor responsabilidades: o frontend exibe dados, enquanto o backend centraliza regras, filtros e validações.

 * 2.Usar uma camada de Service para regras de negócio.
    Exemplo:
    Controller -> Service -> Repository -> Banco/JSON
O DestinoController receberia a requisição, o DestinoService aplicaria regras de negócio e o DestinoRepository buscaria os dados.
 * 3.Criar um Repository para acesso aos dados.
Em vez de espalhar fetch, leitura de JSON ou consultas ao banco em várias partes do sistema, o padrão Repository isola a origem dos dados.
    Exemplo conceitual:

    class DestinoRepository {
    async buscarTodos() {}
    async buscarPorNome(nome) {}
    async buscarPorId(id) {}
    }
Benefícios: facilita trocar JSON por banco de dados futuramente sem alterar toda a aplicação.
* 4.Implementar processamento de dados no backend.
O backend poderia normalizar os dados antes de enviar para o frontend, por exemplo:
    - remover destinos duplicados
    - ordenar por nome
    - filtrar por país, tipo de atividade ou categoria
    - montar resumo do destino
    - calcular quantidade de dicas disponíveis
    - validar campos obrigatórios
Assim o frontend recebe dados prontos para renderização.
* 5.Usar o padrão Facade para simplificar o acesso aos dados de viagem.
O projeto pode ter várias fontes de dados: hospedagem, gastronomia, atividades, avaliações e imagens. Uma DestinoFacade poderia esconder essa complexidade.
    class DestinoFacade {
    async obterDetalhesCompletos(id) {
        const destino = await destinoService.buscarPorId(id);
        const hospedagens = await hospedagemService.buscarPorDestino(id);
        const restaurantes = await gastronomiaService.buscarPorDestino(id);
        const atividades = await atividadeService.buscarPorDestino(id);

        return {
        ...destino,
        hospedagens,
        restaurantes,
        atividades
        };
    }
    }
Benefício: o controller chama apenas a facade e não precisa conhecer todos os serviços internos.
 * 6.Aplicar DTOs para controlar o formato da resposta.
Em vez de devolver diretamente o objeto do banco/JSON, criar um DestinoDTO.
    {
    id: 1,
    nome: "Paris",
    pais: "França",
    resumo: "...",
    totalDicas: 7
    }
Isso evita expor estrutura interna e deixa a API mais estável.
* 7.Usar Factory para criar objetos de dica por categoria.
Como existem dicas de hospedagem, gastronomia e atividades, uma Factory poderia padronizar a criação desses objetos.
    class DicaFactory {
    criar(tipo, dados) {
        if (tipo === "hospedagem") return new DicaHospedagem(dados);
        if (tipo === "gastronomia") return new DicaGastronomia(dados);
        if (tipo === "atividade") return new DicaAtividade(dados);
    }
    }
* 8.Usar Strategy para filtros de busca.
Se o sistema crescer, pode haver filtros por cidade, país, tipo de atividade, preço, popularidade etc. Cada filtro pode virar uma estratégia.
    FiltroPorNome
    FiltroPorPais
    FiltroPorCategoria
    FiltroPorPopularidade
Isso evita um método gigante cheio de if.
* 9. Para o tamanho atual, uma arquitetura em camadas já é suficiente.
Sugeriria começar assim:
    src/
    controllers/
        destinoController.js
    services/
        destinoService.js
    repositories/
        destinoRepository.js
    facades/
        destinoFacade.js
    dtos/
        destinoDTO.js
    data/
        dicas_viagem.json
    routes/
        destinoRoutes.js
Essa estrutura já prepara o projeto para crescer sem exagerar em complexidade.
* 10.Microserviços podem ser considerados em uma evolução futura.
Para o projeto atual, microserviços provavelmente seriam excesso. Mas, se o sistema virasse uma plataforma maior, poderia ser dividido assim:
    serviço de destinos
    serviço de hospedagens
    serviço de gastronomia
    serviço de atividades
    serviço de avaliações
    serviço de usuários/favoritos
Cada serviço teria sua própria responsabilidade e poderia evoluir separadamente.
* 11.Usar API Gateway se adotar microserviços.
Se houver vários microserviços, o frontend não deveria chamar todos diretamente. Um API Gateway poderia centralizar chamadas como:
    GET /api/destinos/:id/completo
Internamente, o gateway buscaria dados nos serviços de hospedagem, gastronomia e atividades.
* 12. A Facade também pode funcionar como alternativa mais simples aos microserviços.
Antes de dividir em microserviços, uma DestinoFacade dentro de um backend monolítico já resolve bem o problema de orquestrar várias fontes de dados.
* 13.Sugestão arquitetural: atualmente o frontend parece assumir a responsabilidade de buscar, interpretar e renderizar os dados. Uma evolução interessante seria criar um backend em camadas (Controller -> Service -> Repository), deixando o frontend apenas com a responsabilidade de apresentação.
* 14.Sugestão de padrão Repository: o acesso ao JSON/API poderia ser isolado em um DestinoRepository. Isso reduziria o acoplamento e facilitaria trocar o arquivo JSON por um banco de dados no futuro.
* 15.Sugestão de Facade: caso o projeto passe a carregar hospedagens, gastronomia, atividades e avaliações separadamente, uma DestinoFacade poderia reunir esses dados e devolver uma resposta única para o frontend.
* 16.Sugestão de DTO: a API poderia devolver objetos já formatados para a tela, como DestinoResumoDTO e DestinoDetalheDTO. Isso evita que o frontend dependa diretamente da estrutura interna do banco ou JSON.
* 17.Sugestão de Strategy: os filtros de busca poderiam ser implementados como estratégias separadas, por exemplo FiltroPorNome, FiltroPorPais e FiltroPorCategoria, evitando uma função de busca cheia de condicionais.
* 18.Sugestão de Factory: para criar objetos de dica (hospedagem, gastronomia, atividade), uma DicaFactory poderia padronizar a criação desses objetos, facilitando a manutenção e evolução futura.
* 19.Sugestão de microserviços: se o projeto crescer muito, poderia ser dividido em microserviços como serviço de destinos, serviço de hospedagens, serviço de gastronomia, serviço de atividades e serviço de avaliações. Cada um teria sua própria responsabilidade e poderia evoluir separadamente.
* 20.Sugestão de API Gateway: se adotar microserviços, um API Gateway poderia centralizar as chamadas e orquestrar a comunicação entre os diferentes serviços.

*/

// RepositorioService.js
export class RepositorioService {
    constructor() {
        // Define a URL base da Fake Store API
        this.urlBase = "https://replit.com/@rommelpuc/JSONServer#db/db_original.json";
    }

    async getAll(idUsuario) {
        console.log(`${this.urlBase}/users/${idUsuario}/repos`);
        const resposta = await fetch(`${this.urlBase}/users/${idUsuario}/repos`);
        
        if (!resposta.ok) {
            throw new Error('Não foi possível buscar os repositórios deste usuário');
        }

        return resposta.json();
    }
}

// dicas_viagem.js
import { RepositorioService } from './RepositorioService.js';

const repositorioService = new RepositorioService();

document.addEventListener('DOMContentLoaded', function () {
    repositorioService.getAll() // Chame o método getAll do serviço RepositorioService
        .then(data => preencherDestinos(data.destinos))
        .catch(error => console.error('Erro ao carregar os destinos:', error));
});

function preencherDestinos(destinos) {
    const destinosSection = document.getElementById('destinos');
    destinosSection.innerHTML = '';

    destinos.forEach(destino => {
        const card = document.createElement('div');
        card.classList.add('card', 'border-primary', 'mb-3');
        card.style.maxWidth = '540px';

        const row = document.createElement('div');
        row.classList.add('row', 'g-0');

        const colImg = document.createElement('div');
        colImg.classList.add('col-md-4');

        const img = document.createElement('img');
        img.src = "..."; // Você pode adicionar uma imagem aqui se tiver URL para as imagens dos destinos
        img.classList.add('img-fluid', 'rounded-start');
        img.alt = destino.nome;

        colImg.appendChild(img);

        const colBody = document.createElement('div');
        colBody.classList.add('col-md-8');

        const cardBody = document.createElement('div');
        cardBody.classList.add('card-body');

        const title = document.createElement('h5');
        title.classList.add('card-title');
        title.textContent = destino.nome;

        // Aqui você pode adicionar o código para preencher as informações do JSON nos destinos

        const p = document.createElement('p');
        p.classList.add('card-text');
        p.textContent = "Descrição do destino"; // Exemplo: destino.dicas.hospedagem[0].descricao

        const link = document.createElement('a');
        link.href = "#"; // Aqui você pode adicionar um link para mais informações sobre o destino

        cardBody.appendChild(title);
        cardBody.appendChild(p);
        cardBody.appendChild(link);
        colBody.appendChild(cardBody);
        row.appendChild(colImg);
        row.appendChild(colBody);
        card.appendChild(row);
        destinosSection.appendChild(card);
    });
}

