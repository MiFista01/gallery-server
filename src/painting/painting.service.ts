import { Injectable } from '@nestjs/common';
import { CreatePaintingDto } from './dto/create-painting.dto';
import { UpdatePaintingDto } from './dto/update-painting.dto';
import Painting from './entities/painting.entity';
import { InjectRepository } from '@nestjs/typeorm';
import * as fs from 'fs';
import { MailerService } from '@nestjs-modules/mailer';
import { Repository } from 'typeorm';
import { DefaultCRUDService } from 'src/abstracts/defaultCRUD';
interface Order {
    name: string;
    lastName: string;
    address: string;
    email: string;
    zip: string;
    city: string;
    phone: string;
    wishes: string;
}
interface FullOrder {
    order: Order;
    painting: UpdatePaintingDto;
}
@Injectable()
export class PaintingService extends DefaultCRUDService
<
    Painting,
    any,
    any,
    any,
    any
> {
    constructor(
        @InjectRepository(Painting)
        private readonly paintingRep: Repository<Painting>,
        private readonly mailerService: MailerService,
    ) {
        super(paintingRep);
    }
    async createPaining(createPaintingDto: CreatePaintingDto, fileName: string) {
        return await this.paintingRep.create({
            ...createPaintingDto,
            imgPath: fileName,
        });
    }
    async updatePainting(id: number, updatePaintingDto: UpdatePaintingDto, imgPath?: string) {
        return await this.paintingRep.manager.transaction(async (manager) => {
            const painting = await this.paintingRep.findOne({ where: { id } });
            if (painting) {
                if (imgPath) {
                    if (
                        fs.existsSync(`public/imgs/paintings/${painting.imgPath}`)
                    ) {
                        await fs.promises.unlink(
                            `public/imgs/paintings/${painting.imgPath}`,
                        );
                    }
                }
                await super.update(
                    id,
                    {
                        ...updatePaintingDto,
                        imgPath: imgPath || painting.imgPath
                    },
                    manager
                );
                return this.getRepo(manager).findOne({ where: { id } });
            }
        });
    }

    async remove(id: number) {
        return await this.paintingRep.manager.transaction(async (manager) => {
            const painting = await this.paintingRep.findOne({ where: { id } });
            if (painting) {
                if (fs.existsSync(`public/imgs/news/${painting.imgPath}`)) {
                    fs.unlinkSync(`public/imgs/news/${painting.imgPath}`);
                }
                await super.remove(id, manager);
            }
        });
    }
}
