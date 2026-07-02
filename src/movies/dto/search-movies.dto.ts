import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsInt, IsNumber, Min, Max, IsOptional } from 'class-validator';
import { Type } from 'class-transformer';
import { Genre } from '../entities/movie.entity'; // 👈 mejor importar, no redefinir

export class SearchMoviesDto {
  @ApiPropertyOptional({ enum: Genre })
  @IsOptional()
  @IsEnum(Genre, { message: 'Genre must be a valid enum value' })
  genre?: Genre;

  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'Year must be an integer' })
  @Min(1888)
  @Max(2030)
  year?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Number)
  @IsNumber({}, { message: 'minRating must be a number' })
  @Min(0.0)
  @Max(10.0)
  minRating?: number;
}