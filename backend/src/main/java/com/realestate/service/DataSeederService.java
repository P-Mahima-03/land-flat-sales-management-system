package com.realestate.service;

import com.realestate.entity.*;
import com.realestate.enums.*;
import com.realestate.repository.*;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class DataSeederService implements CommandLineRunner {

    private static final Logger logger = LoggerFactory.getLogger(DataSeederService.class);

    private final UserRepository userRepository;
    private final PropertyRepository propertyRepository;
    private final BookingRepository bookingRepository;
    private final PropertyVisitRepository visitRepository;
    private final RegistrationTrackingRepository registrationRepository;
    private final RegistrationStageHistoryRepository stageHistoryRepository;
    private final NotificationRepository notificationRepository;
    private final PasswordEncoder passwordEncoder;

    public DataSeederService(UserRepository userRepository,
                             PropertyRepository propertyRepository,
                             BookingRepository bookingRepository,
                             PropertyVisitRepository visitRepository,
                             RegistrationTrackingRepository registrationRepository,
                             RegistrationStageHistoryRepository stageHistoryRepository,
                             NotificationRepository notificationRepository,
                             PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.propertyRepository = propertyRepository;
        this.bookingRepository = bookingRepository;
        this.visitRepository = visitRepository;
        this.registrationRepository = registrationRepository;
        this.stageHistoryRepository = stageHistoryRepository;
        this.notificationRepository = notificationRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    @Transactional
    public void run(String... args) {
        if (userRepository.count() > 0) {
            logger.info("Users already exist. Verifying location data & India-wide listings...");
            backfillAndSeedIndiaProperties();
            return;
        }

        logger.info("Seeding initial users, properties, bookings, visits, and notifications...");

        // 1. Users
        User admin = new User("admin@landflat.com", passwordEncoder.encode("Admin@123"), "Administrator", "9876543210", Role.ROLE_ADMIN);
        admin.setAddress("Headquarters, Cyber City, Hyderabad");
        userRepository.save(admin);

        User owner = new User("owner@landflat.com", passwordEncoder.encode("Owner@123"), "Rajesh Sharma", "9845012345", Role.ROLE_OWNER);
        owner.setAddress("Indiranagar, Bangalore");
        userRepository.save(owner);

        User customer = new User("customer@landflat.com", passwordEncoder.encode("Customer@123"), "Ananya Roy", "9988776655", Role.ROLE_CUSTOMER);
        customer.setAddress("Koramangala, Bangalore");
        userRepository.save(customer);

        // 2. Initial Properties
        Property land1 = createLand1(admin, owner);
        propertyRepository.save(land1);

        Property land2 = createLand2(admin, owner);
        propertyRepository.save(land2);

        Property flat1 = createFlat1(admin, owner);
        propertyRepository.save(flat1);

        Property flat2 = createFlat2(admin, owner);
        propertyRepository.save(flat2);

        // Seed comprehensive India-wide properties
        seedPanIndiaProperties(admin, owner);

        // 3. Seeded Booking & Registration Tracking demonstration
        Booking booking = new Booking();
        booking.setBookingReference("BK-202611-1001");
        booking.setProperty(flat1);
        booking.setCustomer(customer);
        booking.setOwner(owner);
        booking.setOfferPrice(new BigDecimal("12500000"));
        booking.setTokenAmount(new BigDecimal("100000"));
        booking.setCustomerNote("Interested in prompt closing. Loan sanction letter ready.");
        booking.setOwnerNote("Offer accepted. Buyer profile verified.");
        booking.setStatus(BookingStatus.IN_PROGRESS);
        booking.setBookingDate(LocalDateTime.now().minusDays(5));
        booking.setAcceptedDate(LocalDateTime.now().minusDays(3));

        Booking savedBooking = bookingRepository.save(booking);

        RegistrationTracking tracking = new RegistrationTracking(savedBooking);
        tracking.setCurrentStage(RegistrationStage.STAGE_3_BUYER_SELLER_VERIFICATION);
        tracking.setAppointmentDate(LocalDate.now().plusDays(10));
        tracking.setSubRegistrarOffice("Sub-Registrar Office, Bommanahalli, Bangalore");
        tracking.setRegistrationNumber("REG-PENDING-2026/049");
        tracking.setNotes("Stage 1 & 2 verified. Currently verifying KYC and title deed chain.");
        tracking.setUpdatedBy(admin);
        RegistrationTracking savedTracking = registrationRepository.save(tracking);

        stageHistoryRepository.save(new RegistrationStageHistory(
                savedTracking, RegistrationStage.STAGE_1_BOOKING_CONFIRMED, "Booking token received & confirmed", owner));
        stageHistoryRepository.save(new RegistrationStageHistory(
                savedTracking, RegistrationStage.STAGE_2_INITIAL_DOC_VERIFICATION, "Encumbrance Certificate & Tax receipts verified", admin));
        stageHistoryRepository.save(new RegistrationStageHistory(
                savedTracking, RegistrationStage.STAGE_3_BUYER_SELLER_VERIFICATION, "Buyer PAN & Aadhaar details verified with property registrar", admin));

        savedBooking.setRegistrationTracking(savedTracking);
        bookingRepository.save(savedBooking);

        // 4. Seeded Visit
        PropertyVisit visit = new PropertyVisit();
        visit.setProperty(flat2);
        visit.setCustomer(customer);
        visit.setOwner(owner);
        visit.setPreferredDate(LocalDate.now().plusDays(2));
        visit.setPreferredTimeSlot("11:00 AM - 12:00 PM");
        visit.setVisitType(VisitType.ONLINE);
        visit.setMeetingLink("https://meet.google.com/abc-realestate-xyz");
        visit.setStatus(VisitStatus.ACCEPTED);
        visit.setCustomerNotes("Please provide a virtual walk-through of the balcony view and modular kitchen.");
        visit.setOwnerNotes("Confirmed. I will join via Google Meet on schedule.");
        visitRepository.save(visit);

        // 5. Initial Notifications
        notificationRepository.save(new Notification(
                customer,
                "Booking Offer Under Review",
                "Your booking offer BK-202611-1001 for Emerald Heights 3 BHK is being reviewed by the seller.",
                NotificationType.BOOKING,
                savedBooking.getId(),
                "BOOKING"
        ));
        notificationRepository.save(new Notification(
                customer,
                "Online Property Visit Confirmed",
                "Your video walk-through for Skyline Towers 2 BHK is confirmed for " + LocalDate.now().plusDays(2) + " at 11:00 AM. Link: https://meet.google.com/abc-realestate-xyz",
                NotificationType.VISIT,
                visit.getId(),
                "VISIT"
        ));
        notificationRepository.save(new Notification(
                owner,
                "Deal Progress Update",
                "Registration tracking updated to Stage 3 for Emerald Heights deal BK-202611-1001.",
                NotificationType.REGISTRATION,
                savedBooking.getId(),
                "BOOKING"
        ));
        notificationRepository.save(new Notification(
                admin,
                "Deal In Progress Monitored",
                "Emerald Heights deal BK-202611-1001 between Rajesh Sharma and Ananya Roy is active.",
                NotificationType.REGISTRATION,
                savedBooking.getId(),
                "BOOKING"
        ));

        logger.info("Database seeding completed successfully! Default test accounts:");
        logger.info("Admin: admin@landflat.com / Admin@123");
        logger.info("Owner: owner@landflat.com / Owner@123");
        logger.info("Customer: customer@landflat.com / Customer@123");
    }

    private void backfillAndSeedIndiaProperties() {
        // Backfill existing properties with city and district
        List<Property> existing = propertyRepository.findAll();
        for (Property p : existing) {
            boolean updated = false;
            if (p.getTitle().contains("Green Valley")) {
                p.setCity("Bangalore");
                p.setDistrict("Bangalore Urban");
                p.setState("Karnataka");
                p.setStatus(PropertyStatus.AVAILABLE); // Ensure Bangalore land is available
                updated = true;
            } else if (p.getTitle().contains("Golden Acres")) {
                p.setCity("Hyderabad");
                p.setDistrict("Ranga Reddy");
                p.setState("Telangana");
                p.setAddress("NH-44 Airport Corridor, Shamshabad");
                updated = true;
            } else if (p.getTitle().contains("Emerald Heights")) {
                p.setCity("Bangalore");
                p.setDistrict("Bangalore Urban");
                p.setState("Karnataka");
                updated = true;
            } else if (p.getTitle().contains("Skyline Towers")) {
                p.setCity("Hyderabad");
                p.setDistrict("Ranga Reddy");
                p.setState("Telangana");
                updated = true;
            }
            if (updated) {
                propertyRepository.save(p);
            }
        }

        // Seed additional states if not present
        if (propertyRepository.count() < 10) {
            User admin = userRepository.findByEmail("admin@landflat.com").orElse(null);
            User owner = userRepository.findByEmail("owner@landflat.com").orElse(null);
            if (admin != null && owner != null) {
                seedPanIndiaProperties(admin, owner);
                logger.info("Seeded Pan-India properties for Karnataka, Telangana, Maharashtra, Tamil Nadu, Andhra Pradesh, and Delhi NCR.");
            }
        }
    }

    private void seedPanIndiaProperties(User admin, User owner) {
        // 1. Karnataka (Bangalore Rural) - Land
        Property bangaloreLand = new Property();
        bangaloreLand.setTitle("Prestige Oasis Luxury Residential Villa Plots");
        bangaloreLand.setDescription("BDA and RERA approved luxury gated villa plots located in the high-growth North Bangalore corridor near Kempegowda International Airport. Features wide avenue plantations, underground cabling, club house, and 24x7 security.");
        bangaloreLand.setPropertyType(PropertyType.LAND);
        bangaloreLand.setPrice(new BigDecimal("6500000"));
        bangaloreLand.setLocation("Devanahalli, Bangalore");
        bangaloreLand.setCity("Bangalore");
        bangaloreLand.setDistrict("Bangalore Rural");
        bangaloreLand.setState("Karnataka");
        bangaloreLand.setAddress("Plot 42, Prestige Oasis, Airport Link Road, Devanahalli");
        bangaloreLand.setPinCode("562110");
        bangaloreLand.setStatus(PropertyStatus.AVAILABLE);
        bangaloreLand.setApprovalStatus(ApprovalStatus.APPROVED);
        bangaloreLand.setApprovedBy(admin);
        bangaloreLand.setOwner(owner);
        bangaloreLand.setFeatured(true);

        LandDetails bld = new LandDetails();
        bld.setLandArea(new BigDecimal("300"));
        bld.setAreaUnit(AreaUnit.SQ_YARDS);
        bld.setPricePerUnit(new BigDecimal("21666"));
        bld.setLandType(LandType.RESIDENTIAL);
        bld.setRoadAccessWidth("50 ft");
        bld.setRoadAccessType("Tar Road");
        bld.setFacingDirection("East");
        bld.setSurveyNumber("184/2A");
        bld.setBoundaryWall(true);
        bld.setGatedCommunity(true);
        bld.setApprovalsInfo("BDA Approved, RERA Registered: PRM/KA/RERA/1250/303");
        bangaloreLand.setLandDetails(bld);
        bangaloreLand.addImage(new PropertyImage("https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=800&auto=format&fit=crop", true, "Scenic green open plot"));
        propertyRepository.save(bangaloreLand);

        // 2. Telangana (Hyderabad) - Flat
        Property hydFlat = new Property();
        hydFlat.setTitle("My Home Bhooja 3 BHK High-Rise Residence");
        hydFlat.setDescription("Ultra-luxury high-rise 3 BHK residence in HITEC City with panoramic views of the city skyline. Central air conditioning, imported marble flooring, world-class club house with infinity swimming pool.");
        hydFlat.setPropertyType(PropertyType.FLAT);
        hydFlat.setPrice(new BigDecimal("24000000"));
        hydFlat.setLocation("HITEC City, Hyderabad");
        hydFlat.setCity("Hyderabad");
        hydFlat.setDistrict("Hyderabad");
        hydFlat.setState("Telangana");
        hydFlat.setAddress("Tower 4, 18th Floor, My Home Bhooja, Knowledge City, HITEC City");
        hydFlat.setPinCode("500081");
        hydFlat.setStatus(PropertyStatus.AVAILABLE);
        hydFlat.setApprovalStatus(ApprovalStatus.APPROVED);
        hydFlat.setApprovedBy(admin);
        hydFlat.setOwner(owner);
        hydFlat.setFeatured(true);

        FlatDetails hydFd = new FlatDetails();
        hydFd.setApartmentName("My Home Bhooja");
        hydFd.setBhk(3);
        hydFd.setBathrooms(3);
        hydFd.setTotalAreaSqFt(new BigDecimal("2400"));
        hydFd.setCarpetAreaSqFt(new BigDecimal("2080"));
        hydFd.setFloorNumber(18);
        hydFd.setTotalFloors(35);
        hydFd.setFurnishingStatus(FurnishingStatus.FULLY_FURNISHED);
        hydFd.setParking(ParkingType.COVERED);
        hydFd.setFacingDirection("North-East");
        hydFd.setBalconyCount(2);
        hydFd.setAgeOfProperty(1);
        hydFd.setMaintenanceChargesMonthly(new BigDecimal("6000"));
        hydFd.setAmenities("Clubhouse, Infinity Pool, Gymnasium, Spa, Tennis Court, 24/7 Security, High Speed Elevators, EV Charging");
        hydFlat.setFlatDetails(hydFd);
        hydFlat.addImage(new PropertyImage("https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=800&auto=format&fit=crop", true, "High-rise exterior"));
        hydFlat.addImage(new PropertyImage("https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?w=800&auto=format&fit=crop", false, "Luxury living room"));
        propertyRepository.save(hydFlat);

        // 3. Maharashtra (Mumbai) - Flat
        Property mumbaiFlat = new Property();
        mumbaiFlat.setTitle("Lodha Sea Breeze 3 BHK Premium Apartment");
        mumbaiFlat.setDescription("Spectacular sea-facing 3 BHK home in prime Bandra West. Italian marble interiors, floor-to-ceiling soundproof glass facades, private elevator foyer, and automated smart home features.");
        mumbaiFlat.setPropertyType(PropertyType.FLAT);
        mumbaiFlat.setPrice(new BigDecimal("38000000"));
        mumbaiFlat.setLocation("Bandra West, Mumbai");
        mumbaiFlat.setCity("Mumbai");
        mumbaiFlat.setDistrict("Mumbai Suburban");
        mumbaiFlat.setState("Maharashtra");
        mumbaiFlat.setAddress("Flat 1202, Lodha Sea Breeze, Carter Road, Bandra West");
        mumbaiFlat.setPinCode("400050");
        mumbaiFlat.setStatus(PropertyStatus.AVAILABLE);
        mumbaiFlat.setApprovalStatus(ApprovalStatus.APPROVED);
        mumbaiFlat.setApprovedBy(admin);
        mumbaiFlat.setOwner(owner);
        mumbaiFlat.setFeatured(true);

        FlatDetails mfd = new FlatDetails();
        mfd.setApartmentName("Lodha Sea Breeze");
        mfd.setBhk(3);
        mfd.setBathrooms(3);
        mfd.setTotalAreaSqFt(new BigDecimal("1650"));
        mfd.setCarpetAreaSqFt(new BigDecimal("1380"));
        mfd.setFloorNumber(12);
        mfd.setTotalFloors(28);
        mfd.setFurnishingStatus(FurnishingStatus.FULLY_FURNISHED);
        mfd.setParking(ParkingType.COVERED);
        mfd.setFacingDirection("West");
        mfd.setBalconyCount(2);
        mfd.setAgeOfProperty(2);
        mfd.setMaintenanceChargesMonthly(new BigDecimal("8500"));
        mfd.setAmenities("Sea View Deck, Infinity Pool, Banquet Hall, Valet Parking, Concierge Service, Gymnasium");
        mumbaiFlat.setFlatDetails(mfd);
        mumbaiFlat.addImage(new PropertyImage("https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800&auto=format&fit=crop", true, "Mumbai apartment luxury exterior"));
        propertyRepository.save(mumbaiFlat);

        // 4. Maharashtra (Pune) - Land
        Property puneLand = new Property();
        puneLand.setTitle("Godrej Meadows Gated Residential Plots");
        puneLand.setDescription("PMRDA and MahaRERA approved residential plots nestled in Hinjewadi IT hub. Perfect setting for building custom luxury villas amidst scenic hill views with clear legal titles and immediate registration.");
        puneLand.setPropertyType(PropertyType.LAND);
        puneLand.setPrice(new BigDecimal("5200000"));
        puneLand.setLocation("Hinjewadi, Pune");
        puneLand.setCity("Pune");
        puneLand.setDistrict("Pune");
        puneLand.setState("Maharashtra");
        puneLand.setAddress("Sector 3, Godrej Meadows Township, Maan Road, Hinjewadi Phase 1");
        puneLand.setPinCode("411057");
        puneLand.setStatus(PropertyStatus.AVAILABLE);
        puneLand.setApprovalStatus(ApprovalStatus.APPROVED);
        puneLand.setApprovedBy(admin);
        puneLand.setOwner(owner);
        puneLand.setFeatured(false);

        LandDetails pld = new LandDetails();
        pld.setLandArea(new BigDecimal("250"));
        pld.setAreaUnit(AreaUnit.SQ_YARDS);
        pld.setPricePerUnit(new BigDecimal("20800"));
        pld.setLandType(LandType.RESIDENTIAL);
        pld.setRoadAccessWidth("40 ft");
        pld.setRoadAccessType("Tar Road");
        pld.setFacingDirection("East");
        pld.setSurveyNumber("214/1");
        pld.setBoundaryWall(true);
        pld.setGatedCommunity(true);
        pld.setApprovalsInfo("PMRDA Sanctioned, MahaRERA: P52100028751");
        puneLand.setLandDetails(pld);
        puneLand.addImage(new PropertyImage("https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=800&auto=format&fit=crop", true, "Pune gated plots"));
        propertyRepository.save(puneLand);

        // 5. Tamil Nadu (Chennai) - Land
        Property chennaiLand = new Property();
        chennaiLand.setTitle("Coromandel Beachside Gated Villa Plots");
        chennaiLand.setDescription("CMDA approved exclusive beachside plots on East Coast Road (ECR). Direct access to sandy beach, 40ft wide black top roads, sweet groundwater, and 24/7 security.");
        chennaiLand.setPropertyType(PropertyType.LAND);
        chennaiLand.setPrice(new BigDecimal("8800000"));
        chennaiLand.setLocation("ECR, Chennai");
        chennaiLand.setCity("Chennai");
        chennaiLand.setDistrict("Chengalpattu");
        chennaiLand.setState("Tamil Nadu");
        chennaiLand.setAddress("Survey 88/4B, Akkarai, East Coast Road (ECR)");
        chennaiLand.setPinCode("600119");
        chennaiLand.setStatus(PropertyStatus.AVAILABLE);
        chennaiLand.setApprovalStatus(ApprovalStatus.APPROVED);
        chennaiLand.setApprovedBy(admin);
        chennaiLand.setOwner(owner);
        chennaiLand.setFeatured(true);

        LandDetails cld = new LandDetails();
        cld.setLandArea(new BigDecimal("350"));
        cld.setAreaUnit(AreaUnit.SQ_YARDS);
        cld.setPricePerUnit(new BigDecimal("25142"));
        cld.setLandType(LandType.RESIDENTIAL);
        cld.setRoadAccessWidth("40 ft");
        cld.setRoadAccessType("Tar Road");
        cld.setFacingDirection("East");
        cld.setSurveyNumber("88/4B");
        cld.setBoundaryWall(true);
        cld.setGatedCommunity(true);
        cld.setApprovalsInfo("CMDA Approved Layout No: 42/2023, TNRERA Registered");
        chennaiLand.setLandDetails(cld);
        chennaiLand.addImage(new PropertyImage("https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?w=800&auto=format&fit=crop", true, "Beachside plots Chennai"));
        propertyRepository.save(chennaiLand);

        // 6. Tamil Nadu (Chennai) - Flat
        Property chennaiFlat = new Property();
        chennaiFlat.setTitle("Appaswamy Trellis 2 BHK Contemporary Flat");
        chennaiFlat.setDescription("Vastu compliant 2 BHK apartment in Vadapalani near metro station and forum mall. Modular kitchen, covered car park, gym, swimming pool, and piped gas connection.");
        chennaiFlat.setPropertyType(PropertyType.FLAT);
        chennaiFlat.setPrice(new BigDecimal("8200000"));
        chennaiFlat.setLocation("Vadapalani, Chennai");
        chennaiFlat.setCity("Chennai");
        chennaiFlat.setDistrict("Chennai");
        chennaiFlat.setState("Tamil Nadu");
        chennaiFlat.setAddress("Tower C, Flat 402, Appaswamy Trellis, Arcot Road, Vadapalani");
        chennaiFlat.setPinCode("600026");
        chennaiFlat.setStatus(PropertyStatus.AVAILABLE);
        chennaiFlat.setApprovalStatus(ApprovalStatus.APPROVED);
        chennaiFlat.setApprovedBy(admin);
        chennaiFlat.setOwner(owner);
        chennaiFlat.setFeatured(false);

        FlatDetails cfd = new FlatDetails();
        cfd.setApartmentName("Appaswamy Trellis");
        cfd.setBhk(2);
        cfd.setBathrooms(2);
        cfd.setTotalAreaSqFt(new BigDecimal("1150"));
        cfd.setCarpetAreaSqFt(new BigDecimal("950"));
        cfd.setFloorNumber(4);
        cfd.setTotalFloors(16);
        cfd.setFurnishingStatus(FurnishingStatus.SEMI_FURNISHED);
        cfd.setParking(ParkingType.COVERED);
        cfd.setFacingDirection("North");
        cfd.setBalconyCount(1);
        cfd.setAgeOfProperty(3);
        cfd.setMaintenanceChargesMonthly(new BigDecimal("3200"));
        cfd.setAmenities("Swimming Pool, Gymnasium, Children Play Area, Power Backup, Intercom, 24/7 Security");
        chennaiFlat.setFlatDetails(cfd);
        chennaiFlat.addImage(new PropertyImage("https://images.unsplash.com/photo-1600573472550-8090b5e0745e?w=800&auto=format&fit=crop", true, "Chennai flat interior"));
        propertyRepository.save(chennaiFlat);

        // 7. Andhra Pradesh (Vijayawada) - Flat
        Property vijayawadaFlat = new Property();
        vijayawadaFlat.setTitle("Sri Krishna Grandeur 3 BHK Luxury Flat");
        vijayawadaFlat.setDescription("Prime 3 BHK flat situated near Benz Circle with quick access to MG Road and airport highway. Premium teakwood doors, UPVC windows, solar water heating, and 100% power backup.");
        vijayawadaFlat.setPropertyType(PropertyType.FLAT);
        vijayawadaFlat.setPrice(new BigDecimal("9500000"));
        vijayawadaFlat.setLocation("Benz Circle, Vijayawada");
        vijayawadaFlat.setCity("Vijayawada");
        vijayawadaFlat.setDistrict("NTR");
        vijayawadaFlat.setState("Andhra Pradesh");
        vijayawadaFlat.setAddress("Flat 301, Sri Krishna Grandeur, MG Road, near Benz Circle");
        vijayawadaFlat.setPinCode("520010");
        vijayawadaFlat.setStatus(PropertyStatus.AVAILABLE);
        vijayawadaFlat.setApprovalStatus(ApprovalStatus.APPROVED);
        vijayawadaFlat.setApprovedBy(admin);
        vijayawadaFlat.setOwner(owner);
        vijayawadaFlat.setFeatured(true);

        FlatDetails vfd = new FlatDetails();
        vfd.setApartmentName("Sri Krishna Grandeur");
        vfd.setBhk(3);
        vfd.setBathrooms(3);
        vfd.setTotalAreaSqFt(new BigDecimal("1750"));
        vfd.setCarpetAreaSqFt(new BigDecimal("1420"));
        vfd.setFloorNumber(3);
        vfd.setTotalFloors(8);
        vfd.setFurnishingStatus(FurnishingStatus.SEMI_FURNISHED);
        vfd.setParking(ParkingType.COVERED);
        vfd.setFacingDirection("North");
        vfd.setBalconyCount(2);
        vfd.setAgeOfProperty(1);
        vfd.setMaintenanceChargesMonthly(new BigDecimal("2500"));
        vfd.setAmenities("Gym, Community Hall, Generator Backup, CCTV Surveillance, 2 Elevators");
        vijayawadaFlat.setFlatDetails(vfd);
        vijayawadaFlat.addImage(new PropertyImage("https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=800&auto=format&fit=crop", true, "Vijayawada flat exterior"));
        propertyRepository.save(vijayawadaFlat);

        // 8. Andhra Pradesh (Amaravati / Guntur) - Land
        Property amaravatiLand = new Property();
        amaravatiLand.setTitle("Amaravati Capital View Residential Plots");
        amaravatiLand.setDescription("AP CRDA approved premium layout on the Vijayawada-Guntur 6-lane express highway near Mangalagiri. Ready for immediate construction, clear title with bank loan facility available from all nationalized banks.");
        amaravatiLand.setPropertyType(PropertyType.LAND);
        amaravatiLand.setPrice(new BigDecimal("4800000"));
        amaravatiLand.setLocation("Mangalagiri, Guntur");
        amaravatiLand.setCity("Vijayawada");
        amaravatiLand.setDistrict("Guntur");
        amaravatiLand.setState("Andhra Pradesh");
        amaravatiLand.setAddress("Survey No. 74/1A, Vijayawada-Guntur Express Corridor, Mangalagiri");
        amaravatiLand.setPinCode("522503");
        amaravatiLand.setStatus(PropertyStatus.AVAILABLE);
        amaravatiLand.setApprovalStatus(ApprovalStatus.APPROVED);
        amaravatiLand.setApprovedBy(admin);
        amaravatiLand.setOwner(owner);
        amaravatiLand.setFeatured(true);

        LandDetails ald = new LandDetails();
        ald.setLandArea(new BigDecimal("220"));
        ald.setAreaUnit(AreaUnit.SQ_YARDS);
        ald.setPricePerUnit(new BigDecimal("21818"));
        ald.setLandType(LandType.RESIDENTIAL);
        ald.setRoadAccessWidth("40 ft");
        ald.setRoadAccessType("Tar Road");
        ald.setFacingDirection("East");
        ald.setSurveyNumber("74/1A");
        ald.setBoundaryWall(true);
        ald.setGatedCommunity(true);
        ald.setApprovalsInfo("AP CRDA Approved LP No: 18/2023, Clear Title");
        amaravatiLand.setLandDetails(ald);
        amaravatiLand.addImage(new PropertyImage("https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=800&auto=format&fit=crop", true, "Amaravati residential plot"));
        propertyRepository.save(amaravatiLand);

        // 9. Delhi NCR - Flat
        Property delhiFlat = new Property();
        delhiFlat.setTitle("DLF Capital Greens 3 BHK Executive Residence");
        delhiFlat.setDescription("Prestige 3 BHK home in Moti Nagar, Central-West Delhi. Direct access to Moti Nagar and Kirti Nagar metro stations, lush landscaped green surroundings, clubhouse with heated pool, squash court, and multi-cuisine restaurant.");
        delhiFlat.setPropertyType(PropertyType.FLAT);
        delhiFlat.setPrice(new BigDecimal("19500000"));
        delhiFlat.setLocation("Moti Nagar, New Delhi");
        delhiFlat.setCity("New Delhi");
        delhiFlat.setDistrict("West Delhi");
        delhiFlat.setState("Delhi");
        delhiFlat.setAddress("Tower D, Flat 904, DLF Capital Greens, Shivaji Marg, Moti Nagar");
        delhiFlat.setPinCode("110015");
        delhiFlat.setStatus(PropertyStatus.AVAILABLE);
        delhiFlat.setApprovalStatus(ApprovalStatus.APPROVED);
        delhiFlat.setApprovedBy(admin);
        delhiFlat.setOwner(owner);
        delhiFlat.setFeatured(true);

        FlatDetails dfd = new FlatDetails();
        dfd.setApartmentName("DLF Capital Greens");
        dfd.setBhk(3);
        dfd.setBathrooms(3);
        dfd.setTotalAreaSqFt(new BigDecimal("1550"));
        dfd.setCarpetAreaSqFt(new BigDecimal("1280"));
        dfd.setFloorNumber(9);
        dfd.setTotalFloors(24);
        dfd.setFurnishingStatus(FurnishingStatus.SEMI_FURNISHED);
        dfd.setParking(ParkingType.COVERED);
        dfd.setFacingDirection("North-East");
        dfd.setBalconyCount(2);
        dfd.setAgeOfProperty(4);
        dfd.setMaintenanceChargesMonthly(new BigDecimal("5500"));
        dfd.setAmenities("Clubhouse, Heated Pool, Squash Court, Jogging Track, 3-Tier Security, 100% Power Backup");
        delhiFlat.setFlatDetails(dfd);
        delhiFlat.addImage(new PropertyImage("https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800&auto=format&fit=crop", true, "Delhi executive residence"));
        propertyRepository.save(delhiFlat);
    }

    private Property createLand1(User admin, User owner) {
        Property land1 = new Property();
        land1.setTitle("Green Valley Premium Residential Villa Plots");
        land1.setDescription("DTCP and RERA approved premium gated community villa plots with wide 40ft black-top roads, underground drainage, 24/7 security, electricity and avenue plantation. Clear title with immediate registration.");
        land1.setPropertyType(PropertyType.LAND);
        land1.setPrice(new BigDecimal("4500000"));
        land1.setLocation("Whitefield, Bangalore");
        land1.setCity("Bangalore");
        land1.setDistrict("Bangalore Urban");
        land1.setState("Karnataka");
        land1.setAddress("Survey No. 142/3A, Channasandra Main Road, Whitefield");
        land1.setPinCode("560067");
        land1.setStatus(PropertyStatus.AVAILABLE);
        land1.setApprovalStatus(ApprovalStatus.APPROVED);
        land1.setApprovedBy(admin);
        land1.setOwner(owner);
        land1.setFeatured(true);

        LandDetails ld1 = new LandDetails();
        ld1.setLandArea(new BigDecimal("300"));
        ld1.setAreaUnit(AreaUnit.SQ_YARDS);
        ld1.setPricePerUnit(new BigDecimal("15000"));
        ld1.setLandType(LandType.RESIDENTIAL);
        ld1.setRoadAccessWidth("40 ft");
        ld1.setRoadAccessType("Tar Road");
        ld1.setFacingDirection("East");
        ld1.setSurveyNumber("142/3A");
        ld1.setBoundaryWall(true);
        ld1.setGatedCommunity(true);
        ld1.setApprovalsInfo("DTCP Approved, BDA NOC, RERA Registered: PRM/KA/RERA/1251/308");
        land1.setLandDetails(ld1);

        land1.addImage(new PropertyImage("https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=800&auto=format&fit=crop", true, "Scenic green open plot"));
        land1.addImage(new PropertyImage("https://images.unsplash.com/photo-1524813686514-a57563d77d61?w=800&auto=format&fit=crop", false, "Gated community avenue view"));
        return land1;
    }

    private Property createLand2(User admin, User owner) {
        Property land2 = new Property();
        land2.setTitle("Golden Acres Commercial Highway Frontage Land");
        land2.setDescription("Prime commercial parcel with 200 feet direct road frontage on NH-44 highway. Ideal for logistics park, warehouse, corporate hospital or commercial plaza. High ROI zone.");
        land2.setPropertyType(PropertyType.LAND);
        land2.setPrice(new BigDecimal("25000000"));
        land2.setLocation("Shamshabad, Hyderabad");
        land2.setCity("Hyderabad");
        land2.setDistrict("Ranga Reddy");
        land2.setState("Telangana");
        land2.setAddress("NH-44 Airport Corridor, Shamshabad");
        land2.setPinCode("501218");
        land2.setStatus(PropertyStatus.AVAILABLE);
        land2.setApprovalStatus(ApprovalStatus.APPROVED);
        land2.setApprovedBy(admin);
        land2.setOwner(owner);
        land2.setFeatured(true);

        LandDetails ld2 = new LandDetails();
        ld2.setLandArea(new BigDecimal("2.5"));
        ld2.setAreaUnit(AreaUnit.ACRES);
        ld2.setPricePerUnit(new BigDecimal("10000000"));
        ld2.setLandType(LandType.COMMERCIAL);
        ld2.setRoadAccessWidth("100 ft");
        ld2.setRoadAccessType("National Highway");
        ld2.setFacingDirection("North-East");
        ld2.setSurveyNumber("219/1B");
        ld2.setBoundaryWall(true);
        ld2.setGatedCommunity(false);
        ld2.setApprovalsInfo("HMDA Approved, Conversion Done, Commercial Zone");
        land2.setLandDetails(ld2);

        land2.addImage(new PropertyImage("https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?w=800&auto=format&fit=crop", true, "Wide commercial land area"));
        return land2;
    }

    private Property createFlat1(User admin, User owner) {
        Property flat1 = new Property();
        flat1.setTitle("Emerald Heights 3 BHK Luxury Apartment");
        flat1.setDescription("Spacious, Vaastu compliant 3 BHK luxury apartment with abundant natural ventilation and scenic lake views. Premium Italian marble flooring, designer modular kitchen, high ceilings, and 2 dedicated basement car parkings.");
        flat1.setPropertyType(PropertyType.FLAT);
        flat1.setPrice(new BigDecimal("12500000"));
        flat1.setLocation("HSR Layout, Bangalore");
        flat1.setCity("Bangalore");
        flat1.setDistrict("Bangalore Urban");
        flat1.setState("Karnataka");
        flat1.setAddress("Tower B, 8th Floor, Emerald Heights, Sector 2, HSR Layout");
        flat1.setPinCode("560102");
        flat1.setStatus(PropertyStatus.UNDER_OFFER);
        flat1.setApprovalStatus(ApprovalStatus.APPROVED);
        flat1.setApprovedBy(admin);
        flat1.setOwner(owner);
        flat1.setFeatured(true);

        FlatDetails fd1 = new FlatDetails();
        fd1.setApartmentName("Emerald Heights");
        fd1.setBhk(3);
        fd1.setBathrooms(3);
        fd1.setTotalAreaSqFt(new BigDecimal("1850"));
        fd1.setCarpetAreaSqFt(new BigDecimal("1520"));
        fd1.setFloorNumber(8);
        fd1.setTotalFloors(14);
        fd1.setFurnishingStatus(FurnishingStatus.SEMI_FURNISHED);
        fd1.setParking(ParkingType.COVERED);
        fd1.setFacingDirection("East");
        fd1.setBalconyCount(2);
        fd1.setAgeOfProperty(2);
        fd1.setMaintenanceChargesMonthly(new BigDecimal("4500"));
        fd1.setAmenities("Clubhouse, Swimming Pool, Gymnasium, Power Backup, 24/7 Security, Children Play Area, Landscaped Garden, Tennis Court, High-Speed Elevators");
        flat1.setFlatDetails(fd1);

        flat1.addImage(new PropertyImage("https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800&auto=format&fit=crop", true, "Modern luxury apartment exterior"));
        flat1.addImage(new PropertyImage("https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?w=800&auto=format&fit=crop", false, "Spacious living room interior"));
        flat1.addImage(new PropertyImage("https://images.unsplash.com/photo-1600573472550-8090b5e0745e?w=800&auto=format&fit=crop", false, "Modern modular kitchen"));
        return flat1;
    }

    private Property createFlat2(User admin, User owner) {
        Property flat2 = new Property();
        flat2.setTitle("Skyline Towers 2 BHK City View Apartment");
        flat2.setDescription("Fully furnished stylish 2 BHK home strategically located near Financial District and HITEC City. Turnkey property with modern appliances, modular wardrobes, and high-speed fiber internet infrastructure.");
        flat2.setPropertyType(PropertyType.FLAT);
        flat2.setPrice(new BigDecimal("7500000"));
        flat2.setLocation("Gachibowli, Hyderabad");
        flat2.setCity("Hyderabad");
        flat2.setDistrict("Ranga Reddy");
        flat2.setState("Telangana");
        flat2.setAddress("Flat 504, Skyline Towers, Telecom Nagar, Gachibowli");
        flat2.setPinCode("500032");
        flat2.setStatus(PropertyStatus.AVAILABLE);
        flat2.setApprovalStatus(ApprovalStatus.APPROVED);
        flat2.setApprovedBy(admin);
        flat2.setOwner(owner);
        flat2.setFeatured(false);

        FlatDetails fd2 = new FlatDetails();
        fd2.setApartmentName("Skyline Towers");
        fd2.setBhk(2);
        fd2.setBathrooms(2);
        fd2.setTotalAreaSqFt(new BigDecimal("1200"));
        fd2.setCarpetAreaSqFt(new BigDecimal("980"));
        fd2.setFloorNumber(5);
        fd2.setTotalFloors(10);
        fd2.setFurnishingStatus(FurnishingStatus.FULLY_FURNISHED);
        fd2.setParking(ParkingType.COVERED);
        fd2.setFacingDirection("North");
        fd2.setBalconyCount(1);
        fd2.setAgeOfProperty(3);
        fd2.setMaintenanceChargesMonthly(new BigDecimal("2800"));
        fd2.setAmenities("Gymnasium, Rooftop Terrace, 24/7 Security, Intercom, EV Charging Points, Power Backup");
        flat2.setFlatDetails(fd2);

        flat2.addImage(new PropertyImage("https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=800&auto=format&fit=crop", true, "Apartment building view"));
        flat2.addImage(new PropertyImage("https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800&auto=format&fit=crop", false, "Bright modern living space"));
        return flat2;
    }
}
