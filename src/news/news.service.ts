import { Injectable } from '@nestjs/common';
import { CreateNewsDto } from './dto/create-news.dto';
import { UpdateNewsDto } from './dto/update-news.dto';
import News from './entities/news.entity';
import { InjectRepository } from '@nestjs/typeorm';
import * as fs from 'fs';
import { DefaultCRUDService } from 'src/abstracts/defaultCRUD';
import { EntityManager, Repository } from 'typeorm';
@Injectable()
export class NewsService extends DefaultCRUDService<
    News, any, any, any, any> {
    constructor(
        @InjectRepository(News)
        private readonly newsRep: Repository<News>,
    ) {
        super(newsRep);
    }

    async update(
        searchData: number | { [key: string]: any },
        updateData: UpdateNewsDto,
    ) {
        return await this.newsRep.manager.transaction(async (manager) => {
            const where = typeof searchData === 'number' 
                ? { id: searchData } 
                : searchData;
            
            const news = await this.findOne(where, undefined, undefined, manager);
            if (news) {
                if (updateData.poster) {
                    if (fs.existsSync(`public/imgs/news/${news.poster}`)) {
                        await fs.promises.unlink(`public/imgs/news/${news.poster}`);
                    }
                }
                await super.update(searchData, updateData, manager);
            }
            const id = typeof searchData === 'number' ? searchData : searchData.id;
            return this.getRepo(manager).findOne({ where: { id } });
        });
    }

    async remove(id: number) {
        await this.newsRep.manager.transaction(async (manager) => {
            const news = await this.newsRep.findOne({ where: { id } });
            if (news) {
                if (
                    news.poster &&
                    fs.existsSync(`public/imgs/news/${news.poster}`)
                ) {
                    fs.unlinkSync(`public/imgs/news/${news.poster}`);
                }
                await super.remove(id, manager);
            }
        });
    }
}
