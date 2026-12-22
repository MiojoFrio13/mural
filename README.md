# Mural

Um quadro de avisos que mora no lugar do papel de parede do segundo monitor do Windows. Fica atrás das janelas, sem aparecer na barra de tarefas, e mostra o que importa no dia: calendário com o Google Agenda, folha de hoje, recados, listas e fotos.

![O Mural com eventos e recados de exemplo](docs/mural.jpg)

## O que ele faz
- **Calendário** com os eventos do Google Agenda (só leitura), próximos compromissos e troca de mês. Estica na horizontal.
- **Folha do dia**, que risca o que já passou e vira sozinha à meia-noite.
- **Recados** em 9 modelos e 8 cores, incluindo Prazo (conta os dias), Hábito (marca a semana) e Não esquecer.
- **Listas** na vertical ou em colunas, e **fotos** coladas com fita.
- **Painel** para ligar e desligar, trocar de monitor e cuidar da agenda.
- **Sono automático**: coberto por outra janela, ele suspende e libera memória.
- Lixeira de 7 dias e cópia de segurança diária.

## Como usar
1. Rode `compilar.cmd`. Ele usa o compilador que já vem no Windows e gera o `Mural.exe`.
2. Abra o `Mural.exe`. O painel aparece, e o mural vai para o segundo monitor.
3. Na folha "hoje", clique em **conectar Google Agenda** e siga os passos.

A [Tecla Mágica](https://github.com/MiojoFrio13/tecla-magica) também cola recados aqui, pela pasta `%LOCALAPPDATA%\Mural\entrada`.

Atalhos: **Ctrl+Alt+N** cria um recado de qualquer lugar; **Ctrl+Alt+M** traz o mural para a frente. O manual completo está no [LEIA-ME.md](LEIA-ME.md).

## Requisitos
Windows 11 com o WebView2 e o .NET Framework 4.8, que já costumam vir instalados. Não precisa de Node nem de Visual Studio.

## Estrutura
| Pasta | O que tem |
|---|---|
| `src/` | Programa em C# (janela, agenda, sono, painel, backup) |
| `web/` | Tela do mural e do painel, em HTML, CSS e JavaScript puro |
| `lib/` | WebView2, da Microsoft |
| `docs/` | Imagem do projeto e análise do Wallpaper Engine |

Papéis, fotos e o endereço da agenda ficam só no computador, em `%LOCALAPPDATA%\Mural`, fora deste repositório.

## Licença
Projeto pessoal, sem licença de uso definida. Inclui WebView2 (Microsoft), ical.js (MPL-2.0) e fontes do Google Fonts (OFL). A logo do Etapa pertence ao Etapa.
