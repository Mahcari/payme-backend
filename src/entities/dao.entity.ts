import { Column, Entity, OneToMany, PrimaryGeneratedColumn, Index } from 'typeorm';
import { PayrollEvent } from './payroll-event.entity';

@Entity({ name: 'daos' })
export class Dao {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Index({ unique: true })
  @Column({ type: 'varchar', length: 56 })
  contractId!: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  name?: string | null;

  @OneToMany(() => PayrollEvent, (event) => event.dao)
  payrollEvents?: PayrollEvent[];
}