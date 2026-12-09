import { Column, Entity, Index, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { Dao } from './dao.entity';

@Entity({ name: 'payroll_events' })
export class PayrollEvent {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Index({ unique: true })
  @Column({ name: 'event_id', type: 'varchar', length: 128 })
  eventId!: string;

  @Column({ type: 'varchar', length: 128 })
  txHash!: string;

  @Column({ type: 'bigint' })
  ledger!: number;

  @Column({ type: 'varchar', length: 32 })
  eventType!: string;

  @Column({ type: 'jsonb', nullable: true })
  data!: unknown | null;

  @ManyToOne(() => Dao, (dao) => dao.payrollEvents, { onDelete: 'CASCADE', eager: true })
  @JoinColumn({ name: 'dao_id' })
  dao!: Dao;
}