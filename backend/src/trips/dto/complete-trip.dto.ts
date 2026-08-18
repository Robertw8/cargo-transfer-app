import { IsString, MinLength } from 'class-validator';

export class CompleteTripDto {
  @IsString()
  @MinLength(1)
  driverId: string;

  @IsString()
  @MinLength(1)
  driverSecret: string;
}
