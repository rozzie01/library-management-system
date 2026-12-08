import { BorrowStatus } from '@prisma/client';
import { IsEnum } from 'class-validator';

// Only the status can be changed. A fineAmount sent by the client is stripped by
// ValidationPipe({ whitelist: true }): fines are always calculated on the server.
export class UpdateBorrowRequestDto {
  @IsEnum(BorrowStatus)
  status: BorrowStatus;
}
