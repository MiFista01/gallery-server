import { Controller, Get, Post, Body, Patch, Param, Delete, UploadedFile } from '@nestjs/common';
import { BackgroundImgService } from './background-img.service';
import { UpdateBackgroundImgDto } from './dto/update-background-img.dto';
import { Cleaner, Files, ParamDto, Public } from '@decorators';
import { ParamsNumbDto } from 'src/configs/dtos/params.dto';
@Controller('background-img')
export class BackgroundImgController {
    constructor(private readonly backgroundImgService: BackgroundImgService) { }
    @Files("bg", "bg")
    @Cleaner('bg', 'bg')
    @Post()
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
    findOne(@ParamDto(ParamsNumbDto, 'id') id: number) {
        return this.backgroundImgService.findOne({ id });
    }

    @Patch(':id')
    update(
        @ParamDto(ParamsNumbDto, 'id') id: number,
        @Body() updateBackgroundImgDto: UpdateBackgroundImgDto,
    ) {
        return this.backgroundImgService.update(id, updateBackgroundImgDto);
    }

    @Delete(':id')
    async remove(@ParamDto(ParamsNumbDto, 'id') id: number) {
        await this.backgroundImgService.remove(id);
    }
}
