import { IsString, MaxLength, MinLength } from 'class-validator';

export class SendDriverMessageDto {
  @IsString()
  @MinLength(1)
  tripId: string;

  @IsString()
  @MinLength(1)
  driverId: string;

  @IsString()
  @MinLength(1)
  driverSecret: string;

  @IsString()
  @MinLength(1)
  @MaxLength(1000)
  text: string;
}
