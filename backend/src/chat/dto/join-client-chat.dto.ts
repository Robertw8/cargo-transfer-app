import { IsString, MinLength } from 'class-validator';

export class JoinClientChatDto {
  @IsString()
  @MinLength(1)
  publicToken: string;
}
