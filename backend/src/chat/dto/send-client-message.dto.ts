import { IsString, MaxLength, MinLength } from 'class-validator';

export class SendClientMessageDto {
  @IsString()
  @MinLength(1)
  publicToken: string;

  @IsString()
  @MinLength(1)
  @MaxLength(1000)
  text: string;
}
