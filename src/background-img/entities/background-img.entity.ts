import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity()
export default class BackgroundImg {
    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    path: string;

    @Column()
    status: boolean;
}
