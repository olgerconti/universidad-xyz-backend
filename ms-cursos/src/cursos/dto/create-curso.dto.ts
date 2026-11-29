import { ApiProperty } from '@nestjs/swagger';
import { IsInt, IsNotEmpty, IsString, Max, MaxLength, Min } from 'class-validator';

export class CreateCursoDto {
  @ApiProperty({ example: 'CUR-2026-001' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(20)
  codigo: string;

  @ApiProperty({ example: 'Desarrollo de Aplicaciones Web' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  nombre: string;

  @ApiProperty({ example: 4 })
  @IsInt()
  @Min(1)
  @Max(10)
  creditos: number;

  @ApiProperty({ example: 'Ing. Christian Vega' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  docente: string;
}