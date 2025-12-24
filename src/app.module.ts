import { ServeStaticModule, ServeStaticModuleOptions } from '@nestjs/serve-static';
import { BackgroundImgModule } from './background-img/background-img.module';
import { EjsAdapter } from '@nestjs-modules/mailer/dist/adapters/ejs.adapter';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { PaintingModule } from './painting/painting.module';
import { NewsModule } from './news/news.module';
import { UserModule } from './user/user.module';
import { MailerModule } from '@nestjs-modules/mailer';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { Module } from '@nestjs/common';
import * as path from 'path';
import { AuthModule } from './auth/auth.module';
import { DbModule } from './db/db.module';
import { APP_FILTER, APP_INTERCEPTOR } from '@nestjs/core';
import { APP_GUARD } from '@nestjs/core';
import { CacheInterceptor, LoggingInterceptor } from '@interceptors';
import { DBQueryFilter, GlobalErrorsFilter, MulterFilter, ThrottlerLogFilter } from '@filters';
import { AuthGuard } from './guards/auth.guard';
import { ThrottlerGuard, ThrottlerModule, ThrottlerOptions } from '@nestjs/throttler';
import { ScheduleModule } from '@nestjs/schedule';
import { LoggerModule } from './logger/logger.module';
import { BusinessValidationModule, CacheModule } from '@utils';

@Module({
    imports: [
        ServeStaticModule.forRootAsync({
            imports: [ConfigModule],
            useFactory: (configService: ConfigService): ServeStaticModuleOptions[] => [{
                rootPath: path.join(__dirname, '..', 'public'),
                serveRoot: `/${configService.get<string>("API_NAME")}/static`,
            }],
            inject: [ConfigService]
        }),
        // Schedule module for cron jobs
        ScheduleModule.forRoot(),
        // Load configuration settings globally
        ConfigModule.forRoot({
            isGlobal: true
        }),
        ThrottlerModule.forRootAsync({
            imports: [ConfigModule],
            inject: [ConfigService],
            useFactory: (configService: ConfigService): ThrottlerOptions[] => [
              {
                ttl: configService.get<number>('THROTTLE_TTL', 60000), // Time-to-live for throttling (default: 60000ms)
                limit: configService.get<number>('THROTTLE_LIMIT', 15), // Maximum number of requests allowed (default: 15)
              },
            ],
          }),
        MailerModule.forRootAsync({
            imports: [ConfigModule],
            useFactory: (configService: ConfigService) => ({
                transport: {
                    service: configService.get<string>('MAIL_SERVICE'),
                    port: configService.get<number>('MAIL_PORT'),
                    auth: {
                        user: configService.get<string>('MAIL_USER'),
                        pass: configService.get<string>('MAIL_PASS'),
                    },
                },
                defaults: {
                    from: `<${configService.get<string>('MAIL_USER')}>`,
                },
                template: {
                    dir: path.resolve(__dirname, '../templates'),
                    adapter: new EjsAdapter(),
                },
            }),
            inject: [ConfigService],
        }),
        CacheModule,
        BusinessValidationModule,
        LoggerModule,
        DbModule,
        AuthModule,
        BackgroundImgModule,
        PaintingModule,
        NewsModule,
        UserModule,
    ],
    controllers: [AppController],
    providers: [
        AppService,
        { provide: APP_GUARD, useClass: ThrottlerGuard },
        { provide: APP_GUARD, useClass: AuthGuard },

        { provide: APP_FILTER, useClass: ThrottlerLogFilter },
        { provide: APP_FILTER, useClass: DBQueryFilter },
        { provide: APP_FILTER, useClass: MulterFilter },
        { provide: APP_FILTER, useClass: GlobalErrorsFilter },

        { provide: APP_INTERCEPTOR, useClass: LoggingInterceptor },
        { provide: APP_INTERCEPTOR, useClass: CacheInterceptor },
    ],
    exports: [ConfigModule, ThrottlerModule]
})
export class AppModule { }
