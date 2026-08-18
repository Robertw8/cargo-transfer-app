import { Controller, Get, Headers, Param, Query } from '@nestjs/common';
import { ChatService } from './chat.service';

@Controller()
export class ChatController {
  constructor(private readonly chatService: ChatService) {}

  @Get('public/trips/:publicToken/messages')
  getPublicMessages(
    @Param('publicToken') publicToken: string,
    @Query('limit') limit?: string,
    @Query('before') before?: string
  ) {
    return this.chatService.getPublicMessages(publicToken, Number(limit), before);
  }

  @Get('trips/:id/messages')
  getDriverMessages(
    @Param('id') tripId: string,
    @Headers('x-driver-id') driverId: string,
    @Headers('x-driver-secret') driverSecret: string,
    @Query('limit') limit?: string,
    @Query('before') before?: string
  ) {
    return this.chatService.getDriverMessages(
      tripId,
      driverId,
      driverSecret,
      Number(limit),
      before
    );
  }
}
