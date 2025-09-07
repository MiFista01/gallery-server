import { Column, Model, Table } from 'sequelize-typescript';

@Table
export default class BackgroundImg extends Model {
    @Column
    path: string;

    @Column
    status: boolean;
}
