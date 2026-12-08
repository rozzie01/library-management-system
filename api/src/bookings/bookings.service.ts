import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBookingDto } from './dto/create-booking.dto';

@Injectable()
export class BookingsService {
  constructor(private prisma: PrismaService) {}

  findSpaces() {
    return this.prisma.space.findMany({ orderBy: { id: 'asc' } });
  }

  async create(userId: number, dto: CreateBookingDto) {
    const date = this.parseDate(dto.date);

    if (dto.endTime <= dto.startTime) {
      throw new BadRequestException('End time must be after start time');
    }
    if (dto.date < new Date().toISOString().slice(0, 10)) {
      throw new BadRequestException('You cannot book a date in the past');
    }

    const space = await this.prisma.space.findUnique({ where: { id: dto.spaceId } });
    if (!space) throw new NotFoundException(`Space ${dto.spaceId} not found`);

    // Two time ranges overlap when the existing one starts before the new one ends
    // AND the existing one ends after the new one starts.
    const conflict = await this.prisma.booking.findFirst({
      where: {
        spaceId: dto.spaceId,
        date,
        status: 'CONFIRMED',
        startTime: { lt: dto.endTime },
        endTime: { gt: dto.startTime },
      },
    });

    if (conflict) {
      throw new ConflictException('This space is already booked for that time');
    }

    return this.prisma.booking.create({
      data: { userId, spaceId: dto.spaceId, date, startTime: dto.startTime, endTime: dto.endTime },
      include: { space: true },
    });
  }

  findMine(userId: number) {
    return this.prisma.booking.findMany({
      where: { userId },
      include: { space: true },
      orderBy: [{ date: 'asc' }, { startTime: 'asc' }],
    });
  }

  // librarian view: every booking, optionally for one day (?date=2026-12-10)
  findAll(day?: string) {
    return this.prisma.booking.findMany({
      where: day ? { date: this.parseDate(day) } : {},
      include: {
        space: true,
        user: { select: { id: true, name: true, email: true } },
      },
      orderBy: [{ date: 'asc' }, { startTime: 'asc' }],
    });
  }

  // a patron can cancel their own booking; a librarian can cancel any
  async cancel(id: number, userId: number, role: string) {
    const booking = await this.prisma.booking.findUnique({ where: { id } });
    if (!booking) throw new NotFoundException(`Booking ${id} not found`);

    if (role !== 'LIBRARIAN' && booking.userId !== userId) {
      throw new ForbiddenException('You can only cancel your own bookings');
    }
    if (booking.status === 'CANCELLED') {
      throw new ConflictException('This booking is already cancelled');
    }

    return this.prisma.booking.update({ where: { id }, data: { status: 'CANCELLED' } });
  }

  // "2026-12-10" -> a Date, rejecting impossible dates like 2026-02-31
  private parseDate(value: string): Date {
    const date = new Date(`${value}T00:00:00.000Z`);
    if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== value) {
      throw new BadRequestException('date must be a real date in the format YYYY-MM-DD');
    }
    return date;
  }
}