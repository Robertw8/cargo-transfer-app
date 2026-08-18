import { IsString, MinLength } from 'class-validator';

export class JoinDriverChatDto {
  @IsString()
  @MinLength(1)
  tripId: string;

  @IsString()
  @MinLength(1)
  driverId: string;

  @IsString()
  @MinLength(1)
  driverSecret: string;
}
