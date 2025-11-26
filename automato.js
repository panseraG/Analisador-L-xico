let automato = {
    estados: ['q0'],
    alfabeto: [...Array(26)].map((_, i) => String.fromCharCode(97 + i)),
    transicoes: {},
    estadoInicial: 'q0',
    estadosFinais: []
};

let palavrasDigitadas = [];

function mostrarMensagem(id, msg, tipo = "info") {
    const el = document.getElementById(id);
    el.textContent = msg;
    el.style.color = tipo === "erro" ? "#e63946" : tipo === "sucesso" ? "#06d6a0" : "#333";
}

function simboloInvalido(s) {
    return !automato.alfabeto.includes(s);
}

function clearHighlights() {
    document.querySelectorAll(".highlight-valid, .highlight-invalid")
        .forEach(el => el.classList.remove("highlight-valid", "highlight-invalid"));
}

function gerarAutomato() {
    const input = document.getElementById('inputText').value.toLowerCase().trim();

    if (input === "") {
        mostrarMensagem("output", "Por favor, insira uma palavra.", "erro");
        return;
    }

    if ([...input].some(simboloInvalido)) {
        mostrarMensagem("output", "A palavra contém símbolos fora do alfabeto (a-z).", "erro");
        return;
    }

    palavrasDigitadas.push(input);
    mostrarMensagem("palavraDigitadaOutput", `Palavras digitadas: ${palavrasDigitadas.join(", ")}`);

    let estadoAtual = automato.estadoInicial;
    let offset = automato.estados.length;

    for (let letra of input) {
        if (!automato.transicoes[estadoAtual]) automato.transicoes[estadoAtual] = {};

        if (!automato.transicoes[estadoAtual][letra]) {
            const novoEstado = `q${offset++}`;
            automato.estados.push(novoEstado);
            automato.transicoes[estadoAtual][letra] = novoEstado;
        }

        estadoAtual = automato.transicoes[estadoAtual][letra];
    }

    if (!automato.estadosFinais.includes(estadoAtual)) {
        automato.estadosFinais.push(estadoAtual);
    }

    atualizarTabela();
    mostrarMensagem("output", "Autômato gerado com sucesso!", "sucesso");

    document.getElementById('inputText').value = "";
}

function atualizarTabela() {
    const alfabeto = automato.alfabeto;

    let html = `
    <table class="table table-bordered">
        <thead class="table-dark">
            <tr>
                <th>Estados</th>
                ${alfabeto.map(a => `<th>${a}</th>`).join("")}
            </tr>
        </thead>
        <tbody>
    `;

    automato.estados.forEach(estado => {
        let label = estado;
        let classes = [];

        if (estado === automato.estadoInicial) {
            label = `→ ${estado}`;
            classes.push("estado-inicial");
        }
        if (automato.estadosFinais.includes(estado)) {
            label = `${label} *`;
            classes.push("estado-final");
        }

        html += `<tr class="${classes.join(" ")}">
                    <td>${label}</td>
                    ${alfabeto.map(letra => {
                        const destino = automato.transicoes[estado]?.[letra] || "-";
                        return `<td id="${estado}-${letra}">${destino}</td>`;
                    }).join("")}
                </tr>`;
    });

    html += `</tbody></table>`;
    document.getElementById('tabelaAutomato').innerHTML = html;
}

function verificarPalavra() {
    const palavra = document.getElementById('palavraVerificar').value.toLowerCase().trim();
    clearHighlights();

    if (palavra === "") {
        mostrarMensagem("verificacaoOutput", "Digite uma palavra para verificar.");
        return;
    }

    if ([...palavra].some(simboloInvalido)) {
        mostrarMensagem("verificacaoOutput", "A palavra contém símbolos inválidos.", "erro");
        return;
    }

    let estadoAtual = automato.estadoInicial;

    for (let letra of palavra) {
        const prox = automato.transicoes[estadoAtual]?.[letra];
        const cell = document.getElementById(`${estadoAtual}-${letra}`);

        if (cell && prox) {
            cell.classList.add('highlight-valid');
            estadoAtual = prox;
        } else {
            if (cell) cell.classList.add('highlight-invalid');
            mostrarMensagem("verificacaoOutput", "Palavra não aceita (transição inválida).", "erro");
            return;
        }
    }

    if (automato.estadosFinais.includes(estadoAtual)) {
        mostrarMensagem("verificacaoOutput", "Palavra aceita!", "sucesso");
    } else {
        mostrarMensagem("verificacaoOutput", "Palavra não aceita (não terminou em estado final).", "erro");
    }
}

function highlightSteps() {
    const palavra = document.getElementById('palavraVerificar').value.toLowerCase().trim();
    clearHighlights();

    if (palavra === "") {
        mostrarMensagem("verificacaoOutput", "");
        return;
    }

    if ([...palavra].some(simboloInvalido)) {
        mostrarMensagem("verificacaoOutput", "Contém símbolo inválido.", "erro");
        return;
    }

    let estadoAtual = automato.estadoInicial;

    for (let letra of palavra) {
        const prox = automato.transicoes[estadoAtual]?.[letra];
        const cell = document.getElementById(`${estadoAtual}-${letra}`);

        if (cell && prox) {
            cell.classList.add("highlight-valid");
            estadoAtual = prox;
        } else {
            if (cell) cell.classList.add("highlight-invalid");
            mostrarMensagem("verificacaoOutput", "Transição inválida.", "erro");
            return;
        }
    }

    if (automato.estadosFinais.includes(estadoAtual)) {
        mostrarMensagem("verificacaoOutput", "Palavra aceita!", "sucesso");
    } else {
        mostrarMensagem("verificacaoOutput", "Não terminou em estado final.", "erro");
    }
}