# Camila Nail Studio — Agenda Digital

Sistema web de **agenda digital e gestão de atendimentos para nail designer**, permitindo que clientes escolham serviços, datas e horários disponíveis em sequência contínua e que a profissional gerencie serviços, grade de horários, agendamentos e caixa pelo painel administrativo.

🔗 **Demo online:** [https://rogerinhoam.github.io/agenda-nail-designer/](https://rogerinhoam.github.io/agenda-nail-designer/)

---

## ✨ Funcionalidades

### Área do Cliente
- **Agendamento em 2 etapas** com validação de duração:
  1. Seleção do serviço, data e horário disponível (verifica automaticamente blocos consecutivos de horários para serviços com duração superior a 60 minutos).
  2. Confirmação com nome e telefone, registro automático e atalho para envio da mensagem de confirmação via WhatsApp.
- **Feedback visual imediato** com resumo do horário reservado após a conclusão.

### Painel Administrativo
- **Alerta de Próximos Clientes do Dia:** exibe automaticamente os atendimentos agendados para a data atual ao acessar o painel.
- **Serviços (CRUD completo):** cadastro, edição e exclusão de serviços com duração e valor.
- **Agenda e Disponibilidade:** geração rápida de grade padrão (`09h–18h`), adição de horários avulsos, encerramento do dia inteiro, conclusão e cancelamento de agendamentos (com liberação automática dos slots ocupados).
- **Fluxo de Caixa:** totalizadores do dia, da semana e do mês para atendimentos concluídos, com modal de detalhamento por período.
- **Modo Demonstração interativo:** botão no cabeçalho para restaurar os dados fictícios iniciais quando desejar.

---

## 🛠️ Stack Tecnológica

- **HTML5 & CSS3**
- **Tailwind CSS** (via CDN)
- **JavaScript (ES6+ / Modules)**
- **LocalStorage & SessionStorage** para persistência no Modo Demonstração
- **Supabase (`@supabase/supabase-js`)** *(opcional, carregado dinamicamente apenas quando configurado)*

---

## 🚀 Modo Demonstração e Configuração Opcional

### Modo Demonstração (padrão)
Por padrão, `config.example.js` mantém `SUPABASE_URL` e `SUPABASE_ANON_KEY` vazios (`''`). Assim, o sistema ativa automaticamente o **Modo Demonstração**:
- Serviços, grade de horários (hoje + próximos 7 dias) e agendamentos de exemplo são carregados e persistidos no `localStorage`.
- **Acesso ao Painel Administrativo (demo):**
  - Clique em **Área Administrativa** no canto inferior direito.
  - Utilize `admin` / `demo1234` (ou clique em **"Preencher credenciais de demonstração"**).

### Conectando a um projeto Supabase real (opcional)
1. Configure as tabelas `services`, `slots` e `appointments` e habilite o usuário administrador no Supabase Auth.
2. Edite `config.example.js` informando as credenciais públicas e dados do estúdio:
   ```js
   window.APP_CONFIG = {
       STUDIO_NAME: 'Nome do Seu Studio',
       STUDIO_TAGLINE: 'Seu momento de beleza e cuidado começa aqui.',
       SUPABASE_URL: 'https://seu-projeto.supabase.co',
       SUPABASE_ANON_KEY: 'sua-chave-publica-anon',
       ADMIN_USERNAME: 'admin',
       ADMIN_EMAIL: 'admin@seudominio.com',
       WHATSAPP_NUMBER: '5511999990000'
   };
   ```
3. Ao abrir a aplicação, o módulo do Supabase será carregado dinamicamente para operar com o backend real.

---

## 🧠 Aprendizados / Decisões técnicas

- **Remoção segura de credenciais hardcoded e carregamento condicional:** em aplicações estáticas hospedadas no GitHub Pages, o carregamento do SDK do Supabase passou a ser condicional (`import()` dinâmico) a partir de `config.example.js`, evitando erros de inicialização e protegendo ambientes sem backend configurado.
- **Alocação de blocos horários consecutivos:** serviços com duração de 120 minutos consomem múltiplos slots sequenciais de 60 minutos e são liberados atomicamente caso o agendamento seja cancelado no painel administrativo.
- **Adapter compatível no `demo-client.js`:** encapsula a persistência em `localStorage` mantendo os mesmos contratos de consulta (`select`, `insert`, `update`, `upsert`, `delete`, `match`, `in`) do cliente Supabase.
- **Normalização de fuso horário local e formato de hora:** cálculos de data diária e inserção manual via `<input type="time">` (`HH:MM` -> `HH:MM:00`) foram padronizados para evitar falhas de comparação de strings.

---

## 📄 Licença

Este projeto está sob a licença **MIT**. Consulte o arquivo [LICENSE](LICENSE) para mais detalhes.

© 2026 Rogério Mendonça.
