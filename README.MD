# Extensão Chrome – Limite de Tempo

Extensão para o navegador Chrome (Manifest V3) que permite limitar o tempo de uso de sites específicos.   

---

## Funcionalidades

- **Tempo limite de uso (minutos):** define quanto tempo a aba pode ficar aberta antes do redirecionamento.  
- **URL de redirecionamento:** para onde o usuário será enviado após o tempo limite ou inatividade.  
- **Domínios de aplicação:** restringe em quais sites/domínios a extensão atua (aceita substring ou `*` como wildcard).  
- **Cor de fundo:** aplica cor de fundo na aba para indicar que o controle de tempo está ativo.  
- **Botão "Parar":** desativa os timers e remove a aplicação em tempo real.  

---

## Instalação (modo desenvolvedor)

1. Baixe/clonar os arquivos do projeto.  
2. Acesse `chrome://extensions/` no navegador.  
3. Ative o **Modo do desenvolvedor** (canto superior direito).  
4. Clique em **Carregar sem compactação (Load unpacked)**.  
5. Selecione a pasta onde estão os arquivos (`manifest.json`, `background.js`, `popup.html`, `popup.js`, `content.js`).  

---

## Uso

1. Clique no ícone da extensão para abrir o popup.  
2. Configure:
   - Tempo limite de uso (em minutos)  
   - Tempo de inatividade (em minutos)  
   - URL de redirecionamento  
   - Domínios onde aplicar  
   - Cor de fundo  
3. Clique em **Salvar e Aplicar**.  
4. Ao acessar os sites configurados:
   - A aba ficará com a cor de fundo definida.  
   - Após o tempo de uso ou de inatividade, a aba será automaticamente redirecionada.  

---

## Tecnologias

- **Manifest V3**  
- **JavaScript ES6+**  
- **Chrome Extensions API** (`tabs`, `alarms`, `storage`, `scripting`)  

---

## Desenvolvedor

**Carlos Eduardo Barbosa Pereira**  

---
