package com.homebase.service;

import com.homebase.dto.ChatMessageDto;
import com.homebase.dto.ConversationDto;
import com.homebase.model.*;
import com.homebase.repository.*;
import com.homebase.websocket.RentWiseWebSocketSessionRegistry;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.OffsetDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class ChatService {

    private final ConversationRepository conversationRepository;
    private final ChatMessageRepository chatMessageRepository;
    private final ListingRepository listingRepository;
    private final UserRepository userRepository;
    private final PartnerMembershipRepository partnerMembershipRepository;
    private final RentWiseWebSocketSessionRegistry sessionRegistry;

    @Transactional
    public ConversationDto getOrCreateConversation(Long listingId, Long renterId) {
        Listing listing = listingRepository.findById(listingId)
                .orElseThrow(() -> new EntityNotFoundException("Listing not found: " + listingId));

        User renter = userRepository.findById(renterId)
                .orElseThrow(() -> new EntityNotFoundException("Renter not found: " + renterId));

        Optional<Conversation> existing = conversationRepository.findByListingIdAndRenterId(listingId, renterId);
        if (existing.isPresent()) {
            return toConversationDto(existing.get());
        }

        String convId = "conv-l" + listingId + "-r" + renterId;
        Conversation conv = Conversation.builder()
                .id(convId)
                .listing(listing)
                .renter(renter)
                .partnerOrganization(listing.getPartnerOrganization())
                .title(listing.getTitle())
                .lastMessageAt(OffsetDateTime.now())
                .build();

        conv = conversationRepository.save(conv);
        return toConversationDto(conv);
    }

    @Transactional
    public ChatMessageDto saveAndBroadcastMessage(String convId, Long senderId, String messageText) {
        Conversation conv = conversationRepository.findById(convId)
                .orElseThrow(() -> new EntityNotFoundException("Conversation not found: " + convId));

        User sender = userRepository.findById(senderId)
                .orElseThrow(() -> new EntityNotFoundException("User not found: " + senderId));

        assertParticipant(conv, sender);

        String role = determineSenderRole(sender, conv);

        ChatMessage msg = ChatMessage.builder()
                .conversation(conv)
                .sender(sender)
                .senderRole(role)
                .messageText(messageText)
                .isRead(false)
                .build();

        msg = chatMessageRepository.save(msg);
        conv.setLastMessageAt(OffsetDateTime.now());
        conversationRepository.save(conv);

        ChatMessageDto dto = toMessageDto(msg);

        // Build WebSocket Event
        Map<String, Object> event = Map.of(
                "type", "EVT_CHAT_MESSAGE",
                "payload", dto
        );

        // Broadcast to Renter
        sessionRegistry.sendToUser(conv.getRenter().getId(), event);

        // Broadcast to Partner Org members (all active memberships + owner)
        if (conv.getPartnerOrganization() != null) {
            PartnerOrganization org = conv.getPartnerOrganization();
            Set<Long> recipientIds = new LinkedHashSet<>();
            if (org.getCreatedByUser() != null) {
                recipientIds.add(org.getCreatedByUser().getId());
            }
            partnerMembershipRepository.findByOrganizationIdAndIsActiveTrue(org.getId())
                    .stream()
                    .map(PartnerMembership::getUser)
                    .filter(Objects::nonNull)
                    .map(User::getId)
                    .forEach(recipientIds::add);
            recipientIds.forEach(recipientId -> sessionRegistry.sendToUser(recipientId, event));
        }

        return dto;
    }

    @Transactional(readOnly = true)
    public List<ConversationDto> getConversationsForUser(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new EntityNotFoundException("User not found: " + userId));

        // Renter conversations
        List<Conversation> convs = conversationRepository.findByRenterIdOrderByLastMessageAtDesc(userId);
        Set<String> seen = new HashSet<>();
        List<ConversationDto> results = new ArrayList<>();

        for (Conversation c : convs) {
            if (seen.add(c.getId())) {
                results.add(toConversationDto(c));
            }
        }

        // Partner conversations
        List<PartnerMembership> memberships = partnerMembershipRepository.findByUserIdAndIsActiveTrue(userId);
        if (!memberships.isEmpty()) {
            Long orgId = memberships.get(0).getOrganization().getId();
            List<Conversation> partnerConvs = conversationRepository.findByPartnerOrganizationIdOrderByLastMessageAtDesc(orgId);
            for (Conversation c : partnerConvs) {
                if (seen.add(c.getId())) {
                    results.add(toConversationDto(c));
                }
            }
        }

        return results;
    }

    @Transactional(readOnly = true)
    public List<ChatMessageDto> getMessages(String conversationId, Long userId) {
        Conversation conv = conversationRepository.findById(conversationId)
                .orElseThrow(() -> new EntityNotFoundException("Conversation not found: " + conversationId));
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new EntityNotFoundException("User not found: " + userId));
        assertParticipant(conv, user);

        return chatMessageRepository.findByConversationIdOrderByCreatedAtAsc(conversationId)
                .stream()
                .map(this::toMessageDto)
                .collect(Collectors.toList());
    }

    @Transactional
    public void markAsRead(String conversationId, Long userId) {
        Conversation conv = conversationRepository.findById(conversationId)
                .orElseThrow(() -> new EntityNotFoundException("Conversation not found: " + conversationId));
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new EntityNotFoundException("User not found: " + userId));
        assertParticipant(conv, user);

        chatMessageRepository.markAllAsRead(conversationId, userId);
    }

    private void assertParticipant(Conversation conv, User user) {
        if (conv.getRenter() != null && conv.getRenter().getId().equals(user.getId())) {
            return;
        }
        if (user.getRoles().contains("ROLE_ADMIN")
                || user.getRoles().contains("ROLE_SUPER_ADMIN")
                || user.getRoles().contains("ROLE_SUPPORT_AGENT")) {
            return;
        }
        PartnerOrganization org = conv.getPartnerOrganization();
        if (org != null) {
            if (org.getCreatedByUser() != null && org.getCreatedByUser().getId().equals(user.getId())) {
                return;
            }
            if (partnerMembershipRepository.findByOrganizationIdAndUserIdAndIsActiveTrue(org.getId(), user.getId()).isPresent()) {
                return;
            }
        }
        throw new AccessDeniedException("You are not a participant in this conversation");
    }

    private String determineSenderRole(User sender, Conversation conv) {
        if (conv.getRenter() != null && conv.getRenter().getId().equals(sender.getId())) {
            return "RENTER";
        }
        if (sender.getRoles().contains("ROLE_ADMIN") || sender.getRoles().contains("ROLE_SUPER_ADMIN")) {
            return "ADMIN";
        }
        if (sender.getRoles().contains("ROLE_SUPPORT_AGENT")) {
            return "SUPPORT_AGENT";
        }
        return "PROPERTY_PARTNER";
    }

    public ConversationDto toConversationDto(Conversation c) {
        return new ConversationDto(
                c.getId(),
                c.getListing() != null ? c.getListing().getId() : null,
                c.getListing() != null ? c.getListing().getTitle() : c.getTitle(),
                c.getRenter().getId(),
                c.getRenter().getName(),
                c.getPartnerOrganization() != null ? c.getPartnerOrganization().getId() : null,
                c.getPartnerOrganization() != null ? c.getPartnerOrganization().getName() : null,
                c.getLastMessageAt(),
                c.getCreatedAt()
        );
    }

    public ChatMessageDto toMessageDto(ChatMessage m) {
        return new ChatMessageDto(
                m.getId(),
                m.getConversation().getId(),
                m.getSender().getId(),
                m.getSender().getName(),
                m.getSenderRole(),
                m.getMessageText(),
                m.getIsRead(),
                m.getCreatedAt()
        );
    }
}
