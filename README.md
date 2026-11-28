# Israel Junior | Engenharia de IA

Meu portfólio pessoal reúne projetos, trajetória e o caminho que estou construindo em Engenharia de Inteligência Artificial.

**[Acessar o portfólio](https://r4eldev.github.io/Portifolio-De-Israel-Junior/)**

![Abertura do portfólio com personagem em pixel art e identidade roxa e vermelha](docs/images/portfolio.jpg)

## Experiência visual

* Parallax e scrollytelling com movimento ligado à rolagem.
* Personagem em pixel art que percorre a página e comenta cada seção.
* Cursor de slime roxo e zoom do retrato na apresentação pessoal.
* Diagrama interativo sobre contexto, agentes, avaliação e observabilidade.
* Layout responsivo e modo tranquilo, respeitando a preferência por menos animações.

## Projetos em destaque

* **[Capivarinha](https://github.com/R4elDev/RAGPDF):** assistente com recuperação de contexto em PDFs, utilizando Python, LangChain, ChromaDB e Gemini.
* **[InfoHub](https://github.com/R4elDev/INFOHUB---BACKEND):** projeto em equipe de uma plataforma de descoberta de promoções com recursos de IA.

O site também apresenta meus conhecimentos iniciais em LangGraph e meus estudos em avaliação e observabilidade com LangSmith.

## Tecnologias do site

HTML, CSS e JavaScript nativo. Sem dependências de instalação e sem etapa de compilação.

```text
index.html        Conteúdo e estrutura
style.css         Identidade visual e layout responsivo
app.js            Rolagem, personagem e interações
assets/           Personagem e favicon
docs/images/      Captura de apresentação
```

## Executar localmente

Na pasta do projeto, execute:

```sh
python -m http.server 4173
```

Abra [http://localhost:4173](http://localhost:4173).

Para verificar a sintaxe do JavaScript, com Node.js instalado:

```sh
node --check app.js
```

## Demonstração de RAG

A interação disponível no portfólio é uma simulação local e determinística para explicar recuperação de contexto, validação e reconhecimento de informação ausente. Ela não consulta um modelo de linguagem, não executa agentes e não envia traces ao LangSmith.

## Publicação

O GitHub Pages publica os arquivos da raiz da branch `main`. Atualizações enviadas para essa branch são refletidas no site após a conclusão da publicação.

## Contato

[LinkedIn](https://www.linkedin.com/in/israel-junior7235/) · [GitHub](https://github.com/R4elDev)
