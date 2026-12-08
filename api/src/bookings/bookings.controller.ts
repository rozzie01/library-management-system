import {
  Body, Controller, Get, Param, ParseIntPipe, Patch, Post, Query, Req, UseGuards,
} from '@nestjs/common';
import type { AuthRequest } from '../auth/auth-request';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { BookingsService } from './bookings.service';
import { CreateBookingDto } from './dto/create-booking.dto';

@Controller('bookings')
export class BookingsController {
  constructor(private bookingsService: BookingsService) {}

  // public: the list of study spaces (for the booking form's dropdown)
  @Get('spaces')
  findSpaces() {
    return this.bookingsService.findSpaces();
  }

  // any logged-in user: book a space (the conflict check runs inside the service)
  @Post()
  @UseGuards(JwtAuthGuard)
  create(@Req() req: AuthRequest, @Body() dto: CreateBookingDto) {
    return this.bookingsService.create(req.user.userId, dto);
  }

  // any logged-in user: their own bookings
  @Get('mine')
  @UseGuards(JwtAuthGuard)
  findMine(@Req() req: AuthRequest) {
    return this.bookingsService.findMine(req.user.userId);
  }

  // librarian only: every booking
  @Get()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('LIBRARIAN')
  findAll(@Query('date') date?: string) {
    return this.bookingsService.findAll(date);
  }

  // the owner or a librarian
  @Patch(':id/cancel')
  @UseGuards(JwtAuthGuard)
  cancel(@Param('id', ParseIntPipe) id: number, @Req() req: AuthRequest) {
    return this.bookingsService.cancel(id, req.user.userId, req.user.role);
  }
}