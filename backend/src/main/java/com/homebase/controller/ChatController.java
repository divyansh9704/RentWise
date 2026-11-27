package com.homebase.controller;

import com.homebase.dto.ChatMessageDto;
import com.homebase.dto.ConversationDto;
import com.homebase.security.CustomUserDetails;
import com.homebase.service.ChatService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/chat")
@RequiredArgsConstructor
@Tag(name = "Chat", description = "Direct Renter-Partner-Support Messaging and Conversations")
public class ChatController {

    private final ChatService chatService;

    @GetMapping("/conversations")
    @Operation(summary = "Get all active conversations for the authenticated user")
    public ResponseEntity<List<ConversationDto>> getConversations(
            @AuthenticationPrincipal CustomUserDetails userDetails) {
        return ResponseEntity.ok(chatService.getConversationsForUser(userDetails.getId()));
    }

    @PostMapping("/conversations")
    @Operation(summary = "Get or create a conversation for a listing")
    public ResponseEntity<ConversationDto> getOrCreateConversation(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @RequestBody Map<String, Long> body) {
        Long listingId = body.get("listingId");
        if (listingId == null) {
            throw new IllegalArgumentException("listingId is required");
        }
        return ResponseEntity.ok(chatService.getOrCreateConversation(listingId, userDetails.getId()));
    }

    @GetMapping("/conversations/{id}/messages")
    @Operation(summary = "Get message history for a conversation")
    public ResponseEntity<List<ChatMessageDto>> getMessages(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @PathVariable String id) {
        return ResponseEntity.ok(chatService.getMessages(id, userDetails.getId()));
    }
}
