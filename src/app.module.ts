import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { ScheduleModule } from '@nestjs/schedule';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Dao } from './entities/dao.entity';
import { PayrollEvent } from './entities/payroll-event.entity';
import { IndexerService } from './indexer/indexer.service';

@Module({
	imports: [
		ConfigModule.forRoot({ isGlobal: true }),
		ScheduleModule.forRoot(),
		TypeOrmModule.forRootAsync({
			inject: [ConfigService],
			useFactory: (configService: ConfigService) => ({
				type: 'postgres',
				url: configService.get<string>('DATABASE_URL'),
				autoLoadEntities: true,
				synchronize: false,
			}),
		}),
		TypeOrmModule.forFeature([Dao, PayrollEvent]),
	],
	providers: [IndexerService],
})
export class AppModule {}
