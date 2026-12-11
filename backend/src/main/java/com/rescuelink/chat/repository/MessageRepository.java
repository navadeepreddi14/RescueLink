package com.rescuelink.chat.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import com.rescuelink.chat.entity.Message;

public interface MessageRepository
        extends JpaRepository<Message, Long> {

    Optional<Message> findBySender_IdAndClientMessageId(
            Long senderId,
            String clientMessageId);

    Page<Message> findByAssignment_IdOrderBySentAtDescIdDesc(
            Long assignmentId,
            Pageable pageable);

    long countByReceiver_IdAndReadFalse(Long receiverId);
}