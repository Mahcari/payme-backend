const assert = require('node:assert/strict');
const test = require('node:test');
const { IndexerService } = require('../dist/indexer/indexer.service');

test('indexes distinct events from one transaction and ignores replayed event IDs', async () => {
  const dao = { id: 'dao-1', contractId: 'contract-1' };
  const storedEvents = new Map();
  const eventRepo = {
    createQueryBuilder() {
      let values;
      let ignoreConflicts = false;
      return {
        insert() {
          return this;
        },
        into() {
          return this;
        },
        values(insertValues) {
          values = insertValues;
          return this;
        },
        orIgnore() {
          ignoreConflicts = true;
          return this;
        },
        async execute() {
          if (storedEvents.has(values.eventId)) {
            if (!ignoreConflicts) {
              throw new Error('Duplicate event identity');
            }
            return {};
          }
          storedEvents.set(values.eventId, values);
          return {};
        },
      };
    },
  };
  const daoRepo = { findOneBy: async () => dao };
  const configService = {
    get(key) {
      return key === 'ESCROW_CONTRACT_ID' ? dao.contractId : 'https://rpc.example';
    },
  };
  const service = new IndexerService(configService, eventRepo, daoRepo);
  const events = [
    { id: 'event-1', txHash: 'tx-1', ledger: 10, type: 'contract' },
    { id: 'event-2', txHash: 'tx-1', ledger: 10, type: 'contract' },
  ];
  service.server.getEvents = async () => ({ events: [...events, events[0]] });

  await service.handleIndexing();

  assert.equal(storedEvents.size, 2);
  assert.deepEqual([...storedEvents.keys()], ['event-1', 'event-2']);
  assert.equal(
    new Set([...storedEvents.values()].map((event) => event.txHash)).size,
    1,
  );

  await service.handleIndexing();

  assert.equal(storedEvents.size, 2);
});
