package com.myshop.electronicsstorebackend.repository;
import com.myshop.electronicsstorebackend.entity.SupportTicket;
import com.myshop.electronicsstorebackend.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;
@Repository
public interface SupportTicketRepository extends JpaRepository<SupportTicket, Long> {
    List<SupportTicket> findByUser(User user);
    @Modifying
    @Transactional
    @Query("DELETE FROM SupportTicketReply r WHERE r.ticket.id = :ticketId")
    void deleteRepliesByTicketId(@Param("ticketId") Long ticketId);
    @Modifying
    @Transactional
    @Query("DELETE FROM SupportTicket t WHERE t.id = :ticketId")
    void deleteTicketById(@Param("ticketId") Long ticketId);
}
