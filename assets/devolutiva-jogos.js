(function () {
  'use strict';

  window.criarDevolutivaDoJogo = function ({ titulo, arquivo, orientacao }) {
    const anotacoes = document.getElementById('anotacoes-do-jogo');
    const painel = document.getElementById('devolutiva-do-jogo');

    anotacoes.innerHTML = `
      <details class="devolutiva-anotacoes">
        <summary>Anotar raciocínio (opcional)</summary>
        <label for="raciocinio-do-desafio">Como você resolveu este desafio?</label>
        <p id="orientacao-do-desafio"></p>
        <textarea id="raciocinio-do-desafio" rows="3" aria-describedby="orientacao-do-desafio"></textarea>
      </details>`;
    anotacoes.querySelector('#orientacao-do-desafio').textContent = orientacao;

    painel.innerHTML = `
      <h3>Devolutiva ao professor</h3>
      <p>Reúna suas anotações e os resultados da partida em um arquivo de texto.</p>
      <label for="identificacao-da-devolutiva">Identificação para o professor (opcional)</label>
      <input id="identificacao-da-devolutiva" type="text" maxlength="120"
        placeholder="Use a identificação combinada em aula">
      <label for="reflexao-da-partida">Reflexão final (opcional)</label>
      <p id="orientacao-da-reflexao">Que estratégia funcionou? O que você mudou ou ainda quer entender?</p>
      <textarea id="reflexao-da-partida" rows="4" aria-describedby="orientacao-da-reflexao"></textarea>
      <p>Salve a devolutiva antes de sair ou começar outra partida. As anotações ficam nesta página até lá.</p>
      <div class="devolutiva-acoes">
        <button type="button" data-baixar>Baixar devolutiva (.txt)</button>
        <button type="button" data-enviar aria-controls="opcoes-de-envio" aria-expanded="false">Enviar ao professor</button>
      </div>
      <div id="opcoes-de-envio" hidden>
        <p>Baixe o arquivo e anexe ao e-mail ou entregue pela plataforma indicada pelo professor.</p>
        <a data-email>Abrir e-mail</a>
      </div>
      <p class="devolutiva-status" role="status"></p>`;

    const detalhes = anotacoes.querySelector('details');
    const nota = anotacoes.querySelector('textarea');
    const identificacao = painel.querySelector('input');
    const reflexao = painel.querySelector('textarea');
    const baixar = painel.querySelector('[data-baixar]');
    const enviar = painel.querySelector('[data-enviar]');
    const opcoes = painel.querySelector('#opcoes-de-envio');
    const status = painel.querySelector('[role="status"]');
    const assunto = 'Devolutiva de trigonometria – ' + titulo;
    const mensagem = 'Olá! Segue em anexo a minha devolutiva sobre o jogo ' + titulo + '.';
    painel.querySelector('[data-email]').href =
      'mailto:?subject=' + encodeURIComponent(assunto) + '&body=' + encodeURIComponent(mensagem);

    let nivel;
    let desafios;
    let atual;
    let resultado;

    nota.addEventListener('input', () => { atual.anotacao = nota.value; });

    function textoDaDevolutiva() {
      const linhas = [
        'Devolutiva de trigonometria | TrigPure Interative',
        titulo,
        identificacao.value.trim() && 'Identificação: ' + identificacao.value.trim(),
        nivel && 'Dificuldade: ' + nivel,
        resultado.acertos + ' de ' + desafios.length + ' acertos | ' + resultado.pontos + ' pontos'
      ].filter(Boolean);

      for (const [indice, desafio] of desafios.entries()) {
        const { tema, enunciado, anotacao, resposta } = desafio;
        linhas.push(
          '', 'Desafio ' + (indice + 1) + (tema ? ' – ' + tema : ''),
          enunciado,
          'Resposta marcada: ' + resposta.escolhida + (resposta.acertou ? ' (correta)' : ' (incorreta)'),
          'Resposta esperada: ' + resposta.esperada,
          'Usou dica: ' + (resposta.dica ? 'sim' : 'não'),
          'Explicação do jogo: ' + resposta.explicacao,
          'Meu raciocínio:', anotacao.trim() || 'Sem registro.'
        );
      }

      linhas.push('', 'Minha reflexão final:', reflexao.value.trim() || 'Sem registro.', '');
      return linhas.join('\n');
    }

    baixar.addEventListener('click', () => {
      const dados = new Blob([textoDaDevolutiva()], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(dados);
      const link = document.createElement('a');
      link.href = url;
      link.download = arquivo;
      document.body.append(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      status.textContent = 'Download solicitado. Confira a pasta de downloads do navegador.';
    });

    enviar.addEventListener('click', async () => {
      status.textContent = '';
      enviar.disabled = true;
      try {
        const arquivoDaPartida = new File([textoDaDevolutiva()], arquivo, { type: 'text/plain' });
        const dados = { files: [arquivoDaPartida], title: assunto };
        if (navigator.share && navigator.canShare?.(dados)) {
          await navigator.share(dados);
          status.textContent = 'Conclua o envio ao professor no aplicativo escolhido.';
          return;
        }
      } catch (erro) {
        if (erro.name === 'AbortError') {
          status.textContent = 'Compartilhamento cancelado.';
          return;
        }
      } finally {
        enviar.disabled = false;
      }
      opcoes.hidden = false;
      enviar.setAttribute('aria-expanded', 'true');
      status.textContent = 'Opções de envio por e-mail ou plataforma disponíveis.';
    });

    return {
      iniciar(dificuldade = '') {
        nivel = dificuldade;
        desafios = [];
        atual = null;
        resultado = null;
        identificacao.value = '';
        reflexao.value = '';
        status.textContent = '';
        opcoes.hidden = true;
        enviar.setAttribute('aria-expanded', 'false');
        painel.hidden = true;
        detalhes.open = false;
      },
      desafio(enunciado, tema = '') {
        atual = { enunciado, tema, anotacao: '' };
        desafios.push(atual);
        nota.value = '';
      },
      resposta(dados) {
        atual.resposta = dados;
      },
      concluir(dados) {
        resultado = dados;
        painel.hidden = false;
      }
    };
  };
})();
