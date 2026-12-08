import { BadRequestException, ConflictException, Injectable } from '@nestjs/common';
import { BookingStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBookingDto } from './dto/create-booking.dto';

@Injectable()
export class BookingsService {
  constructor(private prisma: PrismaService) {}

  async create(userId: number, dto: CreateBookingDto) {
    const start = new Date(dto.startTime);
    const end = new Date(dto.endTime);
    if (start >= end) {
      throw new BadRequestException('endTime must be after startTime');
    }

    // Two ranges overlap when existing.start < new.end AND existing.end > new.start.
    const conflict = await this.prisma.booking.findFirst({
      where: {
        spaceId: dto.spaceId,
        status: BookingStatus.CONFIRMED,
        startTime: { lt: end },
        endTime: { gt: start },
      },
    });
    if (conflict) {
      throw new ConflictException('This space is already booked for that time');
    }

    return this.prisma.booking.create({
      data: { userId, spaceId: dto.spaceId, startTime: start, endTime: end },
    });
  }

  findAll() {
    return this.prisma.booking.findMany({
      include: { space: true, user: { select: { id: true, name: true, email: true } } },
      orderBy: { startTime: 'asc' },
    });
  }
}
