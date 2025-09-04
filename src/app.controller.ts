import { Controller, Get, Param, Query } from '@nestjs/common';
import { AppService } from './app.service';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get('*path')
  async redditProxy(
    @Param('path') path: string,
    @Query() query: Record<string, any>,
  ) {
    return await this.appService.getData(path, query);
  }
}
