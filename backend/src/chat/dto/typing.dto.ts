import { IsBoolean, IsIn, IsOptional, IsString, MinLength } from 'class-validator';

export class TypingDto {
  @IsOptional()
  @IsString()
  @MinLength(1)
  publicToken?: string;

  @IsOptional()
  @IsString()
  @MinLength(1)
  tripId?: string;

  @IsOptional()
  @IsString()
  @MinLength(1)
  driverId?: string;

  @IsOptional()
  @IsString()
  @MinLength(1)
  driverSecret?: string;

  @IsIn(['driver', 'client'])
  senderType: 'driver' | 'client';

  @IsBoolean()
  isTyping: boolean;
}
