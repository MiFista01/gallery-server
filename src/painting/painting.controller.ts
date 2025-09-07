import { Controller, Get, Post, Body, Patch, Param, Delete, UploadedFile, UseGuards, } from '@nestjs/common';
import { PaintingService } from './painting.service';
import { CreatePaintingDto } from './dto/create-painting.dto';
import { UpdatePaintingDto } from './dto/update-painting.dto';
import { AuthGuard } from 'guards/auth.guard';
import { Images, Public } from '@decorators';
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
@UseGuards(AuthGuard)
@Controller('painting')
export class PaintingController {
    constructor(private readonly paintingService: PaintingService) { }

    @Post()
    @Images('imgs/paintings')
    async create(
        @UploadedFile() files: Express.Multer.File[],
        @Body() createPaintingDto: CreatePaintingDto,
    ) {
        return await this.paintingService.create(
            createPaintingDto,
            files['uploadImage[]'][0].filename,
        );
    }
    @Public()
    @Get('last-added')
    async findLastAdded() {
        return await this.paintingService.findAll({
            order: [['id', 'DESC']],
            limit: 4,
        });
    }
    @Public()
    @Get('popular')
    async findMostPopular() {
        return await this.paintingService.findAll({
            order: [['orderCount', 'DESC']],
            limit: 4,
        });
    }
    @Public()
    @Get()
    findAll() {
        return this.paintingService.findAll();
    }
    @Public()
    @Get(':id')
    findOne(@Param('id') id: number) {
        return this.paintingService.findOne(id);
    }

    @Patch(':id')
    @Images('imgs/paintings')
    async update(
        @Param('id') id: number,
        @Body() updatePaintingDto: UpdatePaintingDto,
        @UploadedFile() files: Express.Multer.File[],
    ) {
        files ? (updatePaintingDto.imgPath = files['uploadImage[]'][0].filename) : null;
        return await this.paintingService.update(id, updatePaintingDto);
    }

    @Delete(':id')
    remove(@Param('id') id: number) {
        return this.paintingService.remove(id);
    }

    @Public()
    @Post('order')
    async order(@Body() body: FullOrder) {
        const result = await this.paintingService.sendOrder(body);
        return { status: result[0], message: result[1] };
    }
}
