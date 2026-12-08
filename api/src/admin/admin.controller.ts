import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { BorrowStatus } from '@prisma/client';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { BorrowRequestsService } from '../borrow-requests/borrow-requests.service';
import { BookingsService } from '../bookings/bookings.service';

@Controller('admin')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('LIBRARIAN')
export class AdminController {
  constructor(
    private borrowRequests: BorrowRequestsService,
    private bookings: BookingsService,
  ) {}

  @Get('borrow-requests')
  listBorrowRequests(@Query('status') status?: BorrowStatus) {
    return this.borrowRequests.findAll(status);
  }

  @Get('bookings')
  listBookings() {
    return this.bookings.findAll();
  }
}
