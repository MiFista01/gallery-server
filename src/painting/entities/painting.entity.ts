import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';

@Entity()
export default class Painting {
    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    title: string;

    @Column()
    rusTitle: string;

    @Column()
    estTitle: string;

    @Column()
    des: string;

    @Column()
    rusDes: string;

    @Column()   
    estDes: string;

    @Column()
    imgPath: string;

    @Column()
    size: string;

    @Column({
        default: 0,
    })
    price: number;

    @Column({
        default: 0,
    })
    orderCount: number;

    @Column({
        default: 0,
    })
    rating: number;

    @CreateDateColumn({
        type: 'timestamp',
        default: () => 'CURRENT_TIMESTAMP',
    })
    createdAt: Date;

    @UpdateDateColumn({
        type: 'timestamp',
        default: () => 'CURRENT_TIMESTAMP',
        onUpdate: 'CURRENT_TIMESTAMP',
    })
    updatedAt: Date;
}
