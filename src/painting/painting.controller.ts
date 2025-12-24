import { Controller, Get, Post, Body, Patch, Param, Delete, UploadedFile, ParseIntPipe, } from '@nestjs/common';
import { PaintingService } from './painting.service';
import { CreatePaintingDto } from './dto/create-painting.dto';
import { UpdatePaintingDto } from './dto/update-painting.dto';
import { ParamDto, Public } from '@decorators';
import { Files } from 'src/decorators/files.decorator';
import { ParamsNumbDto } from 'src/configs/dtos/params.dto';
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
@Controller('painting')
export class PaintingController {
    constructor(private readonly paintingService: PaintingService) { }

    @Post()
    @Files('paintings', 'painting')
    async create(
        @Body() createPaintingDto: CreatePaintingDto,
        @UploadedFile() files: Express.Multer.File[],
    ) {
        return await this.paintingService.createPaining(
            createPaintingDto,
            files['uploadImage[]'][0].filename,
        );
    }
    @Public()
    @Get('last-added')
    async findLastAdded() {
        return await this.paintingService.findAllBySearch(
            undefined,
            undefined,
            { limit: 4, page: 1 },
            [{ field: 'id', order: 'DESC' }],
            undefined
        );
    }
    @Public()
    @Get('popular')
    async findMostPopular() {
        return await this.paintingService.findAllBySearch(
            undefined,
            undefined,
            { limit: 4, page: 1 },
            [{ field: 'orderCount', order: 'DESC' }],
            undefined
        );
    }
    @Public()
    @Get()
    findAll() {
        return this.paintingService.findAll();
    }
    @Public()
    @Get(':id')
    findOne(@ParamDto(ParamsNumbDto, 'id') id: number) {
        return this.paintingService.findOne({ id });
    }

    @Patch(':id')
    @Files('paintings', 'painting')
    async update(
        @ParamDto(ParamsNumbDto, 'id') id: number,
        @Body() updatePaintingDto: UpdatePaintingDto,
        @UploadedFile() files: Express.Multer.File[],
    ) {
        files ? (updatePaintingDto.imgPath = files['uploadImage[]'][0].filename) : null;
        return await this.paintingService.updatePainting(
            id,
            updatePaintingDto
        );
    }

    @Delete(':id')
    remove(@ParamDto(ParamsNumbDto, 'id') id: number) {
        return this.paintingService.remove(id);
    }

    // @Public()
    // @Post('order')
    // async order(@Body() body: FullOrder) {
    //     const result = await this.paintingService.sendOrder(body);
    //     return { status: result[0], message: result[1] };
    // }
}
