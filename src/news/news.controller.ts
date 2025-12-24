import { Controller, Get, Post, Body, Patch, Param, Delete, UploadedFile, UploadedFiles, } from '@nestjs/common';
import { NewsService } from './news.service';
import { CreateNewsDto } from './dto/create-news.dto';
import { UpdateNewsDto } from './dto/update-news.dto';
import { Files, ParamDto, Public } from '@decorators';
import { ParamsNumbDto } from 'src/configs/dtos/params.dto';
@Controller('news')
export class NewsController {
    constructor(private readonly newsService: NewsService) { }

    @Post()
    @Files('news', 'news')
    create(
        @UploadedFiles() files: Express.Multer.File[],
        @Body() createNewsDto: CreateNewsDto,
    ) {
        files ? (createNewsDto.poster = files['uploadImage[]'][0].filename) : null;
        return this.newsService.create(createNewsDto);
    }
    @Public()
    @Get()
    async findAll() {
        return await this.newsService.findAll();
    }
    @Public()
    @Get(':id')
    async findOne(@ParamDto(ParamsNumbDto, 'id') id: number) {
        return await this.newsService.findOne({ id });
    }

    @Patch(':id')
    @Files('news', 'news')
    update(
        @ParamDto(ParamsNumbDto, 'id') id: number,
        @Body() updateNewsDto: UpdateNewsDto,
        @UploadedFile() files: Express.Multer.File[],
    ) {
        files ? (updateNewsDto.poster = files['uploadImage[]'][0].filename) : null;
        return this.newsService.update(id, updateNewsDto);
    }

    @Delete(':id')
    remove(@ParamDto(ParamsNumbDto, 'id') id: number) {
        return this.newsService.remove(id);
    }
}
