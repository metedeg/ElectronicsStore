package com.myshop.electronicsstorebackend.service;
import com.myshop.electronicsstorebackend.dto.SupportTicketReplyResponse;
import com.myshop.electronicsstorebackend.dto.SupportTicketRequest;
import com.myshop.electronicsstorebackend.dto.SupportTicketResponse;
import java.util.List;
import java.util.Map;
public interface ISupportTicketService {
    SupportTicketResponse createTicket(String userEmail, SupportTicketRequest request);
    List<SupportTicketResponse> getUserTickets(String userEmail);
    void deleteTicket(Long id);
    SupportTicketResponse updateTicket(Long id, SupportTicketRequest request, String userEmail);
    List<SupportTicketReplyResponse> getRepliesForTicket(Long ticketId);
    void respondToTicket(Long ticketId, String adminMessage, String adminEmail);
    List<SupportTicketResponse> getAllTicketsForAdmin();
    SupportTicketResponse getTicketByIdForAdmin(Long ticketId);
    void updateTicketStatusByAdmin(Long ticketId, String status);
    Map<String, Object> getTicketStatsForAdmin();
}
