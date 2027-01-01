import api from './client';
import {
  ApiResponse,
  PageResponse,
  Book,
  BookCopy,
  Category,
  Author,
  Publisher,
  Member,
  BookIssue,
  BookReturn,
  Renewal,
  Reservation,
  Fine,
  FinePayment,
  AdminDashboardStats,
  LibrarianStats,
  MemberDashboardStats,
  Notification,
  LibrarySetting,
} from '../types';

export const authApi = {
  login: (data: any) => api.post<ApiResponse<any>>('/auth/login', data),
  register: (data: any) => api.post<ApiResponse<any>>('/auth/register', data),
  forgotPassword: (email: string) => api.post<ApiResponse<string>>('/auth/forgot-password', { email }),
  resetPassword: (data: any) => api.post<ApiResponse<void>>('/auth/reset-password', data),
  updateProfile: (data: any) => api.put<ApiResponse<any>>('/auth/profile', data),
};

export const bookApi = {
  getBooks: (params?: any) => api.get<ApiResponse<PageResponse<Book>>>('/books', { params }),
  getBookById: (id: number) => api.get<ApiResponse<Book>>(`/books/${id}`),
  getBookByIsbn: (isbn: string) => api.get<ApiResponse<Book>>(`/books/isbn/${isbn}`),
  createBook: (data: any) => api.post<ApiResponse<Book>>('/books', data),
  updateBook: (id: number, data: any) => api.put<ApiResponse<Book>>(`/books/${id}`, data),
  deleteBook: (id: number) => api.delete<ApiResponse<void>>(`/books/${id}`),
};

export const copyApi = {
  searchCopies: (params?: any) => api.get<ApiResponse<PageResponse<BookCopy>>>('/copies', { params }),
  getCopiesByBook: (bookId: number) => api.get<ApiResponse<BookCopy[]>>(`/copies/book/${bookId}`),
  getCopyById: (id: number) => api.get<ApiResponse<BookCopy>>(`/copies/${id}`),
  getCopyByAccession: (accessionNumber: string) => api.get<ApiResponse<BookCopy>>(`/copies/accession/${accessionNumber}`),
  createCopy: (data: any) => api.post<ApiResponse<BookCopy>>('/copies', data),
  updateCopy: (id: number, data: any) => api.put<ApiResponse<BookCopy>>(`/copies/${id}`, data),
  deleteCopy: (id: number) => api.delete<ApiResponse<void>>(`/copies/${id}`),
};

export const categoryApi = {
  getAll: () => api.get<ApiResponse<Category[]>>('/categories'),
  search: (params?: any) => api.get<ApiResponse<PageResponse<Category>>>('/categories/search', { params }),
  getById: (id: number) => api.get<ApiResponse<Category>>(`/categories/${id}`),
  create: (data: any) => api.post<ApiResponse<Category>>('/categories', data),
  update: (id: number, data: any) => api.put<ApiResponse<Category>>(`/categories/${id}`, data),
  delete: (id: number) => api.delete<ApiResponse<void>>(`/categories/${id}`),
};

export const authorApi = {
  getAll: () => api.get<ApiResponse<Author[]>>('/authors'),
  search: (params?: any) => api.get<ApiResponse<PageResponse<Author>>>('/authors/search', { params }),
  create: (data: any) => api.post<ApiResponse<Author>>('/authors', data),
  update: (id: number, data: any) => api.put<ApiResponse<Author>>(`/authors/${id}`, data),
  delete: (id: number) => api.delete<ApiResponse<void>>(`/authors/${id}`),
};

export const publisherApi = {
  getAll: () => api.get<ApiResponse<Publisher[]>>('/publishers'),
  search: (params?: any) => api.get<ApiResponse<PageResponse<Publisher>>>('/publishers/search', { params }),
  create: (data: any) => api.post<ApiResponse<Publisher>>('/publishers', data),
  update: (id: number, data: any) => api.put<ApiResponse<Publisher>>(`/publishers/${id}`, data),
  delete: (id: number) => api.delete<ApiResponse<void>>(`/publishers/${id}`),
};

export const memberApi = {
  getMembers: (params?: any) => api.get<ApiResponse<PageResponse<Member>>>('/members', { params }),
  getMemberById: (id: number) => api.get<ApiResponse<Member>>(`/members/${id}`),
  getMemberHistory: (id: number) => api.get<ApiResponse<any>>(`/members/${id}/history`),
  getMyHistory: () => api.get<ApiResponse<any>>('/members/me/history'),
  createMember: (data: any) => api.post<ApiResponse<Member>>('/members', data),
  updateMember: (id: number, data: any) => api.put<ApiResponse<Member>>(`/members/${id}`, data),
  changeStatus: (id: number, status: string) => api.patch<ApiResponse<Member>>(`/members/${id}/status`, null, { params: { status } }),
};

export const circulationApi = {
  issueBook: (data: any) => api.post<ApiResponse<BookIssue>>('/circulation/issue', data),
  returnBook: (data: any) => api.post<ApiResponse<BookReturn>>('/circulation/return', data),
  requestRenewal: (data: any) => api.post<ApiResponse<Renewal>>('/circulation/renew', data),
  processRenewal: (id: number, approve: boolean, remarks?: string) =>
    api.put<ApiResponse<Renewal>>(`/circulation/renewals/${id}/process`, null, { params: { approve, remarks } }),
  searchIssues: (params?: any) => api.get<ApiResponse<PageResponse<BookIssue>>>('/circulation/issues', { params }),
  getIssueById: (id: number) => api.get<ApiResponse<BookIssue>>(`/circulation/issues/${id}`),
  getRenewals: (params?: any) => api.get<ApiResponse<PageResponse<Renewal>>>('/circulation/renewals', { params }),
};

export const reservationApi = {
  reserveBook: (data: any) => api.post<ApiResponse<Reservation>>('/reservations', data),
  searchReservations: (params?: any) => api.get<ApiResponse<PageResponse<Reservation>>>('/reservations', { params }),
  getMyReservations: () => api.get<ApiResponse<Reservation[]>>('/reservations/my'),
  updateStatus: (id: number, status: string, notes?: string) =>
    api.put<ApiResponse<Reservation>>(`/reservations/${id}/status`, null, { params: { status, notes } }),
  cancelReservation: (id: number) => api.delete<ApiResponse<void>>(`/reservations/${id}`),
};

export const fineApi = {
  searchFines: (params?: any) => api.get<ApiResponse<PageResponse<Fine>>>('/fines', { params }),
  getMyFines: () => api.get<ApiResponse<Fine[]>>('/fines/my'),
  getFineById: (id: number) => api.get<ApiResponse<Fine>>(`/fines/${id}`),
  recordPayment: (data: any) => api.post<ApiResponse<FinePayment>>('/fines/payments', data),
  requestPayment: (id: number) => api.post<ApiResponse<void>>(`/fines/${id}/request-payment`),
  waiveFine: (id: number, data: { reason: string }) => api.post<ApiResponse<Fine>>(`/fines/${id}/waive`, data),
  getFinePayments: (id: number) => api.get<ApiResponse<FinePayment[]>>(`/fines/${id}/payments`),
};

export const dashboardApi = {
  getAdminStats: () => api.get<ApiResponse<AdminDashboardStats>>('/dashboard/admin'),
  getLibrarianStats: () => api.get<ApiResponse<LibrarianStats>>('/dashboard/librarian'),
  getMemberStats: () => api.get<ApiResponse<MemberDashboardStats>>('/dashboard/member'),
};

export const reportApi = {
  exportInventoryCsv: () => api.get('/reports/inventory/csv', { responseType: 'blob' }),
  exportCirculationCsv: () => api.get('/reports/circulation/csv', { responseType: 'blob' }),
  exportOverdueCsv: () => api.get('/reports/overdue/csv', { responseType: 'blob' }),
  exportFinesCsv: () => api.get('/reports/fines/csv', { responseType: 'blob' }),
};

export const notificationApi = {
  getNotifications: (params?: any) => api.get<ApiResponse<PageResponse<Notification>>>('/notifications', { params }),
  getUnread: () => api.get<ApiResponse<Notification[]>>('/notifications/unread'),
  getUnreadCount: () => api.get<ApiResponse<number>>('/notifications/unread-count'),
  markAsRead: (id: number) => api.put<ApiResponse<void>>(`/notifications/${id}/read`),
  markAllRead: () => api.put<ApiResponse<void>>('/notifications/mark-all-read'),
};

export const settingApi = {
  getAll: () => api.get<ApiResponse<LibrarySetting[]>>('/settings'),
  update: (key: string, value: string) => api.put<ApiResponse<LibrarySetting>>(`/settings/${key}`, null, { params: { value } }),
};
