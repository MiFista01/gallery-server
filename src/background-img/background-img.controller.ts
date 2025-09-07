import { Controller, Get, Post, Body, Patch, Param, Delete, UploadedFile, UseGuards } from '@nestjs/common';
import { BackgroundImgService } from './background-img.service';
import { UpdateBackgroundImgDto } from './dto/update-background-img.dto';
import { AuthGuard } from 'guards/auth.guard';
import { Images, Public } from '@decorators';
@UseGuards(AuthGuard)
@Controller('background-img')
export class BackgroundImgController {
    constructor(private readonly backgroundImgService: BackgroundImgService) { }
    @Post()
    @Images("imgs/bg")
    async create(@UploadedFile() files: Express.Multer.File[]) {
        return await this.backgroundImgService.create(files);
    }
    @Public()
    @Get()
    findAll() {
        return this.backgroundImgService.findAll();
    }

    @Public()
    @Get(':id')
    findOne(@Param('id') id: number) {
        return this.backgroundImgService.findOne(id);
    }

    @Patch(':id')
    update(
        @Param('id') id: number,
        @Body() updateBackgroundImgDto: UpdateBackgroundImgDto,
    ) {
        return this.backgroundImgService.update(id, updateBackgroundImgDto);
    }

    @Delete(':id')
    async remove(@Param('id') id: number) {
        await this.backgroundImgService.remove(id);
    }
}
