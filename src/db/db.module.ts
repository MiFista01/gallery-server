import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { InjectDataSource, TypeOrmModule } from '@nestjs/typeorm';
import * as dotenv from 'dotenv';
import { BackupService } from './backup/backup.service';
import { DataSource } from 'typeorm';
import { FunctionsService } from './functions/functions.service';
import * as entities from '@entities';

dotenv.config();

export const worldsDbNames = process.env.WORLDS_DB_NAMES?.split(", ") ?? [];
// const dbModules = worldsDbNames.map((dbName) =>
//   TypeOrmModule.forRootAsync(getDbConf(dbName))
// );
function getDbConf(dbName: string, isNamed: boolean = false) {
  return {
    imports: [ConfigModule],
    inject: [ConfigService],
    name: isNamed ? dbName : undefined,
    useFactory: async (configService: ConfigService) => {
      return {
        type: 'mariadb' as const,
        host: configService.get<string>("DB_HOST"),
        port: configService.get<number>("DB_PORT"),
        username: configService.get<string>("DB_USER"),
        password: configService.get<string>("DB_PASS"),
        database: dbName,
        entities: Object.values(entities) as Function[],
        synchronize: true,
        timezone: 'Z',
        extra: {
          connectionLimit: 10,
          waitForConnections: true,
          queueLimit: 0,
          idleTimeout: 300000,
          enableKeepAlive: true,
          keepAliveInitialDelay: 0,
        },
        logging: false,
        maxQueryExecutionTime: 60000,
      };
    },
  }
};

/**
 * Database module for managing TypeORM database connections and configuration
 * 
 * Provides database functionality including MariaDB connection management,
 * environment-based configuration, entity auto-discovery, and database
 * synchronization with dynamic database name support.
 * 
 * @see TypeOrmModule for ORM configuration
 * @see ConfigService for environment variables
 * @see {@link getDbConf} for database configuration
 */
@Module({
  imports: [
    // ...dbModules
    TypeOrmModule.forRootAsync(
      getDbConf(process.env.DB_NAME || "gallery"),
    ),
  ],
  providers: [BackupService, FunctionsService],
  exports: [BackupService, FunctionsService],
})
export class DbModule {
  constructor(
    private backupService: BackupService,
    private functionsService: FunctionsService,
    @InjectDataSource() private readonly dataSource: DataSource,
  ) { }
  async onModuleInit() {
    await this.backupService.createMariaBackup();
    await this.backupService.cleanOldBackups(10); // use only dev 

    console.log()
    await this.functionsService.getRecordFun('varchar');
    await this.functionsService.getRecordFun('int');
    await this.functionsService.getRecordFun('bigint');
    await this.functionsService.getRecordFun('boolean');
    await this.functionsService.getRecordFun('tinyint');
    await this.functionsService.printSummary();
  }
}