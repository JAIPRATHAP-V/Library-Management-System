export type Role = 'ROLE_ADMIN' | 'ROLE_LIBRARIAN' | 'ROLE_MEMBER';
export type UserStatus = 'ACTIVE' | 'INACTIVE' | 'SUSPENDED';
export type BookStatus = 'AVAILABLE' | 'OUT_OF_STOCK' | 'ARCHIVED';
export type BookCondition = 'NEW' | 'GOOD' | 'FAIR' | 'POOR' | 'DAMAGED';
export type CopyStatus = 'AVAILABLE' | 'ISSUED' | 'RESERVED' | 'LOST' | 'DAMAGED' | 'UNDER_MAINTENANCE';
export type MemberType = 'STUDENT' | 'FACULTY' | 'GENERAL';
export type MemberStatus = 'ACTIVE' | 'INACTIVE' | 'SUSPENDED' | 'EXPIRED';
export type IssueStatus = 'ISSUED' | 'RETURNED' | 'OVERDUE';
export type RenewalStatus = 'PENDING' | 'APPROVED' | 'REJECTED';
export type ReservationStatus = 'PENDING' | 'APPROVED' | 'READY_FOR_PICKUP' | 'COMPLETED' | 'CANCELLED' | 'EXPIRED';
export type FineType = 'OVERDUE' | 'DAMAGE' | 'LOST' | 'OTHER';
export type FineStatus = 'PENDING' | 'PARTIALLY_PAID' | 'PAID' | 'WAIVED';
export type PaymentMethod = 'CASH' | 'CARD' | 'UPI' | 'NET_BANKING';
export type NotificationType = 'ISSUE' | 'DUE_SOON' | 'OVERDUE' | 'RETURN' | 'RESERVATION' | 'RENEWAL' | 'FINE' | 'GENERAL';

export interface User {
  id: number;
  username: string;
  email: string;
  fullName: string;
  phone?: string;
  avatarUrl?: string;
  status: UserStatus;
  roles: Role[];
}

export interface AuthState {
  user: User | null;
  token: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
  memberId?: number | null;
  memberCode?: string | null;
}

export interface Category {
  id: number;
  name: string;
  code: string;
  description?: string;
}

export interface Author {
  id: number;
  name: string;
  biography?: string;
  email?: string;
  nationality?: string;
}

export interface Publisher {
  id: number;
  name: string;
  address?: string;
  contactEmail?: string;
  phone?: string;
  website?: string;
}

export interface Book {
  id: number;
  isbn: string;
  title: string;
  publisherId?: number;
  publisherName?: string;
  categoryId?: number;
  categoryName?: string;
  categoryCode?: string;
  authors: Author[];
  publicationYear?: number;
  language?: string;
  edition?: string;
  description?: string;
  coverImage?: string;
  shelfLocation?: string;
  price?: number;
  totalCopies: number;
  availableCopies: number;
  status: BookStatus;
  createdAt: string;
  updatedAt: string;
}

export interface BookCopy {
  id: number;
  bookId: number;
  bookTitle: string;
  bookIsbn: string;
  bookCover?: string;
  accessionNumber: string;
  shelfLocation?: string;
  purchaseDate?: string;
  price?: number;
  condition: BookCondition;
  status: CopyStatus;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Member {
  id: number;
  userId: number;
  username: string;
  fullName: string;
  email: string;
  phone?: string;
  avatarUrl?: string;
  memberId: string;
  department?: string;
  courseDesignation?: string;
  memberType: MemberType;
  maxBooksAllowed: number;
  registrationDate: string;
  expiryDate: string;
  status: MemberStatus;
  activeIssuesCount: number;
  outstandingFines: number;
  createdAt: string;
}

export interface BookIssue {
  id: number;
  issueNumber: string;
  bookCopyId: number;
  accessionNumber: string;
  bookId: number;
  bookTitle: string;
  bookIsbn: string;
  bookCover?: string;
  memberId: number;
  memberCode: string;
  memberName: string;
  memberEmail: string;
  issuedByUserId: number;
  issuedByUserName: string;
  issueDate: string;
  dueDate: string;
  returnDate?: string;
  status: IssueStatus;
  renewalCount: number;
  overdueDays?: number;
  calculatedFine?: number;
  notes?: string;
  createdAt: string;
}

export interface BookReturn {
  id: number;
  issueId: number;
  issueNumber: string;
  bookTitle: string;
  accessionNumber: string;
  memberName: string;
  returnReceiptNumber: string;
  returnDate: string;
  overdueDays: number;
  fineAmount: number;
  conditionOnReturn: BookCondition;
  notes?: string;
  fineId?: number;
  fineNumber?: string;
}

export interface Renewal {
  id: number;
  renewalNumber: string;
  issueId: number;
  issueNumber: string;
  bookTitle: string;
  accessionNumber: string;
  memberId: number;
  memberName: string;
  requestDate: string;
  oldDueDate: string;
  newDueDate: string;
  status: RenewalStatus;
  processedByName?: string;
  processedDate?: string;
  remarks?: string;
}

export interface Reservation {
  id: number;
  reservationNumber: string;
  bookId: number;
  bookTitle: string;
  bookIsbn: string;
  bookCover?: string;
  memberId: number;
  memberCode: string;
  memberName: string;
  reservationDate: string;
  expiryDate: string;
  queuePosition: number;
  status: ReservationStatus;
  notes?: string;
}

export interface Fine {
  id: number;
  fineNumber: string;
  memberId: number;
  memberCode: string;
  memberName: string;
  issueId?: number;
  issueNumber?: string;
  bookTitle?: string;
  fineType: FineType;
  amount: number;
  paidAmount: number;
  balanceAmount: number;
  status: FineStatus;
  waivedByName?: string;
  waivedReason?: string;
  notes?: string;
  createdAt: string;
}

export interface FinePayment {
  id: number;
  receiptNumber: string;
  fineId: number;
  fineNumber: string;
  memberId: number;
  memberName: string;
  amountPaid: number;
  remainingFineBalance: number;
  fineStatus: FineStatus;
  paymentMethod: PaymentMethod;
  transactionReference?: string;
  receivedByName: string;
  paymentDate: string;
  notes?: string;
}

export interface ChartPoint {
  label: string;
  value: number;
  secondaryValue?: number;
}

export interface AdminDashboardStats {
  totalBooks: number;
  totalBookCopies: number;
  availableBookCopies: number;
  issuedBooks: number;
  totalMembers: number;
  activeMembers: number;
  overdueBooks: number;
  pendingReservations: number;
  totalOutstandingFines: number;
  totalCollectedFines: number;
  monthlyIssuesAndReturns: ChartPoint[];
  popularCategories: ChartPoint[];
  mostBorrowedBooks: ChartPoint[];
  monthlyFineCollections: ChartPoint[];
  recentIssues: BookIssue[];
  recentReturns: BookReturn[];
  recentMembers: Member[];
  recentReservations: Reservation[];
  recentPayments: FinePayment[];
}

export interface LibrarianStats {
  todayIssues: number;
  todayReturns: number;
  activeOverdueCount: number;
  pendingReservationsCount: number;
  pendingRenewalsCount: number;
  pendingFinesAmount: number;
  urgentOverdueIssues: BookIssue[];
  pendingReservations: Reservation[];
  pendingRenewals: Renewal[];
}

export interface MemberDashboardStats {
  memberId: string;
  memberName: string;
  memberType: string;
  maxBooksAllowed: number;
  currentlyBorrowedCount: number;
  activeReservationsCount: number;
  outstandingFineBalance: number;
  currentBorrowedBooks: BookIssue[];
  activeReservations: Reservation[];
  unpaidFines: Fine[];
}

export interface Notification {
  id: number;
  title: string;
  message: string;
  type: NotificationType;
  isRead: boolean;
  readAt?: string;
  link?: string;
  createdAt: string;
}

export interface LibrarySetting {
  id: number;
  settingKey: string;
  settingValue: string;
  description?: string;
  updatedAt: string;
}

export interface PageResponse<T> {
  content: T[];
  pageNumber: number;
  pageSize: number;
  totalElements: number;
  totalPages: number;
  last: boolean;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  timestamp: string;
}
