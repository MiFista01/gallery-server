import { Injectable } from '@nestjs/common';
import { UpdateBackgroundImgDto } from './dto/update-background-img.dto';
import  BackgroundImg  from './entities/background-img.entity';
import { InjectRepository } from '@nestjs/typeorm';
import * as fs from 'fs';
import { DefaultCRUDService } from 'src/abstracts/defaultCRUD';
import { Repository } from 'typeorm';
@Injectable()
export class BackgroundImgService extends DefaultCRUDService<
BackgroundImg, any, any, any, any> {
    constructor(
        @InjectRepository(BackgroundImg)
        private readonly backgroundImgRep: Repository<BackgroundImg>,
    ) {
        super(backgroundImgRep);
    }
    async create(files: Express.Multer.File[]) {
        return await this.backgroundImgRep.create({
            path: files['uploadImage[]'][0].filename,
            status: false,
        });
    }

    async remove(id: number) {
        const bg = await this.backgroundImgRep.findOne({ where: { id } });
        if (bg) {
            await this.backgroundImgRep.manager.transaction(async (manager) => {
                await manager.delete(BackgroundImg, id);
                await fs.promises.unlink(`public/imgs/bg/${bg.path}`);
            });
        }
    }
}
