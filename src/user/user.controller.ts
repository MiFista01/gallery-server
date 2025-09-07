import { Controller, Get, Post, Body, Patch, Param, UploadedFile, UseGuards, } from '@nestjs/common';
import { UserService } from './user.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { AuthGuard } from 'guards/auth.guard';
import { Images, Public } from '@decorators';

@UseGuards(AuthGuard)
@Controller('user')
export class UserController {
    constructor(
        private readonly userService: UserService,

    ) { }
    @Post()
    create(@Body() createUserDto: CreateUserDto) {
        return this.userService.create(createUserDto);
    }

    @Get()
    findAll() {
        return this.userService.findAll();
    }
    @Public()
    @Get(':id')
    findOne(@Param('id') id: string) {
        return this.userService.findOne(+id);
    }

    @Patch(':id')
    @Images("imgs/avatar")
    update(
        @Param('id') id: number,
        @Body() updateUserDto: UpdateUserDto,
        @UploadedFile() files: Express.Multer.File,
    ) {
        files ? (updateUserDto.avatar = files['uploadImage[]'][0].filename) : null;
        return this.userService.update(id, updateUserDto);
    }
}
