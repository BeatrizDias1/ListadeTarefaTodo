import { useState, useEffect } from 'react';

// As chaves vêm do arquivo .env (na Vercel, do painel)
const HEADERS = {
  'X-Parse-Application-Id': import.meta.env.VITE_APP_ID,
  'X-Parse-REST-API-Key': import.meta.env.VITE_REST_KEY,
  'Content-Type': 'application/json'
};
const URL = 'https://parseapi.back4app.com/parse/classes/Tarefa';

// fetch não dá erro sozinho quando o servidor recusa o pedido
async function lerResposta(resposta) {
  const dados = await resposta.json();
  if (!resposta.ok) {
    throw new Error('Erro ' + resposta.status + ': ' + dados.error);
  }
  return dados;
}

// um componente pequeno
function Tarefa({ titulo, onExcluir }) {
  return (
    <li>
      {titulo} <button onClick={onExcluir}>Excluir</button>
    </li>
  );
}

// usado dentro de outro
function App() {
  const [tarefas, setTarefas] = useState([]);
  const [input, setInput] = useState('');
  const [erro, setErro] = useState('');

  // GET: roda quando a página abre
  useEffect(() => {
    fetch(URL + '?order=createdAt', { headers: HEADERS })
      .then(lerResposta)
      .then(dados => setTarefas(dados.results))
      .catch(e => setErro('Não foi possível carregar as tarefas. ' + e.message));
  }, []);

  // POST: salva no Back4App e depois mostra na lista
  function adicionarTarefa() {
    const titulo = input.trim();
    if (!titulo) return;

    fetch(URL, {
      method: 'POST',
      headers: HEADERS,
      body: JSON.stringify({ titulo })
    })
      .then(lerResposta)
      .then(criada => {
        // o Back4App devolve o objectId da tarefa criada
        setTarefas(atuais => [...atuais, { objectId: criada.objectId, titulo }]);
        setInput('');
        setErro('');
      })
      .catch(e => setErro('Não foi possível salvar a tarefa. ' + e.message));
  }

  // DELETE: apaga no Back4App e depois tira da lista
  function excluirTarefa(objectId) {
    fetch(URL + '/' + objectId, { method: 'DELETE', headers: HEADERS })
      .then(lerResposta)
      .then(() => {
        setTarefas(atuais => atuais.filter(t => t.objectId !== objectId));
        setErro('');
      })
      .catch(e => setErro('Não foi possível excluir a tarefa. ' + e.message));
  }

  return (
    <div>
      <h1>Minha Lista de Tarefas</h1>
      <input
        value={input}
        onChange={e => setInput(e.target.value)}
        placeholder="Nova tarefa"
      />
      <button onClick={adicionarTarefa}>Adicionar</button>
      {erro && <p>{erro}</p>}
      <ul>
        {tarefas.map(tarefa => (
          <Tarefa
            key={tarefa.objectId}
            titulo={tarefa.titulo}
            onExcluir={() => excluirTarefa(tarefa.objectId)}
          />
        ))}
      </ul>
    </div>
  );
}

export default App;
