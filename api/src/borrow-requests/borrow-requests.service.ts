import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { BorrowStatus, Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBorrowRequestDto } from './dto/create-borrow-request.dto';
import { UpdateBorrowRequestDto } from './dto/update-borrow-request.dto';
import { calculateFine } from './fine-calculator';

const LOAN_DAYS = 14;
const MS_PER_DAY = 24 * 60 * 60 * 1000;

// statuses where the patron is waiting for the book or has it
const OPEN_STATUSES: BorrowStatus[] = ['REQUESTED', 'APPROVED', 'BORROWED', 'OVERDUE'];

// which status is allowed to follow which
const ALLOWED_TRANSITIONS: Record<BorrowStatus, BorrowStatus[]> = {
  REQUESTED: ['APPROVED', 'CANCELLED'],
  APPROVED: ['BORROWED', 'CANCELLED'],
  BORROWED: ['RETURNED', 'OVERDUE'],
  OVERDUE: ['RETURNED'],
  RETURNED: [],
  CANCELLED: [],
};

@Injectable()
export class BorrowRequestsService {
  constructor(private prisma: PrismaService) {}

  // one request per book on the reading list
  async create(userId: number, dto: CreateBorrowRequestDto) {
    const books = await this.prisma.book.findMany({ where: { id: { in: dto.bookIds } } });

    if (books.length !== dto.bookIds.length) {
      const found = new Set(books.map((book) => book.id));
      const missing = dto.bookIds.filter((id) => !found.has(id));
      throw new NotFoundException(`Book(s) not found: ${missing.join(', ')}`);
    }

    // no second request for a book the patron already has open
    const alreadyOpen = await this.prisma.borrowRequest.findMany({
      where: { userId, bookId: { in: dto.bookIds }, status: { in: OPEN_STATUSES } },
      select: { bookTitle: true },
    });
    if (alreadyOpen.length > 0) {
      const titles = alreadyOpen.map((request) => request.bookTitle).join(', ');
      throw new ConflictException(`You already have an open request for: ${titles}`);
    }

    // snapshot the title and author onto the request: it is a historical record
    return this.prisma.$transaction(
      books.map((book) =>
        this.prisma.borrowRequest.create({
          data: { userId, bookId: book.id, bookTitle: book.title, bookAuthor: book.author },
        }),
      ),
    );
  }

  findMine(userId: number) {
    return this.prisma.borrowRequest.findMany({
      where: { userId },
      orderBy: { requestDate: 'desc' },
    });
  }

  // librarian view: every request, optionally filtered by status
  findAll(status?: string) {
    if (status && !Object.values(BorrowStatus).includes(status as BorrowStatus)) {
      throw new BadRequestException(
        `status must be one of: ${Object.values(BorrowStatus).join(', ')}`,
      );
    }

    return this.prisma.borrowRequest.findMany({
      where: status ? { status: status as BorrowStatus } : {},
      include: { user: { select: { id: true, name: true, email: true } } },
      orderBy: { requestDate: 'desc' },
    });
  }

  async updateStatus(id: number, dto: UpdateBorrowRequestDto) {
    const request = await this.prisma.borrowRequest.findUnique({ where: { id } });
    if (!request) throw new NotFoundException(`Borrow request ${id} not found`);

    if (!ALLOWED_TRANSITIONS[request.status].includes(dto.status)) {
      throw new ConflictException(`A ${request.status} request cannot be changed to ${dto.status}`);
    }

    const now = new Date();
    const data: Prisma.BorrowRequestUpdateInput = { status: dto.status };

    // everything below succeeds together or not at all
    return this.prisma.$transaction(async (tx) => {
      if (dto.status === 'APPROVED') {
        // "is a copy free?" and "take it" happen in ONE step, so two librarians
        // can never both grab the last copy
        const taken = await tx.book.updateMany({
          where: { id: request.bookId, availableCopies: { gt: 0 } },
          data: { availableCopies: { decrement: 1 } },
        });
        if (taken.count === 0) {
          throw new ConflictException('No copies of this book are available right now');
        }
      }

      if (dto.status === 'BORROWED') {
        data.dueDate = new Date(now.getTime() + LOAN_DAYS * MS_PER_DAY);
      }

      if (dto.status === 'RETURNED') {
        data.returnDate = now;
        // never trust a fine from the client: work it out from the stored due date
        data.fineAmount = request.dueDate ? calculateFine(request.dueDate, now) : 0;
      }

      // a reserved copy goes back on the shelf when the book is returned,
      // or when an approved request is cancelled
      const copyComesBack =
        dto.status === 'RETURNED' ||
        (dto.status === 'CANCELLED' && request.status === 'APPROVED');
      if (copyComesBack) {
        await tx.book.update({
          where: { id: request.bookId },
          data: { availableCopies: { increment: 1 } },
        });
      }

      return tx.borrowRequest.update({ where: { id }, data });
    });
  }
}
