import {
  MigrationInterface,
  QueryRunner,
  TableColumn,
  TableIndex,
} from 'typeorm';

export class PayrollEventIdentity1796818800000 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    const table = await queryRunner.getTable('payroll_events');
    if (!table) {
      throw new Error('payroll_events table does not exist');
    }

    for (const index of table.indices) {
      if (
        index.isUnique &&
        index.columnNames.length === 1 &&
        index.columnNames[0] === 'tx_hash'
      ) {
        await queryRunner.dropIndex(table, index);
      }
    }

    await queryRunner.addColumn(
      table,
      new TableColumn({
        name: 'event_id',
        type: 'varchar',
        length: '128',
        isNullable: true,
      }),
    );
    await queryRunner.query(
      `UPDATE "payroll_events" SET "event_id" = 'legacy:' || "id"::text WHERE "event_id" IS NULL`,
    );
    await queryRunner.changeColumn(
      'payroll_events',
      'event_id',
      new TableColumn({
        name: 'event_id',
        type: 'varchar',
        length: '128',
        isNullable: false,
      }),
    );
    await queryRunner.createIndex(
      'payroll_events',
      new TableIndex({
        name: 'IDX_payroll_events_event_id_unique',
        columnNames: ['event_id'],
        isUnique: true,
      }),
    );
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    const table = await queryRunner.getTable('payroll_events');
    if (!table) {
      throw new Error('payroll_events table does not exist');
    }

    const eventIdIndex = table.indices.find(
      (index) =>
        index.isUnique &&
        index.columnNames.length === 1 &&
        index.columnNames[0] === 'event_id',
    );
    if (eventIdIndex) {
      await queryRunner.dropIndex(table, eventIdIndex);
    }

    await queryRunner.dropColumn('payroll_events', 'event_id');
    await queryRunner.createIndex(
      'payroll_events',
      new TableIndex({
        name: 'IDX_payroll_events_tx_hash_unique',
        columnNames: ['tx_hash'],
        isUnique: true,
      }),
    );
  }
}
