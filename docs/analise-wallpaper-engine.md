# Wallpaper Engine visto por fora: o que vale trazer para o Mural

Análise de 22/12/2026. Nenhuma linha do Mural foi alterada.

| Ideia | Ganho esperado | Esforço | Risco | Veredito |
|---|---|---|---|---|
| Vigiar mais rápido enquanto dorme | Retorno de até 1 s cai para cerca de 0,25 s | Baixo (2 ou 3 linhas) | Baixo: um pouco mais de CPU dormindo | **Pegar** |
| Pausar por monitor, e não por "há tela cheia em algum lugar" | Relógio e folha do dia seguem certos com jogo no outro monitor | Baixo | Baixo | **Adaptar** |
| Dormir também com a tela apagada ou o monitor ausente | Até cerca de 390 MB de RAM nesses momentos | Médio | Médio: precisa acordar certo na volta | **Adaptar** |
| Reagir ao Explorer novo em vez de esperar 3 s fixos | Volta cerca de 1 a 2 s mais cedo, caso raro | Baixo | Médio: mexe no caminho de recuperação | **Adaptar**, depois das três acima |
| Fechar a página durante jogos ("Stop, free memory") | Cerca de 16 MB de RAM e 66 MB de VRAM além do que o sono já libera | Médio | Médio: perde o estado da tela e volta mais devagar | **Ignorar** |
| Morar dentro da área de trabalho, atrás dos ícones | Ícones visíveis sobre o quadro | Alto | Alto: perde clique, arraste e teclado naturais | **Ignorar** |
| Limite de FPS | Nenhum: o Mural não anima parado | Baixo | Baixo | **Ignorar** |
| Regras por aplicativo | Pequeno: a regra de cobertura já resolve | Médio | Baixo | **Ignorar** |

**Achado fora do código.** O Wallpaper Engine está desenhando uma página web no segundo monitor, *embaixo* do Mural, onde ninguém a vê. Ela ocupa 5 processos, 395 MB de RAM (165 MB exclusivos) e 57 MB de VRAM. Remover o papel de parede só desse monitor, no próprio Wallpaper Engine, economiza mais do que qualquer mudança desta lista.

Legenda: **[M]** medi neste PC. **[L]** li, com link ou arquivo. **[S]** suposição ou inferência.

---

## 1. Onde ele coloca a janela

- **[M]** No seu Windows (build 26300), as janelas dele são filhas de um `WorkerW`, que é filho do `Progman`:

```
Progman
├─ SHELLDLL_DefView            ícones, por cima
└─ WorkerW
   ├─ WPEDesktopDX11Window     monitor 1 (cena)
   └─ WPEDesktopCEFWindow      monitor 2 (página web)

Mural                          janela de topo, dona = Progman, logo acima dele
└─ WebView2
```

- **[L]** O Lively segue a mesma família de técnica: pede ao `Progman` que crie a camada de fundo e se encaixa abaixo dos ícones. Um comentário no código dele atribui à Microsoft a mudança de estrutura nas versões novas do Windows 11 ([WinDesktopCore.cs](https://github.com/rocksdanister/lively/blob/bbffe033a85e5b4b6f65e127bd01efef72ffa703/src/Lively/Lively/Core/WinDesktopCore.cs)).

| | Wallpaper Engine | Mural |
|---|---|---|
| Ícones da área de trabalho | Aparecem por cima | Ficam cobertos no monitor 2 |
| Clique e arraste | A camada de ícones recebe primeiro | Chegam direto à página |
| Teclado | Melhor esforço | Normal, com foco de verdade |
| Atualizações do Windows | Já quebraram essa camada | Depende só de o `Progman` existir |

- **[L]** Teclado: para página aberta por URL, o desenvolvedor manda criar um atalho que esconde os ícones. Outro desenvolvedor chama o recurso de melhor esforço, porque o Windows lida mal com teclas na área de trabalho ([fórum](https://steamcommunity.com/app/431960/discussions/2/3484123157240646909)).
- **[L]** O Lively lê mouse e teclado brutos e os repassa à página, só com a área de trabalho em foco. No trecho que li, clique esquerdo e movimento são repassados; o direito, não.
- **[L]** O Windows 11 24H2 saiu com um defeito que deixava o Wallpaper Engine invisível com os ícones desligados ([aviso fixado](https://steamcommunity.com/app/431960/discussions/2/4702412991285452819)).
- **[S]** Dentro do `WorkerW`, o Mural perderia edição de texto, seleção e arraste confiáveis. A posição atual é a certa para um quadro que se usa.

## 2. O que dispara pausa e parada, e em quanto tempo

**[L]** Suas regras atuais, lidas só dos campos de desempenho do `config.json`:

| Situação | Ação |
|---|---|
| Outro app em foco | Pausar |
| App maximizado | Pausar |
| App em tela cheia | Pausar todos os monitores |
| Tela apagada | Parar (libera memória) |
| Áudio em outro app, bateria | Continuar |

- **[L]** Pausar mantém tudo na memória. "Stop (free memory)" descarrega RAM e VRAM ([ajuda](https://help.wallpaperengine.io/en/performance/game.html), [desenvolvedor](https://steamcommunity.com/app/431960/discussions/1/3469487093580804315)).

| Tempo **[M]** | Resultado |
|---|---|
| Wallpaper Engine, comando parar: janela some | 90, 147 e 178 ms |
| Wallpaper Engine, comando parar: processos web encerram | 252, 326 e 340 ms |
| Wallpaper Engine, comando voltar: janela recriada | 351, 148 e 164 ms |
| Wallpaper Engine, comando voltar: 5 processos web de pé | 827, 618 e 628 ms |
| Mural: dormir depois de coberto | 20,8; 21,0 e 21,0 s (20 s são de propósito) |
| Mural: acordar, com o conteúdo na tela | 460, 989 e 973 ms |

- **[M]** No retorno do Mural, o conteúdo aparece 2 a 5 ms depois que o WebView fica visível. Quase todo o atraso é *perceber* que foi descoberto, não desenhar.
- **[S]** A causa é o `tVigia`, que confere uma vez por segundo. Fechar a janela de cima nem sempre gera um dos eventos que o Mural escuta (troca de foco, arrastar, minimizar). Isso explica 0,4 s em um caso e 1 s em outro.
- **[S]** Reação automática do Wallpaper Engine à tela cheia: até cerca de 1 s. Em duas aberturas houve uma rajada de CPU entre 0,4 e 1,1 s e depois silêncio. O retorno automático **não foi medido** com segurança (ver Limites).
- **[L]** O Lively usa um timer de 500 ms, com nota de que 250 ms responde mais rápido ([SettingsModel.cs](https://github.com/rocksdanister/lively/blob/bbffe033a85e5b4b6f65e127bd01efef72ffa703/src/Lively/Lively.Models/SettingsModel.cs)).

## 3. CPU, GPU, RAM e VRAM

**[M]** Soma de todos os processos de cada programa, em janelas de 9 a 48 s. CPU em % de um núcleo. "RAM" é o conjunto de trabalho somado, que conta memória compartilhada mais de uma vez; "exclusiva" não conta.

| Estado | CPU | GPU | RAM | Exclusiva | VRAM |
|---|---|---|---|---|---|
| **Wallpaper Engine** visível (20 FPS) | 1,3 a 3,6% | 2,5% | 513 a 532 MB | 251 a 268 MB | 153 MB |
| Pausado | 0,9 a 1,2% | 0% | 529 a 531 MB | 265 a 268 MB | 153 MB |
| Parado | 0% | 0% | 30 MB | 6 MB | 0 MB |
| **Mural** visível | 0 a 0,9% | 0 a 0,03% | 472 a 480 MB | 139 a 145 MB | 66 a 116 MB |
| Visível, tela cheia no outro monitor | 0% | 0% | 478 MB | 143 MB | 68 MB |
| Dormindo, 18 s depois | 0% | 0% | 468 MB | 134 MB | 66 MB |
| **Dormindo, 41 s depois** | 0,1% | 0% | **86 MB** | **21 MB** | 66 MB |

- O Wallpaper Engine desenha uma cena e uma página; o Mural, só uma página. A tabela compara o seu uso real, não os motores em igualdade.
- Os 436 MB que você anotou parecem ser do começo do sono. Entre 18 e 41 s depois, a RAM cai sozinha para 86 MB, dos quais 70 são do próprio `Mural.exe`.
- **[L]** Isso combina com a documentação: suspender põe a meta de memória do WebView2 em "baixa", e retomar a devolve ao normal ([Microsoft](https://learn.microsoft.com/en-us/microsoft-edge/webview2/reference/win32/icorewebview2_19)).

## 4. Taxas diferentes e limite de FPS

- **[M]** Seus monitores estão em 144 e 60 Hz. Com limite de 20 no Wallpaper Engine, contei 80 mudanças de imagem em 4 s no monitor de 144 Hz: exatamente 20 por segundo.
- **[L]** O desenvolvedor descreve a opção como um simples limite de FPS ([fórum](https://steamcommunity.com/app/431960/discussions/2/3271313489436770519)). O valor é único na sua configuração, não por monitor.
- **[L]** Em página web o limite não é imposto: o autor precisa ler o valor e aplicá-lo ([documentação](https://docs.wallpaperengine.io/en/web/performance/fps.html)).
- **[L]** Para taxas muito diferentes, a ajuda recomenda Windows atualizado, taxas múltiplas entre si (120 e 60, por exemplo) e pausar em todos os monitores ao jogar ([ajuda](https://help.wallpaperengine.io/en/performance/refresh.html)).
- **Para o Mural:** nada a trazer. Ele só redesenha quando algo muda, e com tela cheia no principal medi 0% de GPU. **[S]** Por isso é improvável que atrapalhe o monitor de 144 Hz.

## 5. Explorer, monitor desligado e suspensão

Nada aqui foi provocado de propósito: você preferiu não reiniciar o Explorer, e não desliguei monitor nem suspendi o PC.

| Evento | Wallpaper Engine | Mural (lido em `Mural.cs`) |
|---|---|---|
| Explorer reinicia | **[L]** Sem documentação oficial encontrada. Um usuário relatou que reiniciar o Explorer com ele aberto não resolveu a área de trabalho travada ([fórum](https://steamcommunity.com/app/431960/discussions/1/598523295548051720)) | **[L]** A janela morre com o `Progman`; o programa abre uma cópia, que espera 3 s. **[S]** Volta em cerca de 3,6 a 4 s |
| Monitor some | **[L]** Tem opção de como identificar o monitor; há relatos de papéis de parede perdidos ([fórum](https://steamcommunity.com/app/431960/discussions/1/510701184375383552)) | **[L]** Esconde a janela e a reposiciona 1,2 s após a volta, **mas não suspende a página** |
| Tela apagada | **[L]** Para e libera memória, conforme sua regra | **[L]** Não percebe, a menos que o Windows bloqueie |
| Volta da suspensão | **[L]** Opção "Safe start after hibernation", que reinicia o programa ao desbloquear ([fórum](https://steamcommunity.com/app/431960/discussions/2/3038228636860758349)) | **[L]** Reposiciona e atualiza a agenda |
| Placa de vídeo reinicia | **[L]** O `log.txt` registra "device lost" e a recuperação: em geral 0 a 4 s, com casos de 8 e 31 s | **[L]** Recarrega se a página cair; reabre se o motor cair |

- **[L]** O Lively escuta o aviso `TaskbarCreated`, confere se o processo do Explorer mudou mesmo e só então refaz a camada. Se cair de novo em 30 s, avisa o usuário.
- O Mural já escuta esse aviso. Falta trocar a espera fixa de 3 s por "esperar até o `Progman` existir".

## 6. Vale fechar a página durante os jogos?

**Não.** O sono já entrega quase todo o ganho.

| | Dormindo há 41 s **[M]** | Página fechada **[S]** | Diferença |
|---|---|---|---|
| RAM em uso | 86 MB | cerca de 70 MB | **16 MB** |
| Memória reservada (commit) | 245 MB | cerca de 40 MB | 205 MB |
| VRAM | 66 MB | cerca de 0 MB | 66 MB |
| Retorno | 0,46 a 0,99 s | até cerca de 1,6 s | pior |

- **[M]** Abrir o Mural do zero, com pasta de teste vazia, levou 634, 643 e 566 ms até a página responder (846 ms na primeira vez, com perfil novo). Some a isso o tempo de perceber a saída do jogo. Com seus papéis e fotos, deve demorar mais.
- **[S]** Seu PC tem 31 GB de RAM, e a RX 7600 costuma ter 8 GB de VRAM: 66 MB são menos de 1% dela.
- Com o jogo no monitor principal, o Mural continua **visível** no segundo. Fechar a página deixaria a parede vazia justamente quando você pode olhar para ela.
- **[L]** O próprio desenvolvedor diz que parar por completo normalmente não é necessário, salvo com falta grave de memória de vídeo ([fórum](https://steamcommunity.com/app/431960/discussions/2/3484123157249984475)).

---

## Limites desta análise

- O `wallpaper32` não estava aberto quando comecei. Com sua permissão, abri com o mesmo comando do início automático (`-silent`) e deixei aberto.
- O PC estava em uso durante os testes. Outros programas tomaram o foco e acionaram a regra "outro app em foco: pausar". Descartei as medidas de retorno automático do Wallpaper Engine por isso.
- Parar e voltar foram medidos pelos [comandos oficiais](https://help.wallpaperengine.io/en/functionality/cli.html) (`-control stop` e `play`). O tempo é até os processos existirem, não até o primeiro quadro.
- São 3 repetições por tempo: bom para ordem de grandeza, pouco para estatística fina.
- Parte das páginas do fórum foi lida por trechos da busca, não por inteiro.
- O plugin REA não foi usado: ele serve para engenharia reversa, e as medições saíram com contadores do Windows. Nada foi descompilado, depurado ou injetado.
- Nenhum arquivo de `%LOCALAPPDATA%\Mural` foi lido. O hash do `config.json` do Wallpaper Engine é igual antes e depois.

## As 3 mudanças que valem mais a pena

1. **Acordar mais rápido.** Enquanto o Mural dorme, conferir a cobertura a cada 250 ms em vez de 1 s, e voltar a 1 s ao acordar. O retorno deve cair de 0,46 a 0,99 s para cerca de 0,25 s no pior caso. *Conferir depois:* CPU dormindo abaixo de 0,5%.
2. **Descansar só quando estiver coberto.** Hoje, tela cheia em *qualquer* monitor desliga o relógio da página e a busca da agenda, mesmo com o Mural à vista. Pelo código, numa partida longa os eventos passados não são riscados e o dia não vira à meia-noite. Manter o relógio ligado quase não custa: visível, o Mural usou de 0 a 0,9% de um núcleo. *Conferir depois:* tela cheia no principal e virada do dia no segundo.
3. **Dormir com a tela apagada ou o monitor ausente.** Hoje a janela se esconde, mas a página não é suspensa. Usar o mesmo sono que já existe levaria a RAM de cerca de 478 para 86 MB nesses momentos. *Conferir depois:* desligar e religar o segundo monitor, e deixar a tela apagar sozinha.
