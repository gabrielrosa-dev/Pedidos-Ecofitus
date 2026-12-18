'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

function admin() {
  class Element {
    constructor() { this.children = []; this.listeners = {}; this.value = ''; }
    append(...children) { this.children.push(...children); }
    replaceChildren(...children) { this.children = children; }
    addEventListener(type, handler) { this.listeners[type] = handler; }
    remove() { this.removed = true; }
  }
  const elements = new Map();
  const get = (id) => {
    if (!elements.has(id)) elements.set(id, new Element());
    return elements.get(id);
  };
  const requests = [];
  let confirmed = false;
  let fail = false;
  const window = {
    confirm: () => confirmed,
    EcofitusTerms: { terms: [] },
    EcofitusRepresentatives: { getRepresentative: () => ({ whatsapp: '5511999999999' }) },
    ecofitusRequest: async (url, body) => {
      requests.push({ url, body });
      if (fail) throw new Error('Falha ao excluir.');
      if (url.endsWith('/delete')) return { deleted: true };
      return { representative: { name: 'Representante' }, orders: [], totalCents: 0, commissionCents: 0 };
    },
  };
  const context = vm.createContext({ window, document: { getElementById: get, createElement: () => new Element() }, console });
  vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'public', 'admin', 'admin.js'), 'utf8'), context);
  const order = {
    id: '68b36a0a-27a7-4eaf-870b-231e6cfef229', companyName: 'Empresa', createdAt: '2026-01-01',
    representativeId: 'gabriel', totalCents: 5000, message: 'Pedido',
  };
  const card = context.orderCard(order);
  return {
    get, card, requests, remove: card.children[2].children[2],
    confirm: () => { confirmed = true; },
    fail: () => { fail = true; },
  };
}

test('exclusão no painel pede confirmação e atualiza o histórico', async () => {
  const app = admin();
  await app.remove.listeners.click();
  assert.equal(app.requests.length, 0);
  app.confirm();
  await app.remove.listeners.click();
  assert.equal(app.requests[0].url, '/api/admin/orders/delete');
  assert.equal(app.requests[0].body.orderId, '68b36a0a-27a7-4eaf-870b-231e6cfef229');
  assert.equal(app.card.removed, true);
  assert.equal(app.requests[1].url, '/api/admin/orders');
  assert.match(app.get('status').textContent, /Nenhum pedido/);
});

test('exclusão malsucedida mantém o pedido e apresenta o erro', async () => {
  const app = admin();
  app.confirm();
  app.fail();
  await app.remove.listeners.click();
  assert.equal(app.card.removed, undefined);
  assert.equal(app.remove.disabled, false);
  assert.match(app.get('status').textContent, /Falha ao excluir/);
});
