import { Injectable, NotFoundException } from '@nestjs/common';
import { BorrowStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { calculateFine } from './fine-calculator';
import { CreateBorrowRequestDto } from './dto/create-borrow-request.dto';
import { UpdateBorrowRequestDto } from './dto/update-borrow-request.dto';

const LOAN_DAYS = 14;
const RATE_PER_DAY = 10;

@Injectable()
export class BorrowRequestsService {
  constructor(private prisma: PrismaService) {}

  async create(userId: number, dto: CreateBorrowRequestDto) {
    const book = await this.prisma.book.findUnique({ where: { id: dto.bookId } });
    if (!book) throw new NotFoundException('Book not found');

    // Snapshot title/author so history survives later catalog edits.
    return this.prisma.borrowRequest.create({
      data: {
        userId,
        bookId: book.id,
        bookTitle: book.title,
        bookAuthor: book.author,
      },
    });
  }

  findAll(status?: BorrowStatus) {
    return this.prisma.borrowRequest.findMany({
      where: status ? { status } : undefined,
      orderBy: { requestDate: 'desc' },
    });
  }

  async updateStatus(id: number, dto: UpdateBorrowRequestDto) {
    const existing = await this.prisma.borrowRequest.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Borrow request not found');

    const now = new Date();
    const data: {
      status: BorrowStatus;
      dueDate?: Date;
      returnDate?: Date;
      fineAmount?: number;
    } = { status: dto.status };

    if (dto.status === BorrowStatus.BORROWED && !existing.dueDate) {
      data.dueDate = new Date(now.getTime() + LOAN_DAYS * 24 * 60 * 60 * 1000);
    }

    if (dto.status === BorrowStatus.RETURNED) {
      // Fine is computed on the server from the stored dueDate, never from the client.
      const dueDate = existing.dueDate ?? now;
      data.returnDate = now;
      data.fineAmount = calculateFine(dueDate, now, RATE_PER_DAY);
    }

    return this.prisma.borrowRequest.update({ where: { id }, data });
  }
}
