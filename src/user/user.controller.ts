import { Controller, Get, Post, Body, Patch, Param, UploadedFile, UploadedFiles, } from '@nestjs/common';
import { UserService } from './user.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { Cleaner, Files, ParamDto, Public } from '@decorators';
import { ParamsNumbDto } from 'src/configs/dtos/params.dto';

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
    @Get(':id')
    @Public()
    findOne(@ParamDto(ParamsNumbDto, 'id') id: number) {
        return this.userService.findOne({ id });
    }

    @Files("avatar", "avatar")
    @Cleaner('avatar', 'avatar')
    @Patch(':id')
    update(
        @ParamDto(ParamsNumbDto, 'id') id: number,
        @Body() updateUserDto: UpdateUserDto,
        @UploadedFiles() files: Express.Multer.File[],
    ) {
        files ? (updateUserDto.avatar = files['avatar[]'][0].filename) : null;
        return this.userService.update(id, updateUserDto);
    }
}
