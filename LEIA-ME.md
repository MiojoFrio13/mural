# Mural

Quadro de avisos que mora no lugar do papel de parede do segundo monitor: calendário com Google Agenda, folha do dia, recados, listas e fotos.

Abrir: tecla Windows, digite Mural. Isso abre o mural (se estiver fechado) e o painel. Ele também abre com o Windows, só no fundo (`Mural.exe --silencioso`).

O painel liga e desliga o mural, mostra como ele está, troca de monitor, cuida da agenda e fecha tudo. Fechar o painel não fecha o mural. Ele também abre pelo ícone amarelo perto do relógio.

| Ação | Como |
|---|---|
| Trazer para a frente ou mandar para o fundo | Ctrl+Alt+M, ou pelo painel. Na frente, a barra de tarefas continua à vista |
| Recado rápido, de qualquer lugar | Ctrl+Alt+N |
| Escrever | dois cliques no papel |
| Escolher o modelo do recado | Novo recado, na barra: 9 modelos e 8 cores. Prazo conta os dias até a data, Hábito marca os dias da semana e zera na segunda. O Ctrl+Alt+N usa o último escolhido |
| Lista na horizontal | botão direito na lista, ou esticar pela lateral: os itens viram colunas |
| Trocar a cor ou o modelo | botão direito no papel |
| Mudar o tamanho | puxar o canto do papel; em recados, listas, no calendário e na folha do dia, a lateral muda só a largura. Também: botão direito, ou + e - com o papel selecionado |
| Jogar fora | arrastar para o cesto ou para fora da parede; Ctrl+Z desfaz |
| Dorme sozinho | 20 s depois de ficar todo coberto, sem o monitor dele ou com a tela apagada; na hora, se o Windows bloquear |
| Mudar de mês | setas, roda do mouse no calendário ou clique no nome do mês |

## Onde fica cada coisa
- Papéis e fotos: `%LOCALAPPDATA%\Mural`
- Cópia diária (últimos 30 dias): `Documentos\Backup do Mural`
- Endereço secreto da agenda: `%LOCALAPPDATA%\Mural\agendas.dat`, criptografado para o seu usuário do Windows

## Receber recados de outros programas
Cada `.txt` (UTF-8, até 600 letras) que aparecer em `%LOCALAPPDATA%\Mural\entrada` vira um recado e sai da pasta. É assim que a Tecla Mágica cola na parede.

## Como o sono funciona
- Dormindo, a página é suspensa e a RAM cai de cerca de 400 para perto de 80 MB em uns 40 s. Com o painel aberto, cai bem menos.
- Ele confere a cada 250 ms se já pode acordar (acordado, a cada 1 s) e volta em até cerca de 0,25 s.
- Tela cheia em outro monitor não faz o mural dormir: o relógio e a agenda seguem.
- Mensagens para a página esperam ela acordar. Só um recado novo acorda na hora, para ser salvo.

## Mexer no código
- `web/`: a tela do mural e o painel (`painel.html`) (HTML, CSS, JS puro). Reabra o Mural para ver a mudança.
- `src/Mural.cs`: a parte do Windows. Feche o Mural e rode `compilar.cmd`; usa o compilador que já vem no Windows.
- Teste sem tocar nos dados reais: defina `MURAL_DADOS` com outra pasta antes de abrir.

Bibliotecas: WebView2 (Microsoft), ical.js (MPL-2.0). Fontes do Google Fonts (OFL).
