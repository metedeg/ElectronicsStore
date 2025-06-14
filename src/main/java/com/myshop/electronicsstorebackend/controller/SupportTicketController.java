package com.myshop.electronicsstorebackend.controller;
import com.myshop.electronicsstorebackend.dto.ApiResponse;
import com.myshop.electronicsstorebackend.dto.SupportTicketReplyResponse;
import com.myshop.electronicsstorebackend.dto.SupportTicketRequest;
import com.myshop.electronicsstorebackend.dto.SupportTicketResponse;
import com.myshop.electronicsstorebackend.service.ISupportTicketService;
import com.myshop.electronicsstorebackend.util.ResponseUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.security.Principal;
import java.util.List;
@RestController
@RequestMapping("/api/support-tickets")
@RequiredArgsConstructor
public class SupportTicketController {
    private final ISupportTicketService supportTicketService;
    @PreAuthorize("hasRole('USER')")
    @PostMapping
    public ResponseEntity<ApiResponse<SupportTicketResponse>> createTicket(
            @RequestBody SupportTicketRequest request,
            Principal principal) {
        SupportTicketResponse ticket = supportTicketService.createTicket(principal.getName(), request);
        return ResponseUtil.created("Support ticket created successfully", ticket);
    }
    @PreAuthorize("hasRole('USER')")
    @GetMapping
    public ResponseEntity<ApiResponse<List<SupportTicketResponse>>> getUserTickets(Principal principal) {
        List<SupportTicketResponse> tickets = supportTicketService.getUserTickets(principal.getName());
        return ResponseUtil.success("Support tickets retrieved successfully", tickets);
    }
    @PreAuthorize("hasRole('ADMIN')")
    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<String>> deleteTicket(@PathVariable Long id) {
        supportTicketService.deleteTicket(id);
        return ResponseUtil.success("Support ticket deleted successfully", "Ticket deleted");
    }
    @PreAuthorize("hasRole('USER')")
    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<SupportTicketResponse>> updateTicket(
            @PathVariable Long id,
            @RequestBody SupportTicketRequest request,
            Principal principal) {
        SupportTicketResponse updated = supportTicketService.updateTicket(id, request, principal.getName());
        return ResponseUtil.success("Support ticket updated successfully", updated);
    }
    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping("/{id}/reply")
    public ResponseEntity<ApiResponse<String>> respondToTicket(
            @PathVariable Long id,
            @RequestParam String message,
            Principal principal) {
        supportTicketService.respondToTicket(id, message, principal.getName());
        return ResponseUtil.success("Response sent successfully", "Response sent");
    }
    @PreAuthorize("hasRole('USER') or hasRole('ADMIN')")
    @GetMapping("/{id}/replies")
    public ResponseEntity<ApiResponse<List<SupportTicketReplyResponse>>> getRepliesForTicket(@PathVariable Long id) {
        List<SupportTicketReplyResponse> replies = supportTicketService.getRepliesForTicket(id);
        return ResponseUtil.success("Replies retrieved successfully", replies);
    }
}
