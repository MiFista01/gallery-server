import { Module } from '@nestjs/common';
import { BackgroundImgService } from './background-img.service';
import { BackgroundImgController } from './background-img.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import  BackgroundImg  from './entities/background-img.entity';

@Module({
    imports: [
        TypeOrmModule.forFeature([
            BackgroundImg,
        ])],
    controllers: [BackgroundImgController],
    providers: [BackgroundImgService],
})
export class BackgroundImgModule {}
