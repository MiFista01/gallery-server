import { Injectable } from '@nestjs/common';
import * as fs from 'fs';
import * as path from 'path';
import { exec } from 'child_process';
import { promisify } from 'util';
import { ConfigService } from '@nestjs/config';
import { DataSource } from 'typeorm';
import { InjectDataSource } from '@nestjs/typeorm';
import { Cron, CronExpression } from '@nestjs/schedule';


type BackupFile = {
    name: string;
    time: number;
}

const execAsync = promisify(exec);
@Injectable()
export class BackupService {
    private backupDir = path.join(process.cwd(), './backups');
    private backupExe: string | undefined = undefined;


    constructor(
        private readonly configService: ConfigService,
        @InjectDataSource() private readonly mariaDataSource: DataSource,
    ) {
        if (!fs.existsSync(this.backupDir)) {
            fs.mkdirSync(this.backupDir, { recursive: true });
        }
        this.backupExe = this.configService.get('BACKUP_EXE');
    }

    async createMariaBackup(): Promise<string | null> {
        if (!this.backupExe) {
            console.error('❌ Backup executable is not set');
            return null;
        }

        const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
        const filename = `mariadb_backup_${timestamp}.sql`;
        const filepath = path.join(this.backupDir, filename);

        const options = this.mariaDataSource.options as any;
        const { host, port, username, password, database } = options;

        try {
            const configPath = path.join(process.cwd(), '.backup.cnf');
            const command = `"${this.backupExe}" --defaults-extra-file="${configPath}" ${database} > "${filepath}"`;

            console.log(`📦 Creating MariaDB backup for database: ${database}`);
            await execAsync(command);

            console.log(`✅ MariaDB backup created: ${filepath}`);
            return filepath;
        } catch (error) {
            console.error('❌ MariaDB backup failed:', error);
            throw error;
        }
    }


    async cleanOldBackups(keepLastMariaDB: number = 10): Promise<void> {
        const files = fs.readdirSync(this.backupDir)
            .reduce((acc: { mariadb: BackupFile[], sqlite: BackupFile[] }, currentValue: string) => {
                const filepath = path.join(this.backupDir, currentValue);
                const stat = fs.statSync(filepath);
                if (currentValue.startsWith('mariadb_backup_')) {
                    acc.mariadb.push({
                        name: currentValue,
                        time: stat.mtime.getTime()
                    });
                } else if (currentValue.startsWith('sqlite_backup_')) {
                    acc.sqlite.push({
                        name: currentValue,
                        time: stat.mtime.getTime()
                    });
                }
                return acc;
            }, { mariadb: [], sqlite: [] });
        files.mariadb.sort((a, b) => b.time - a.time);
        files.sqlite.sort((a, b) => b.time - a.time);
        const toDelete = [
            ...files.mariadb.slice(keepLastMariaDB).map(f => f.name),
        ];
        for (const file of toDelete) {
            fs.unlinkSync(path.join(this.backupDir, file));
            console.log(`🗑️ Deleted old backup: ${file} ${file.startsWith('mariadb_backup_') ? 'MariaDB' : 'SQLite'}`);
        }
    }

    @Cron(CronExpression.EVERY_DAY_AT_3AM)
    private async scheduledDailyBackup() {
        console.log('🕒 [DAILY] Starting scheduled backup...');
        await this.createMariaBackup();
        await this.cleanOldBackups(120);
    }

    @Cron(CronExpression.EVERY_WEEKEND)
    private async scheduledWeekendBackupCleanup() {
        await this.cleanOldBackups(90);
    }
}
