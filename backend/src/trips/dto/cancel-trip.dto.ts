import { IsString, MinLength } from 'class-validator';

export class CancelTripDto {
  @IsString()
  @MinLength(1)
  driverId: string;

  @IsString()
  @MinLength(1)
  driverSecret: string;
}
