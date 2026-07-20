// 1. Modelagem de Dados

// Objeto para armazenar os dados do aluno que está sendo cadastrado.
const aluno = {
    nome: '',
    email: '',
    foto: null, // Armazenará a imagem em formato base64
    endereco: {
        cep: '',
        logradouro: '',
        bairro: '',
        cidade: '',
        estado: ''
    },
    materias: [
        { nome: 'Português', nota: null },
        { nome: 'Matemática', nota: null },
        { nome: 'História', nota: null },
        { nome: 'Ciências', nota: null }
    ]
};

// Array para "simular" um banco de dados em memória.
const dbAlunos = [];

// 2. Desenvolvimento da Interface e ViaCEP
document.addEventListener('DOMContentLoaded', () => {
    const cepInput = document.getElementById('cep');
    cepInput.addEventListener('blur', buscaEndereco);
});

/**
 * Busca o endereço a partir de um CEP usando a API ViaCEP.
 * @param {Event} event - O evento de 'blur' do campo CEP.
 */
async function buscaEndereco(event) {
    const cep = event.target.value.replace(/\D/g, ''); // Remove caracteres não numéricos

    if (cep.length !== 8) {
        alert('CEP inválido. O CEP deve conter 8 dígitos.');
        return;
    }

    try {
        const response = await fetch(`https://viacep.com.br/ws/${cep}/json/`);
        const data = await response.json();

        if (data.erro) {
            alert('CEP não encontrado.');
            return;
        }

        document.getElementById('logradouro').value = data.logradouro;
        document.getElementById('bairro').value = data.bairro;
        document.getElementById('cidade').value = data.localidade;
        document.getElementById('estado').value = data.uf;
    } catch (error) {
        console.error('Erro ao buscar CEP:', error);
        alert('Não foi possível buscar o endereço. Verifique sua conexão.');
    }
}

// 3. Integração com a Câmera
document.addEventListener('DOMContentLoaded', () => {
    // ... (código anterior do event listener)

    const video = document.getElementById('video');
    const canvas = document.getElementById('canvas');
    const snapButton = document.getElementById('snap');
    const fileInput = document.getElementById('foto-upload');

    // Inicia a câmera
    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        navigator.mediaDevices.getUserMedia({ video: true })
            .then(stream => {
                video.srcObject = stream;
                video.play();
            })
            .catch(err => {
                console.error("Erro ao acessar a câmera: ", err);
                alert('Não foi possível acessar a câmera. Você pode enviar um arquivo.');
            });
    }

    // Tira a foto ao clicar no botão
    snapButton.addEventListener('click', () => {
        const context = canvas.getContext('2d');
        context.drawImage(video, 0, 0, 320, 240);
        aluno.foto = canvas.toDataURL('image/png');
        console.log('Foto capturada!');
    });

    // Carrega a foto a partir de um arquivo
    fileInput.addEventListener('change', (event) => {
        const file = event.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (e) => {
            aluno.foto = e.target.result;
            // Opcional: desenhar a imagem no canvas para feedback visual
            const img = new Image();
            img.onload = () => {
                const context = canvas.getContext('2d');
                context.clearRect(0, 0, canvas.width, canvas.height);
                context.drawImage(img, 0, 0, 320, 240);
            }
            img.src = e.target.result;
            console.log('Foto carregada do arquivo!');
        };
        reader.readAsDataURL(file);
    });
});

// 4. Lógica de Negócio e Boletim
document.addEventListener('DOMContentLoaded', () => {
    // ... (código anterior do event listener)
    const form = document.getElementById('studentForm');
    form.addEventListener('submit', gerarBoletim);

    renderizarMaterias();
});

/**
 * Renderiza os campos de input para as notas das matérias.
 */
function renderizarMaterias() {
    const container = document.getElementById('materias-container');
    container.innerHTML = '';
    aluno.materias.forEach((materia, index) => {
        const div = document.createElement('div');
        div.classList.add('materia-item');
        div.innerHTML = `
            <label for="materia-${index}">${materia.nome}:</label>
            <input type="number" id="materia-${index}" class="nota-input" min="0" max="10" step="0.1" placeholder="0.0">
        `;
        container.appendChild(div);
    });
}

/**
 * Processa o formulário, calcula a média e gera o boletim.
 * @param {Event} event
 */
function gerarBoletim(event) {
    event.preventDefault(); // Impede o envio padrão do formulário

    // 1. Coletar e validar dados do formulário
    aluno.nome = document.getElementById('nome').value;
    aluno.email = document.getElementById('email').value;
    aluno.endereco.cep = document.getElementById('cep').value;
    aluno.endereco.logradouro = document.getElementById('logradouro').value;
    aluno.endereco.bairro = document.getElementById('bairro').value;
    aluno.endereco.cidade = document.getElementById('cidade').value;
    aluno.endereco.estado = document.getElementById('estado').value;

    const notasInputs = document.querySelectorAll('.nota-input');
    let somaNotas = 0;
    let notasValidas = true;

    aluno.materias.forEach((materia, index) => {
        const nota = parseFloat(notasInputs[index].value);
        if (isNaN(nota) || nota < 0 || nota > 10) {
            alert(`Nota inválida para ${materia.nome}. As notas devem ser entre 0 e 10.`);
            notasValidas = false;
        }
        materia.nota = nota;
        somaNotas += nota;
    });

    if (!notasValidas) return;

    if (!aluno.foto) {
        alert('Por favor, tire uma foto ou envie um arquivo de imagem.');
        return;
    }

    // 2. Calcular média
    const mediaFinal = somaNotas / aluno.materias.length;

    // 3. Salvar aluno no "banco de dados"
    dbAlunos.push(JSON.parse(JSON.stringify(aluno))); // Salva uma cópia
    console.log('Alunos cadastrados:', dbAlunos);

    // 4. Gerar e exibir o layout do boletim
    const boletimContainer = document.getElementById('boletim-container');
    boletimContainer.innerHTML = `
        <h2>Boletim Final</h2>
        <div class="boletim-header">
            <img src="${aluno.foto}" alt="Foto do Aluno" class="boletim-foto">
            <div>
                <p><strong>Nome:</strong> ${aluno.nome}</p>
                <p><strong>Email:</strong> ${aluno.email}</p>
                <p><strong>Endereço:</strong> ${aluno.endereco.logradouro}, ${aluno.endereco.bairro} - ${aluno.endereco.cidade}/${aluno.endereco.estado}</p>
            </div>
        </div>
        <h3>Notas</h3>
        <table>
            <thead>
                <tr><th>Matéria</th><th>Nota</th></tr>
            </thead>
            <tbody>
                ${aluno.materias.map(m => `<tr><td>${m.nome}</td><td>${m.nota.toFixed(1)}</td></tr>`).join('')}
            </tbody>
        </table>
        <p class="media-final"><strong>Média Final: ${mediaFinal.toFixed(2)}</strong></p>
    `;
    boletimContainer.classList.remove('hidden');
    document.getElementById('studentForm').classList.add('hidden');
}