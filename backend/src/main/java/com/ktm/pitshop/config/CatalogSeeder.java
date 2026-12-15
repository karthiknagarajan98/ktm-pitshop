package com.ktm.pitshop.config;

import com.ktm.pitshop.model.Product;
import com.ktm.pitshop.repository.ProductRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.util.*;

@Component
@RequiredArgsConstructor
public class CatalogSeeder implements CommandLineRunner {

    private final ProductRepository productRepo;

    @Override
    public void run(String... args) {
        if (productRepo.count() > 0) return;

        record UniqueItem(String name, String category, String bike, int price, String desc) {}

        List<UniqueItem> catalog = List.of(
            // DUKE 390
            new UniqueItem("Akrapovic Slip-On Titanium Exhaust (Duke 390)", "Exhaust", "Duke 390", 48500, "Titanium outer sleeve with carbon fiber end cap and removable dB killer."),
            new UniqueItem("KTM PowerParts CNC Orange Frame Crash Sliders", "Protection", "Duke 390", 6800, "Billet 6061-T6 aluminum brackets with replaceable Delrin abrasion pucks."),
            new UniqueItem("Supersprox Stealth 42T Orange Sprocket & X-Ring Chain", "Drivetrain", "Duke 390", 8450, "7075-T6 aluminum carrier with hardened steel teeth for 3x durability."),
            new UniqueItem("DNA High-Flow Washable Performance Air Filter", "Maintenance", "Duke 390", 4950, "Increases intake airflow by 28% with 99% filtering efficiency."),
            new UniqueItem("WP APEX Pro Steering Damper Kit (Duke 390)", "Suspension", "Duke 390", 29500, "30-click adjustable hydraulic steering stabilizer eliminating high-speed headshake."),
            new UniqueItem("R&G Racing Tail Tidy Fender Eliminator Kit", "Ergonomics", "Duke 390", 9200, "Powder-coated stainless steel license plate holder with LED plate light."),
            new UniqueItem("KTM PowerParts Wave Floating Rear Brake Disc", "Brakes", "Duke 390", 8900, "Laser-cut stainless steel rear rotor improving thermal dissipation."),
            new UniqueItem("Evotech Performance CNC Clutch & Brake Lever Guard", "Protection", "Duke 390", 7800, "Aerospace-grade billet aluminum lever protection preventing accidental brake contact."),

            // DUKE 250
            new UniqueItem("Remus Hypercone Stainless Black Slip-On Exhaust", "Exhaust", "Duke 250", 39500, "Aggressive acoustic note with laser-etched KTM PowerParts branding."),
            new UniqueItem("Galfer 320mm Floating Wave Front Brake Disc Rotor", "Brakes", "Duke 250", 13800, "High-carbon stainless steel floating rotor preventing brake fade."),
            new UniqueItem("Hexagonal Black Aluminum Radiator Stone Guard", "Protection", "Duke 250", 3600, "Honeycomb mesh grille blocking road gravel without restricting cooling."),
            new UniqueItem("Quick-Lock Magnetic Expandable Tank Bag (12L)", "Touring", "Duke 250", 7900, "Waterproof rain cover with clear touchscreen navigation pocket."),
            new UniqueItem("KTM PowerParts Billet Orange Oil Filter Cover", "Maintenance", "Duke 250", 2650, "CNC-machined anodized engine dress-up cover with laser logo."),
            new UniqueItem("Pirelli Diablo Rosso III Radial Tire Set (Duke 250)", "Wheels", "Duke 250", 21800, "Bi-compound sport street tires offering sharp handling and wet grip."),
            new UniqueItem("CNC Folding Adjustable Brake & Clutch Lever Set", "Ergonomics", "Duke 250", 6400, "6-position reach-adjustable anodized orange folding levers."),
            new UniqueItem("Dual USB-C Fast Charger & Voltmeter Handlebar Kit", "Electronics", "Duke 250", 3200, "Waterproof 30W PD motorcycle charging socket with battery voltage readout."),

            // DUKE 200
            new UniqueItem("IXIL Hyperlow Dual Exit Black Exhaust System", "Exhaust", "Duke 200", 24900, "AISI 304 stainless steel dual-port street exhaust."),
            new UniqueItem("Brembo Sintered HH Front & Rear Brake Pad Set", "Brakes", "Duke 200", 5200, "High-friction sintered compound engineered for instant bite."),
            new UniqueItem("KTM PowerParts CNC Bar-End Rearview Mirrors", "Ergonomics", "Duke 200", 7400, "Anti-glare blue tinted convex glass with anodized CNC stems."),
            new UniqueItem("Motul 7100 10W50 Full Synthetic Periodic Service Kit", "Maintenance", "Duke 200", 3499, "Includes 2L Motul 7100 oil, OEM oil filter, crush washer, and chain lube."),
            new UniqueItem("Rolon Brass X-Ring Chain & Sprocket Upgrade Kit", "Drivetrain", "Duke 200", 4800, "Heavy-duty brass-plated anti-rust drive chain with 14T/42T sprockets."),
            new UniqueItem("KTM Duke 200 Belly Pan Engine Spoiler Cowl", "Protection", "Duke 200", 5900, "High-impact ABS aerodynamic lower cowl shielding exhaust headers."),
            new UniqueItem("Osram Night Breaker LED Headlight Bulb Upgrade", "Electronics", "Duke 200", 4100, "6000K cool white high-beam/low-beam projector LED conversion."),
            new UniqueItem("CNC Rear Swingarm Spool Sliders (M10 Orange)", "Protection", "Duke 200", 1850, "Anodized paddock stand bobbins with Delrin impact sleeves."),

            // RC 390
            new UniqueItem("WP APEX Pro 7500 Closed-Cartridge Front Fork Kit", "Suspension", "RC 390", 62000, "Track-spec closed-cartridge internals with full damping adjustment."),
            new UniqueItem("RC 390 Double-Bubble Smoked Track Racing Windscreen", "Ergonomics", "RC 390", 5400, "Optically clear polycarbonate bubble shield reducing wind buffeting."),
            new UniqueItem("CNC Front Fork & Rear Swingarm Axle Slider Bobbins", "Protection", "RC 390", 4200, "Protects WP fork lowers and swingarm spools during track slides."),
            new UniqueItem("Metzeler Sportec M9 RR Radial Hypersport Tire Pair", "Wheels", "RC 390", 22400, "Dual-compound radial tires offering rapid warm-up and wet grip."),
            new UniqueItem("Brembo RCS 19 Corsa Corta Radial Brake Master Cylinder", "Brakes", "RC 390", 31500, "Adjustable bite-point ratio radial master cylinder for race braking."),
            new UniqueItem("GB Racing Secondary Engine Cover Protection Set", "Protection", "RC 390", 16400, "FIM-approved glass-nylon stator and clutch cover guards."),
            new UniqueItem("Domino XM2 Quick-Action Race Throttle Kit", "Ergonomics", "RC 390", 11200, "Includes 3 interchangeable throttle cams for faster corner exit."),
            new UniqueItem("AiM Solo 2 GPS Lap Timer & Telemetry Bracket", "Electronics", "RC 390", 38900, "High-precision GPS track lap timer with split-time LED display."),
            // RC 200
            new UniqueItem("Factory CNC 12-Position Adjustable Rearset Footpegs", "Ergonomics", "RC 200", 24500, "Billet aluminum rearsets supporting standard and GP reverse shift."),
            new UniqueItem("EBC Double-H Sintered Racing Front Brake Pads", "Brakes", "RC 200", 4600, "Track-tested friction formula with zero thermal fade."),
            new UniqueItem("KTM PowerParts Carbon Fiber Front Fender Mudguard", "Protection", "RC 200", 11800, "Autoclave-cured pre-preg glossy carbon fiber front mudguard."),
            new UniqueItem("DID 520 VX3 Gold X-Ring Drive Chain & Sprocket Kit", "Drivetrain", "RC 200", 7600, "Low-friction X-ring sealed chain for crisp throttle response."),
            new UniqueItem("Samco Sport Orange Silicone Radiator Hose Kit", "Maintenance", "RC 200", 9800, "High-temperature reinforced silicone hoses reducing coolant temps."),
            new UniqueItem("StompGrip Volcano Traction Tank Grip Pads", "Ergonomics", "RC 200", 4300, "Aggressive elastomer tank grips improving knee lock under braking."),
            new UniqueItem("Hel Performance Braided Stainless Steel Brake Lines", "Brakes", "RC 200", 8500, "Eliminates rubber hose expansion for crisp lever feel."),
            new UniqueItem("KTM Factory Racing Front & Rear Paddock Stand Set", "Maintenance", "RC 200", 12400, "Heavy-duty steel tubular paddock stands for chain and tire service."),

            // 390 ADVENTURE
            new UniqueItem("Heavy-Duty Tubular Steel Upper & Lower Crash Cage", "Protection", "390 Adventure", 15400, "Powder-coated trellis crash bars shielding tank and radiator shrouds."),
            new UniqueItem("4mm Laser-Cut Aluminum Off-Road Bash Skid Plate", "Protection", "390 Adventure", 11900, "Full underbelly bash plate protecting headers and oil filter from rocks."),
            new UniqueItem("Touratech Waterproof Aluminum Side Pannier Case Set", "Touring", "390 Adventure", 54000, "Lockable 36L/45L adventure luggage cases with stainless mounting racks."),
            new UniqueItem("IP67 LED Auxiliary Fog Light Kit with Handlebar Switch", "Electronics", "390 Adventure", 18900, "4,200-lumen waterproof LED spotlights with plug-and-play harness."),
            new UniqueItem("KTM PowerParts Tubeless Spoked Off-Road Wheel Set", "Wheels", "390 Adventure", 68500, "19-inch front and 17-inch rear heavy-duty spoked adventure rims."),
            new UniqueItem("SW-MOTECH Aluminum Top Case Rack & 38L Trax Box", "Touring", "390 Adventure", 34500, "Waterproof welded aluminum top box with passenger backrest pad."),
            new UniqueItem("Pivot Pegz Mark 4 Spring-Loaded Adventure Footpegs", "Ergonomics", "390 Adventure", 16200, "60mm wide pivoting off-road footpegs reducing boot fatigue."),
            new UniqueItem("KTM MyRide Bluetooth Connectivity & Navigation Module", "Electronics", "390 Adventure", 9400, "Enables turn-by-turn TFT navigation and call alerts."),

            // 250 ADVENTURE
            new UniqueItem("Vibration-Damped CNC Handlebar GPS & Phone Mount", "Touring", "250 Adventure", 4850, "Protects smartphone camera stabilization on rough off-road trails."),
            new UniqueItem("KTM PowerParts Touring Tall Clear Windscreen Visor", "Ergonomics", "250 Adventure", 6900, "Extended aerodynamic touring screen reducing highway fatigue."),
            new UniqueItem("Reinforced Aluminum Wrap-Around Handguard Barkbusters", "Protection", "250 Adventure", 8200, "Heat-treated aluminum backbone protecting brake and clutch levers."),
            new UniqueItem("NGK Laser Iridium Spark Plug & OEM Filter Tune-Up Kit", "Maintenance", "250 Adventure", 2850, "Complete ignition and filtration maintenance pack."),
            new UniqueItem("Heavy-Duty Center Main Stand Kit (250 Adventure)", "Maintenance", "250 Adventure", 7400, "Powder-coated steel center stand for effortless puncture repairs."),
            new UniqueItem("Polycarbonate Quick-Release Headlight Stone Guard", "Protection", "250 Adventure", 3900, "Shatterproof clear shield protecting the LED headlamp assembly."),
            new UniqueItem("KTM Heated Grip Kit with 4-Level Bar Controller", "Electronics", "250 Adventure", 14800, "Integrated heated grips for cold mountain pass touring."),
            new UniqueItem("30mm CNC Handlebar Risers for Standing Off-Road Control", "Ergonomics", "250 Adventure", 3600, "Raises bar height for ergonomic standing posture on trails."),

            // 890 DUKE R
            new UniqueItem("Brembo Stylema Monoblock Radial Front Brake Calipers", "Brakes", "890 Duke R", 74900, "MotoGP-derived monoblock calipers with rapid cooling airflow."),
            new UniqueItem("KTM PowerParts Forged Orange Aluminum Wheel Set", "Wheels", "890 Duke R", 118000, "Reduces unsprung rotational mass by 2.4 kg for razor-sharp agility."),
            new UniqueItem("Quickshifter+ Up/Down Electronic ECU Activation", "Electronics", "890 Duke R", 21500, "Clutchless upshifts and auto-blip downshifts calibrated to ECU."),
            new UniqueItem("KTM PowerParts Ergo 3D Mesh Rider Seat (+20mm)", "Ergonomics", "890 Duke R", 14200, "3D structural mesh foam eliminating pressure points on long rides."),
            new UniqueItem("SC-Project S1 Titanium Slip-On Race Muffler", "Exhaust", "890 Duke R", 64500, "World Superbike-derived conical titanium exhaust with carbon tip."),
            new UniqueItem("Rekluse RadiusCX Auto-Clutch & Billet Cover Kit", "Drivetrain", "890 Duke R", 82000, "High-performance centrifugal clutch preventing stalls in tight hairpins."),
            new UniqueItem("Ohlins TTX GP Fully Adjustable Rear Shock Absorber", "Suspension", "890 Duke R", 112000, "Twin-tube race shock with external compression and rebound reservoirs."),
            new UniqueItem("KTM PowerParts Carbon Fiber Tank Cover & Side Panels", "Protection", "890 Duke R", 36500, "Ultra-lightweight matte carbon fiber bodywork upgrade.")
        );

        List<Product> batch = new ArrayList<>();
        Random rand = new Random(42);
        int sku = 1000;

        for (UniqueItem item : catalog) {
            String code = "KTM-" + (sku++);
            BigDecimal price = BigDecimal.valueOf(item.price());
            batch.add(Product.builder()
                    .sku(code)
                    .name(item.name())
                    .category(item.category())
                    .compatibleBike(item.bike())
                    .price(price)
                    .mrp(price.add(BigDecimal.valueOf(3000)))
                    .rating(Math.round((4.6 + rand.nextDouble() * 0.4) * 10.0) / 10.0)
                    .reviewCount(65 + rand.nextInt(480))
                    .stockCount(4 + rand.nextInt(18))
                    .imageUrl("/images/" + code + "_1.jpg")
                    .description(item.desc() + " Includes 3 high-resolution inspection angles. Direct bolt-on fitment for KTM " + item.bike() + ".")
                    .build());
        }
        productRepo.saveAll(batch);
        System.out.println("✅ Seeded " + batch.size() + " 100% UNIQUE KTM Pitshop products!");
    }
}
