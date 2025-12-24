import { ValueTransformer } from "typeorm";

export const bigintTransformer: ValueTransformer = {
    from: (value: string | number) => typeof value === 'string' ? Number(value) : value,
    to: (value: number) => value,
};
