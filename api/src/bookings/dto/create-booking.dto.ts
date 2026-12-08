import { IsInt, Matches, Min } from 'class-validator';

const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/; // 24-hour HH:mm, e.g. 09:30

export class CreateBookingDto {
  @IsInt()
  @Min(1)
  spaceId: number;

  @Matches(/^\d{4}-\d{2}-\d{2}$/, { message: 'date must be in the format YYYY-MM-DD' })
  date: string;

  @Matches(TIME_PATTERN, { message: 'startTime must be in the format HH:mm (24-hour)' })
  startTime: string;

  @Matches(TIME_PATTERN, { message: 'endTime must be in the format HH:mm (24-hour)' })
  endTime: string;
}
