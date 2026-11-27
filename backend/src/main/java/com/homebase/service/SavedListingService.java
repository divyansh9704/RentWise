package com.homebase.service;

import com.homebase.dto.ListingDto;
import com.homebase.dto.SavedListingDto;
import com.homebase.model.Listing;
import com.homebase.model.SavedListing;
import com.homebase.model.User;
import com.homebase.repository.ListingRepository;
import com.homebase.repository.SavedListingRepository;
import com.homebase.repository.UserRepository;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class SavedListingService {

    private final SavedListingRepository savedListingRepository;
    private final ListingRepository listingRepository;
    private final UserRepository userRepository;
    private final ListingService listingService;

    @Transactional(readOnly = true)
    public List<SavedListingDto> getSavedForUser(String email) {
        User user = findUser(email);
        return savedListingRepository.findByUserIdWithListing(user.getId())
                .stream()
                .map(sl -> new SavedListingDto(
                        sl.getId(),
                        listingService.toDto(sl.getListing()),
                        sl.getCreatedAt()))
                .toList();
    }

    @Transactional
    public SavedListingDto save(String email, Long listingId) {
        User user = findUser(email);
        Listing listing = listingRepository.findById(listingId)
                .orElseThrow(() -> new EntityNotFoundException("Listing not found: " + listingId));

        Optional<SavedListing> existing = savedListingRepository.findByUserIdAndListingId(user.getId(), listingId);
        if (existing.isPresent()) {
            return new SavedListingDto(existing.get().getId(), listingService.toDto(existing.get().getListing()), existing.get().getCreatedAt());
        }

        SavedListing savedListing = SavedListing.builder()
                .user(user)
                .listing(listing)
                .build();

        savedListing = savedListingRepository.save(savedListing);
        java.time.OffsetDateTime savedAt = savedListing.getCreatedAt() != null ? savedListing.getCreatedAt() : java.time.OffsetDateTime.now();
        return new SavedListingDto(savedListing.getId(), listingService.toDto(listing), savedAt);
    }

    @Transactional
    public void unsave(String email, Long listingId) {
        User user = findUser(email);
        if (savedListingRepository.existsByUserIdAndListingId(user.getId(), listingId)) {
            savedListingRepository.deleteByUserIdAndListingId(user.getId(), listingId);
        }
    }

    private User findUser(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new EntityNotFoundException("User not found: " + email));
    }
}
