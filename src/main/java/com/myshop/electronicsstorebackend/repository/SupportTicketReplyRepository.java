package com.myshop.electronicsstorebackend.repository;
import com.myshop.electronicsstorebackend.entity.SupportTicket;
import com.myshop.electronicsstorebackend.entity.SupportTicketReply;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;
@Repository
public interface SupportTicketReplyRepository extends JpaRepository<SupportTicketReply, Long> {
    List<SupportTicketReply> findByTicket(SupportTicket ticket);
    @Modifying
    @Transactional
    @Query("DELETE FROM SupportTicketReply r WHERE r.ticket.id = :ticketId")
    void deleteByTicketId(@Param("ticketId") Long ticketId);
}
