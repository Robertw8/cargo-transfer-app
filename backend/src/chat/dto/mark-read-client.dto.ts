import { IsString, MinLength } from 'class-validator';

export class MarkReadClientDto {
  @IsString()
  @MinLength(1)
  publicToken: string;
}
