package com.homebase.config;

import com.homebase.model.Listing;
import com.homebase.repository.ListingRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.util.List;

@Component
@RequiredArgsConstructor
@Slf4j
public class DataSeeder implements CommandLineRunner {

    private final ListingRepository listingRepository;

    @Override
    public void run(String... args) {
        if (listingRepository.count() == 0) {
            log.info("Database is empty. Seeding initial listings across major Indian cities...");
            
            List<Listing> initialListings = List.of(
                // PUNE
                Listing.builder()
                        .title("Modern 1BHK Student Apartment near COEP")
                        .description("Fully furnished 1BHK with high speed WiFi, power backup, and study desk. 5 min walk to COEP Hostel & Shivajinagar Metro Station.")
                        .address("Shivajinagar, Pune")
                        .neighbourhood("Shivajinagar")
                        .price(new BigDecimal("12000.00"))
                        .bedrooms(1)
                        .bathrooms(new BigDecimal("1.0"))
                        .sqft(500)
                        .type(Listing.ListingType.RENTAL)
                        .latitude(new BigDecimal("18.5308"))
                        .longitude(new BigDecimal("73.8567"))
                        .source("rentiq")
                        .externalId("pune-coep-01")
                        .imageUrl("https://images.pexels.com/photos/1571460/pexels-photo-1571460.jpeg")
                        .electricityAvg(new BigDecimal("600.00"))
                        .foodAvg(new BigDecimal("3500.00"))
                        .internetAvg(new BigDecimal("500.00"))
                        .safetyScore(new BigDecimal("4.8"))
                        .amenities("[\"Wi-Fi\", \"AC\", \"Power Backup\", \"Geyser\"]")
                        .roomType("single")
                        .foodIncluded(false)
                        .internetIncluded(true)
                        .build(),

                Listing.builder()
                        .title("Spacious 2BHK in Viman Nagar near Symbiosis")
                        .description("Bright flat in premium society with 24/7 security, club house, and gym. Walking distance to Symbiosis Campus & Phoenix Mall.")
                        .address("Viman Nagar, Pune")
                        .neighbourhood("Viman Nagar")
                        .price(new BigDecimal("24000.00"))
                        .bedrooms(2)
                        .bathrooms(new BigDecimal("2.0"))
                        .sqft(950)
                        .type(Listing.ListingType.RENTAL)
                        .latitude(new BigDecimal("18.5679"))
                        .longitude(new BigDecimal("73.9143"))
                        .source("rentiq")
                        .externalId("pune-viman-02")
                        .imageUrl("https://images.pexels.com/photos/1643383/pexels-photo-1643383.jpeg")
                        .electricityAvg(new BigDecimal("1000.00"))
                        .foodAvg(new BigDecimal("4500.00"))
                        .internetAvg(new BigDecimal("600.00"))
                        .safetyScore(new BigDecimal("4.9"))
                        .amenities("[\"Wi-Fi\", \"AC\", \"Swimming Pool\", \"Gym\", \"Lift\", \"Parking\"]")
                        .roomType("flat")
                        .foodIncluded(false)
                        .internetIncluded(false)
                        .build(),

                // NOIDA
                Listing.builder()
                        .title("Jaypee Greens Pavilion Court 2BHK in Sector 128")
                        .description("Golf course facing luxury apartment with centralized AC, modular kitchen, and clubhouse.")
                        .address("Jaypee Greens, Sector 128, Noida")
                        .neighbourhood("Sector 128")
                        .price(new BigDecimal("28000.00"))
                        .bedrooms(2)
                        .bathrooms(new BigDecimal("2.0"))
                        .sqft(1150)
                        .type(Listing.ListingType.RENTAL)
                        .latitude(new BigDecimal("28.5135"))
                        .longitude(new BigDecimal("77.3712"))
                        .source("rentiq")
                        .externalId("noida-sec128-01")
                        .imageUrl("https://images.pexels.com/photos/271624/pexels-photo-271624.jpeg")
                        .electricityAvg(new BigDecimal("1200.00"))
                        .foodAvg(new BigDecimal("4500.00"))
                        .internetAvg(new BigDecimal("600.00"))
                        .safetyScore(new BigDecimal("4.7"))
                        .amenities("[\"Golf Course View\", \"Clubhouse\", \"Swimming Pool\", \"Gym\", \"24/7 Security\"]")
                        .roomType("flat")
                        .foodIncluded(false)
                        .internetIncluded(false)
                        .build(),

                // BENGALURU
                Listing.builder()
                        .title("Luxury Studio in Koramangala 4th Block")
                        .description("Modern fully furnished studio with high-speed WiFi, power backup, and modern kitchen. Walk to Sony World Signal & tech parks.")
                        .address("4th Block, Koramangala, Bengaluru")
                        .neighbourhood("Koramangala")
                        .price(new BigDecimal("18000.00"))
                        .bedrooms(1)
                        .bathrooms(new BigDecimal("1.0"))
                        .sqft(550)
                        .type(Listing.ListingType.RENTAL)
                        .latitude(new BigDecimal("12.9352"))
                        .longitude(new BigDecimal("77.6245"))
                        .source("rentiq")
                        .externalId("blr-kor-01")
                        .imageUrl("https://images.pexels.com/photos/1571460/pexels-photo-1571460.jpeg")
                        .electricityAvg(new BigDecimal("800.00"))
                        .foodAvg(new BigDecimal("4500.00"))
                        .internetAvg(new BigDecimal("600.00"))
                        .safetyScore(new BigDecimal("4.8"))
                        .amenities("[\"Wi-Fi\", \"AC\", \"Power Backup\", \"Gym\", \"CCTV\"]")
                        .roomType("single")
                        .foodIncluded(false)
                        .internetIncluded(true)
                        .build(),

                Listing.builder()
                        .title("Premium 2BHK Flat in Indiranagar 100ft Road")
                        .description("Spacious 2BHK near metro station, 100ft Road cafes, and shopping. Gated society with 24/7 security & covered parking.")
                        .address("100 Feet Rd, Indiranagar, Bengaluru")
                        .neighbourhood("Indiranagar")
                        .price(new BigDecimal("32000.00"))
                        .bedrooms(2)
                        .bathrooms(new BigDecimal("2.0"))
                        .sqft(1100)
                        .type(Listing.ListingType.RENTAL)
                        .latitude(new BigDecimal("12.9784"))
                        .longitude(new BigDecimal("77.6408"))
                        .source("rentiq")
                        .externalId("blr-ind-02")
                        .imageUrl("https://images.pexels.com/photos/1643383/pexels-photo-1643383.jpeg")
                        .electricityAvg(new BigDecimal("1200.00"))
                        .foodAvg(new BigDecimal("5000.00"))
                        .internetAvg(new BigDecimal("700.00"))
                        .safetyScore(new BigDecimal("4.9"))
                        .amenities("[\"Wi-Fi\", \"AC\", \"Security\", \"Lift\", \"Parking\"]")
                        .roomType("flat")
                        .foodIncluded(false)
                        .internetIncluded(false)
                        .build(),

                // MUMBAI
                Listing.builder()
                        .title("Cozy 1RK Studio in Andheri West near Metro")
                        .description("Compact and vibrant 1RK close to DN Nagar Metro Station and Lokhandwala market. Semi-furnished with AC.")
                        .address("Lokhandwala, Andheri West, Mumbai")
                        .neighbourhood("Andheri West")
                        .price(new BigDecimal("22000.00"))
                        .bedrooms(1)
                        .bathrooms(new BigDecimal("1.0"))
                        .sqft(350)
                        .type(Listing.ListingType.RENTAL)
                        .latitude(new BigDecimal("19.1363"))
                        .longitude(new BigDecimal("72.8277"))
                        .source("rentiq")
                        .externalId("mum-and-01")
                        .imageUrl("https://images.pexels.com/photos/276724/pexels-photo-276724.jpeg")
                        .electricityAvg(new BigDecimal("1000.00"))
                        .foodAvg(new BigDecimal("4500.00"))
                        .internetAvg(new BigDecimal("500.00"))
                        .safetyScore(new BigDecimal("4.5"))
                        .amenities("[\"AC\", \"Wi-Fi\", \"Gas Pipeline\", \"Security\"]")
                        .roomType("single")
                        .foodIncluded(false)
                        .internetIncluded(false)
                        .build(),

                // DELHI / GURGAON
                Listing.builder()
                        .title("Heritage 1BHK Flat in Hauz Khas Village")
                        .description("Stunning lake view apartment in trendy Hauz Khas Village with rooftop deck, private kitchen and artistic decor.")
                        .address("Hauz Khas Village, New Delhi")
                        .neighbourhood("Hauz Khas")
                        .price(new BigDecimal("26000.00"))
                        .bedrooms(1)
                        .bathrooms(new BigDecimal("1.0"))
                        .sqft(650)
                        .type(Listing.ListingType.RENTAL)
                        .latitude(new BigDecimal("28.5494"))
                        .longitude(new BigDecimal("77.2001"))
                        .source("rentiq")
                        .externalId("del-hkv-01")
                        .imageUrl("https://images.pexels.com/photos/2635038/pexels-photo-2635038.jpeg")
                        .electricityAvg(new BigDecimal("1100.00"))
                        .foodAvg(new BigDecimal("4500.00"))
                        .internetAvg(new BigDecimal("600.00"))
                        .safetyScore(new BigDecimal("4.6"))
                        .amenities("[\"Lake View\", \"Rooftop\", \"AC\", \"Wi-Fi\", \"Fully Furnished\"]")
                        .roomType("single")
                        .foodIncluded(false)
                        .internetIncluded(true)
                        .build(),

                // HYDERABAD
                Listing.builder()
                        .title("Smart 2BHK Flat in Hitec City Mindspace")
                        .description("Next to Raheja Mindspace and Cyber Towers. Smart automation, high ceiling, modular kitchen and high-speed elevator.")
                        .address("Hitec City, Hyderabad")
                        .neighbourhood("Hitec City")
                        .price(new BigDecimal("28000.00"))
                        .bedrooms(2)
                        .bathrooms(new BigDecimal("2.0"))
                        .sqft(1200)
                        .type(Listing.ListingType.RENTAL)
                        .latitude(new BigDecimal("17.4435"))
                        .longitude(new BigDecimal("78.3772"))
                        .source("rentiq")
                        .externalId("hyd-htc-01")
                        .imageUrl("https://images.pexels.com/photos/2082087/pexels-photo-2082087.jpeg")
                        .electricityAvg(new BigDecimal("1000.00"))
                        .foodAvg(new BigDecimal("4500.00"))
                        .internetAvg(new BigDecimal("600.00"))
                        .safetyScore(new BigDecimal("4.8"))
                        .amenities("[\"Walk to Cyber Towers\", \"AC\", \"Power Backup\", \"Security\", \"Gym\"]")
                        .roomType("flat")
                        .foodIncluded(false)
                        .internetIncluded(false)
                        .build()
            );

            listingRepository.saveAll(initialListings);
            log.info("Successfully seeded {} listings across India.", initialListings.size());
        }
    }
}