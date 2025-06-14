package com.myshop.electronicsstorebackend.service;
import com.myshop.electronicsstorebackend.dto.SupportTicketReplyResponse;
import com.myshop.electronicsstorebackend.dto.SupportTicketRequest;
import com.myshop.electronicsstorebackend.dto.SupportTicketResponse;
import com.myshop.electronicsstorebackend.entity.SupportTicket;
import com.myshop.electronicsstorebackend.entity.SupportTicketReply;
import com.myshop.electronicsstorebackend.entity.User;
import com.myshop.electronicsstorebackend.repository.SupportTicketReplyRepository;
import com.myshop.electronicsstorebackend.repository.SupportTicketRepository;
import com.myshop.electronicsstorebackend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
@Service
@RequiredArgsConstructor
public class SupportTicketServiceImpl implements ISupportTicketService {
    private final SupportTicketRepository supportTicketRepository;
    private final SupportTicketReplyRepository replyRepository;
    private final UserRepository userRepository;
    private final INotificationService notificationService;
    @Override
    @Transactional
    public SupportTicketResponse createTicket(String userEmail, SupportTicketRequest request) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));
        SupportTicket ticket = SupportTicket.builder()
                .user(user)
                .subject(request.subject())
                .message(request.description())
                .priority(request.priority())
                .status("OPEN")
                .createdAt(LocalDateTime.now())
                .build();
        SupportTicket savedTicket = supportTicketRepository.save(ticket);
        return mapToDto(savedTicket);
    }
    @Override
    public List<SupportTicketResponse> getUserTickets(String userEmail) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));
        return supportTicketRepository.findByUser(user).stream()
                .map(this::mapToDto)
                .toList();
    }
    @Override
    @Transactional
    public void deleteTicket(Long id) {
        try {
            if (!supportTicketRepository.existsById(id)) {
                throw new RuntimeException("Ticket not found");
            }
            System.out.println("Attempting to delete ticket ID: " + id);
            replyRepository.deleteByTicketId(id);
            System.out.println("Deleted all replies for ticket ID: " + id);
            supportTicketRepository.deleteTicketById(id);
            System.out.println("Successfully deleted ticket ID: " + id);
        } catch (Exception e) {
            System.err.println("Error deleting ticket ID " + id + ": " + e.getMessage());
            e.printStackTrace();
            throw new RuntimeException("Failed to delete support ticket: " + e.getMessage(), e);
        }
    }
    @Override
    @Transactional
    public SupportTicketResponse updateTicket(Long id, SupportTicketRequest request, String userEmail) {
        SupportTicket ticket = supportTicketRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Ticket not found"));
        if (!ticket.getUser().getEmail().equals(userEmail)) {
            throw new RuntimeException("You can only update your own ticket");
        }
        ticket.setSubject(request.subject());
        ticket.setMessage(request.description());
        ticket.setPriority(request.priority());
        SupportTicket updated = supportTicketRepository.save(ticket);
        return mapToDto(updated);
    }
    @Override
    public List<SupportTicketReplyResponse> getRepliesForTicket(Long ticketId) {
        SupportTicket ticket = supportTicketRepository.findById(ticketId)
                .orElseThrow(() -> new RuntimeException("Ticket not found"));
        return replyRepository.findByTicket(ticket).stream()
                .map(reply -> new SupportTicketReplyResponse(
                        reply.getId(),
                        reply.getAdmin().getEmail(),
                        reply.getMessage(),
                        reply.getCreatedAt()
                ))
                .toList();
    }
    @Override
    @Transactional
    public void respondToTicket(Long ticketId, String adminMessage, String adminEmail) {
        SupportTicket ticket = supportTicketRepository.findById(ticketId)
                .orElseThrow(() -> new RuntimeException("Ticket not found"));
        User admin = userRepository.findByEmail(adminEmail)
                .orElseThrow(() -> new RuntimeException("Admin not found"));
        SupportTicketReply reply = SupportTicketReply.builder()
                .ticket(ticket)
                .admin(admin)
                .message(adminMessage)
                .createdAt(LocalDateTime.now())
                .build();
        replyRepository.save(reply);
        ticket.setStatus("RESPONDED");
        supportTicketRepository.save(ticket);
        notificationService.createNotification(
                ticket.getUser().getEmail(),
                "You received a response to your Support Ticket",
                "Admin responded your Support Ticket: " + ticket.getSubject(),
                ticketId
        );
    }
    @Override
    public List<SupportTicketResponse> getAllTicketsForAdmin() {
        return supportTicketRepository.findAll().stream()
                .map(this::mapToDto)
                .toList();
    }
    @Override
    public SupportTicketResponse getTicketByIdForAdmin(Long ticketId) {
        SupportTicket ticket = supportTicketRepository.findById(ticketId)
                .orElseThrow(() -> new RuntimeException("Ticket not found"));
        return mapToDto(ticket);
    }
    @Override
    @Transactional
    public void updateTicketStatusByAdmin(Long ticketId, String status) {
        SupportTicket ticket = supportTicketRepository.findById(ticketId)
                .orElseThrow(() -> new RuntimeException("Ticket not found"));
        ticket.setStatus(status);
        supportTicketRepository.save(ticket);
        if (!"OPEN".equals(status)) {
            notificationService.createNotification(
                    ticket.getUser().getEmail(),
                    "Support Ticket Status Updated",
                    "Your support ticket '" + ticket.getSubject() + "' status has been updated to: " + status,
                    ticketId
            );
        }
    }
    @Override
    public Map<String, Object> getTicketStatsForAdmin() {
        List<SupportTicket> allTickets = supportTicketRepository.findAll();
        long totalTickets = allTickets.size();
        long openTickets = allTickets.stream().filter(t -> "OPEN".equals(t.getStatus())).count();
        long respondedTickets = allTickets.stream().filter(t -> "RESPONDED".equals(t.getStatus())).count();
        long closedTickets = allTickets.stream().filter(t -> "CLOSED".equals(t.getStatus())).count();
        return Map.of(
                "totalTickets", totalTickets,
                "openTickets", openTickets,
                "respondedTickets", respondedTickets,
                "closedTickets", closedTickets
        );
    }
    private SupportTicketResponse mapToDto(SupportTicket ticket) {
        return new SupportTicketResponse(
                ticket.getId(),
                ticket.getSubject(),
                ticket.getMessage(),
                ticket.getStatus(),
                ticket.getPriority(),
                ticket.getUser().getEmail(),
                ticket.getCreatedAt()
        );
    }
}
