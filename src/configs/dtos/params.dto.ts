import { IsBooleanString, IsDateString, IsInt, IsNotEmpty, IsNumber, IsPositive, IsString, IsUUID } from "class-validator";
import { Transform } from "class-transformer";
import { ApiProperty } from "@nestjs/swagger";


/**
 * DTO for validating positive numeric parameters
 * 
 * Validates that the parameter is a positive number and transforms string input to number.
 * 
 * @example
 * //@Get(':id')
 * findOne(@ParamDto(ParamsNumbDto, 'id') id: number) {
 *   // id is guaranteed to be a positive number
 * }
 */
export class ParamsNumbDto{
    @ApiProperty({
        description: 'Positive value from URL params',
        example: 1,
        required: true,
        type: Number,
    })
    @IsNotEmpty({message: 'Value is required'})
    @Transform(({ value }) => parseInt(value))
    @IsNumber({allowNaN: false, allowInfinity: false}, {message: 'Value must be a number'})
    @IsPositive({message: 'Value must be a positive number'})
    value: number;

    constructor(data: any){
        this.value = data;
    }
}

/**
 * DTO for validating integer parameters (including negative values)
 * 
 * Validates that the parameter is an integer and transforms string input to number.
 * 
 * @example
 * //@Get(':offset')
 * getItems(@ParamDto(ParamsIntDto, 'offset') offset: number) {
 *   // offset can be negative, zero, or positive integer
 * }
 */
export class ParamsIntDto {
    @ApiProperty({
        description: 'Integer value from URL params',
        example: 1,
        required: true,
        type: Number,
    })
    @IsNotEmpty({message: 'Value is required'})
    @Transform(({ value }) => parseInt(value))
    @IsInt({message: 'Value must be an integer'})
    value: number;

    constructor(data: any){
        this.value = data;
    }
}

/**
 * DTO for validating string parameters
 * 
 * Validates that the parameter is a non-empty string.
 * 
 * @example
 * //@Get(':name')
 * findByName(@ParamDto(ParamsStrDto, 'name') name: string) {
 *   // name is guaranteed to be a non-empty string
 * }
 */
export class ParamsStrDto{
    @ApiProperty({
        description: 'String value from URL params',
        example: 'string',
        required: true,
        type: String,
    })
    @IsNotEmpty({message: 'Value is required'})
    @IsString({message: 'Value must be a string'})
    value: string;

    constructor(data: any){
        this.value = data;
    }
}

/**
 * DTO for validating boolean parameters
 * 
 * Validates that the parameter is a boolean string and transforms it to boolean.
 * 
 * @example
 * //@Get(':isActive')
 * findActive(@ParamDto(ParamsBooleanDto, 'isActive') isActive: boolean) {
 *   // isActive is guaranteed to be a boolean
 * }
 */
export class ParamsBooleanDto{
    @ApiProperty({
        description: 'Boolean value from URL params',
        example: true,
        required: true,
        type: Boolean,
    })
    @IsNotEmpty({message: 'Value is required'})
    @IsBooleanString({message: 'Value must be a boolean string'})
    @Transform(({ value }) => value === 'true')
    value: boolean;

    constructor(data: any){
        this.value = data;
    }
}

/**
 * DTO for validating UUID parameters
 * 
 * Validates that the parameter is a valid UUID.
 * 
 * @example
 * //@Get(':uuid')
 * findByUuid(@ParamDto(ParamsUuidDto, 'uuid') uuid: string) {
 *   // uuid is guaranteed to be a valid UUID
 * }
 */
export class ParamsUuidDto {
    @ApiProperty({
        description: 'UUID value from URL params',
        example: '123e4567-e89b-12d3-a456-426614174000',
        required: true,
        type: String,
    })
    @IsNotEmpty({message: 'Value is required'})
    @IsUUID(4, {message: 'Value must be a valid UUID'})
    value: string;

    constructor(data: any){
        this.value = data;
    }
}

/**
 * DTO for validating date parameters
 * 
 * Validates that the parameter is a valid date string.
 * 
 * @example
 * //@Get(':date')
 * findByDate(@ParamDto(ParamsDateDto, 'date') date: string) {
 *   // date is guaranteed to be a valid date string
 * }
 */
export class ParamsDateDto {
    @ApiProperty({
        description: 'Date value from URL params',
        example: '2021-01-01',
        required: true,
        type: String,
    })
    @IsNotEmpty({message: 'Value is required'})
    @IsDateString({}, {message: 'Value must be a valid date'})
    value: string;

    constructor(data: any){
        this.value = data;
    }
}