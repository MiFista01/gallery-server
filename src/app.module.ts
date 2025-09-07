import { ServeStaticModule, ServeStaticModuleOptions } from '@nestjs/serve-static';
import { BackgroundImgModule } from './background-img/background-img.module';
import { EjsAdapter } from '@nestjs-modules/mailer/dist/adapters/ejs.adapter';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { PaintingModule } from './painting/painting.module';
import { SequelizeModule } from '@nestjs/sequelize';
import { NewsModule } from './news/news.module';
import { UserModule } from './user/user.module';
import { MailerModule } from '@nestjs-modules/mailer';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { JwtModule, JwtService } from '@nestjs/jwt';
import { Module } from '@nestjs/common';
import * as path from 'path';
import { Dialect } from 'sequelize';
import { AuthModule } from 'auth/auth.module';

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
        SequelizeModule.forRootAsync({
            imports: [ConfigModule],
            useFactory: (configService: ConfigService) => ({
                dialect: 'mariadb',
                host: "MariaDB-11.2",
                username: "root",
                password: configService.get<string>("DB_PASS"),
                database: configService.get<string>("DB_NAME"),
                synchronize: true,
                models: [__dirname + "/**/*.entity{.ts,.js}"],
            }),
            inject: [ConfigService]
        }),
        MailerModule.forRoot({
            transport: {
                service: process.env.MAIL_SERVICE,
                port: parseInt(process.env.MAIL_PORT),
                auth: {
                    user: process.env.MAIL_USER,
                    pass: process.env.MAIL_PASS,
                },
            },
            defaults: {
                from: `<${process.env.MAIL_USER}>`,
            },
            template: {
                dir: path.resolve(__dirname, '../templates'),
                adapter: new EjsAdapter(),
            },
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
        BackgroundImgModule,
        PaintingModule,
        NewsModule,
        AuthModule,
        UserModule,
    ],
    controllers: [AppController],
    providers: [
        AppService,
        JwtService,
    ],
})
export class AppModule { }
