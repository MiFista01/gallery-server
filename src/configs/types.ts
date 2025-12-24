import { Request } from "express";

export type ReqWithUser = Request & {
    user: {
        userId: number,
        clanId: number,
        memberData: { id: number, rank: number },
        uuid: string,
        exp: number,
        complexId: number,
        //from world
        worldSpeed: number,
        expBoost: number,

    }
}

export interface FileCleanerOptions {
    folder: string;
    fieldName: string;
    cleanUp: boolean;
}