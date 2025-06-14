import { SupportTicketRequest, SupportTicketResponse, SupportTicketReplyResponse, ApiResponse } from '../types';
import api from './api';
export const supportService = {
  createTicket: async (ticketData: SupportTicketRequest): Promise<SupportTicketResponse> => {
    const response = await api.post<ApiResponse<SupportTicketResponse>>('/api/support-tickets', ticketData);
    return response.data.data;
  },
  getUserTickets: async (): Promise<SupportTicketResponse[]> => {
    const response = await api.get<ApiResponse<SupportTicketResponse[]>>('/api/support-tickets');
    return response.data.data;
  },
  updateTicket: async (ticketId: number, ticketData: SupportTicketRequest): Promise<SupportTicketResponse> => {
    const response = await api.put<ApiResponse<SupportTicketResponse>>(`/api/support-tickets/${ticketId}`, ticketData);
    return response.data.data;
  },
  getTicketReplies: async (ticketId: number): Promise<SupportTicketReplyResponse[]> => {
    const response = await api.get<ApiResponse<SupportTicketReplyResponse[]>>(`/api/support-tickets/${ticketId}/replies`);
    return response.data.data;
  }
};
export default supportService;
