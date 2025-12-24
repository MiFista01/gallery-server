import { Injectable } from '@nestjs/common';
import { User } from './entities/user.entity';
import * as argon2 from 'argon2';
import * as fs from 'fs';
import { InjectRepository } from '@nestjs/typeorm';
import { DefaultCRUDService } from 'src/abstracts/defaultCRUD';
import { Repository } from 'typeorm';
@Injectable()
export class UserService extends DefaultCRUDService
<
    User,
    any,
    any,
    any,
    any
> {
    constructor(
        @InjectRepository(User)
        private readonly userRep: Repository<User>,
    ) {
        super(userRep);
    }
    async initUser() {
        const user = await this.userRep.findOne({ where: { id: 1 } });
        if (!user) {
            await this.userRep.create({
                name: 'user',
                email: 'example@gmail.com',
                avatar: '',
                password: await argon2.hash('qwerty'),
            });
        }
    }
}
