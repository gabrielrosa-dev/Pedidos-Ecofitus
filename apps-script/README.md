# Publicação do serviço de pedidos

O GitHub Pages publica apenas a loja; ele não atualiza o Apps Script.
Após alterações no serviço ou nos módulos compartilhados:

1. Execute `node apps-script\build.js` para gerar `Catalog.gs` e `Campaigns.gs`.
2. No projeto do Apps Script, atualize juntos `Code.gs`, `Catalog.gs` e `Campaigns.gs` com os arquivos deste diretório.
3. Execute `checkSetup` para verificar a configuração e a compatibilidade dos módulos.
4. Em **Implantar > Gerenciar implantações**, edite a implantação do aplicativo da Web e publique uma nova versão, mantendo o acesso apropriado.
5. Confira se a URL `/exec` permanece igual à configurada em `public/config.js` e teste o envio com um pedido autorizado.

Atualizar apenas `Code.gs` pode causar o erro `core.setCampaigns is not a function` e impedir o salvamento. A observação opcional é incluída na mensagem e nos dados do histórico.

A exclusão de pedidos no painel requer uma nova implantação do serviço. Ela remove o pedido da aba `Pedidos` e dos totais do histórico, mas não cancela mensagens já enviadas pelo WhatsApp.
