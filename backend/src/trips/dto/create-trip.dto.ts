import { IsNumber, IsOptional, IsString, Max, Min, MinLength } from 'class-validator';

export class CreateTripDto {
  @IsString()
  @MinLength(1)
  driverId: string;

  @IsNumber()
  @Min(-90)
  @Max(90)
  meetingLat: number;

  @IsNumber()
  @Min(-180)
  @Max(180)
  meetingLng: number;

  @IsOptional()
  @IsString()
  meetingAddress?: string;
}
