import { Controller, Get, Post, Body, Patch, Param, Delete, UseInterceptors, UploadedFile, UseGuards, } from '@nestjs/common';
import { NewsService } from './news.service';
import { CreateNewsDto } from './dto/create-news.dto';
import { UpdateNewsDto } from './dto/update-news.dto';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';
import { AuthGuard } from 'guards/auth.guard';
import { Images, Public } from '@decorators';
@UseGuards(AuthGuard)
@Controller('news')
export class NewsController {
    constructor(private readonly newsService: NewsService) { }

    @Post()
    @Images('imgs/news')
    create(
        @UploadedFile() files: Express.Multer.File[],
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
    async findOne(@Param('id') id: number) {
        return await this.newsService.findOne(id);
    }

    @Patch(':id')
    @Images('imgs/news')
    update(
        @Param('id') id: number,
        @Body() updateNewsDto: UpdateNewsDto,
        @UploadedFile() files: Express.Multer.File[],
    ) {
        files ? (updateNewsDto.poster = files['uploadImage[]'][0].filename) : null;
        return this.newsService.update(id, updateNewsDto);
    }

    @Delete(':id')
    remove(@Param('id') id: number) {
        return this.newsService.remove(id);
    }
}
