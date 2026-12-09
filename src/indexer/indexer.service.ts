import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { ConfigService } from '@nestjs/config';
import { rpc, scValToNative } from '@stellar/stellar-sdk';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PayrollEvent } from '../entities/payroll-event.entity';
import { Dao } from '../entities/dao.entity';

@Injectable()
export class IndexerService {
  private readonly logger = new Logger(IndexerService.name);
  private readonly server: rpc.Server;

  constructor(
    private configService: ConfigService,
    @InjectRepository(PayrollEvent)
    private eventRepo: Repository<PayrollEvent>,
    @InjectRepository(Dao)
    private daoRepo: Repository<Dao>,
  ) {
    this.server = new rpc.Server(this.configService.get('SOROBAN_RPC_URL'));
  }

  @Cron(CronExpression.EVERY_10_SECONDS)
  async handleIndexing() {
    this.logger.debug('Scanning for new Soroban events...');

    try {
      const contractId = this.configService.get<string>('ESCROW_CONTRACT_ID');
      const rpcUrl = this.configService.get<string>('SOROBAN_RPC_URL');

      if (!contractId || !rpcUrl) {
        this.logger.warn('SOROBAN_RPC_URL or ESCROW_CONTRACT_ID is missing. Skipping scan.');
        return;
      }
      
      const dao = await this.daoRepo.findOneBy({ contractId });
      if (!dao) {
        this.logger.warn(`DAO with contract ID ${contractId} not found in database. Skipping scan.`);
        return;
      }
      
      const response = await this.server.getEvents({
        startLedger: 0, // Should be replaced with actual last indexed ledger
        filters: [{
          contractIds: [contractId],
        }],
      });

      for (const event of response.events) {
        await this.processEvent(event, dao);
      }
    } catch (error) {
      this.logger.error('Failed to fetch events from Soroban RPC', (error as Error).stack);
    }
  }

  private async processEvent(event: rpc.Api.EventResponse, dao: Dao) {
    const newEvent = {
      eventId: event.id,
      txHash: event.txHash,
      ledger: event.ledger,
      eventType: event.type,
      data: event.value ? scValToNative(event.value) : null,
      dao,
    };

    await this.eventRepo
      .createQueryBuilder()
      .insert()
      .into(PayrollEvent)
      .values(newEvent)
      .orIgnore()
      .execute();

    this.logger.log(`Processed event: ${event.id}`);
  }
}