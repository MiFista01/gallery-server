import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import * as cookieParser from 'cookie-parser';
import { UserService } from './user/user.service';
import { ConfigService } from '@nestjs/config';

async function bootstrap() {
    const app = await NestFactory.create(AppModule);
    const configService = app.get(ConfigService);
    app.setGlobalPrefix(configService.get<string>("API_NAME"))

    app.use(cookieParser());

    app.enableCors({
        origin: [configService.get<string>("FRONT_URL")],
        methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
        credentials: true,
    });
    
    app.get(UserService).initUser();
    await app.listen(4000);
}
bootstrap();
