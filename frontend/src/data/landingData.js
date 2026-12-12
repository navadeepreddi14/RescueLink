import {
    Bike,
    CarFront,
    Truck,
    CircleDot,
    BatteryCharging,
    Fuel,
    Wrench,
    Zap
} from "lucide-react";

export const vehicles = [
    {
        id: "BIKE",
        name: "Bike",
        title: "Motorcycle",
        icon: Bike,
        model: "/models/vehicles/bike.glb",
        image: "/images/vehicles/bike.webp",
        description: "Roadside assistance for motorcycles."
    },
    {
        id: "SCOOTER",
        name: "Scooter",
        title: "Urban Scooter",
        icon: Bike,
        model: "/models/vehicles/scooter.glb",
        image: "/images/vehicles/scooter.webp",
        description: "Assistance for everyday scooter journeys."
    },
    {
        id: "CAR",
        name: "Car",
        title: "Concept Car",
        icon: CarFront,
        model: "/models/vehicles/car.glb",
        image: "/images/vehicles/car.webp",
        description: "Complete roadside assistance for cars."
    },
    {
        id: "SUV",
        name: "SUV",
        title: "Sport Utility Vehicle",
        icon: CarFront,
        model: "/models/vehicles/suv.glb",
        image: "/images/vehicles/suv.webp",
        description: "Assistance for SUVs and long journeys."
    },
    {
        id: "VAN",
        name: "Van",
        title: "Commercial Van",
        icon: Truck,
        model: "/models/vehicles/van.glb",
        image: "/images/vehicles/van.webp",
        description: "Roadside support for vans."
    }
];

export const services = [
    {
        id: "TYRE_PUNCTURE",
        number: "01",
        title: "Tyre Puncture",
        description:
            "Connect with mechanics for flat tyres, punctures and wheel replacement.",
        icon: CircleDot,
        image: "/images/services/tyre-repair.webp",
        video: "/videos/services/tyre-repair.mp4",
        steps: [
            "Inspect damaged tyre",
            "Prepare repair equipment",
            "Repair or replace tyre"
        ]
    },
    {
        id: "BATTERY_JUMPSTART",
        number: "02",
        title: "Battery Jumpstart",
        description:
            "Request professional assistance when your vehicle battery fails.",
        icon: BatteryCharging,
        image: "/images/services/battery-jumpstart.webp",
        video: "/videos/services/battery-jumpstart.mp4",
        steps: [
            "Inspect battery",
            "Prepare jumpstart equipment",
            "Check vehicle ignition"
        ]
    },
    {
        id: "FUEL_ASSISTANCE",
        number: "03",
        title: "Fuel Assistance",
        description:
            "Request assistance when your vehicle runs out of fuel.",
        icon: Fuel,
        image: "/images/services/fuel-assistance.webp",
        video: "/videos/services/fuel-assistance.mp4",
        steps: [
            "Confirm fuel requirement",
            "Arrange fuel assistance",
            "Check vehicle readiness"
        ]
    },
    {
        id: "ENGINE_BREAKDOWN",
        number: "04",
        title: "Engine Breakdown",
        description:
            "Find mechanics for engine inspection and breakdown diagnosis.",
        icon: Wrench,
        image: "/images/services/engine-repair.webp",
        video: "/videos/services/engine-repair.mp4",
        steps: [
            "Inspect engine condition",
            "Identify possible fault",
            "Determine repair requirements"
        ]
    },
    {
        id: "TOWING",
        number: "05",
        title: "Vehicle Towing",
        description:
            "Arrange towing assistance for immobilized vehicles.",
        icon: Truck,
        image: "/images/services/vehicle-towing.webp",
        video: "/videos/services/vehicle-towing.mp4",
        steps: [
            "Assess vehicle condition",
            "Prepare towing equipment",
            "Transport vehicle safely"
        ]
    },
    {
        id: "MINOR_REPAIR",
        number: "06",
        title: "Minor Repairs",
        description:
            "Get roadside assistance for common minor mechanical issues.",
        icon: Zap,
        image: "/images/services/minor-repair.webp",
        video: "/videos/services/minor-repair.mp4",
        steps: [
            "Identify vehicle problem",
            "Prepare necessary tools",
            "Perform suitable repair"
        ]
    }
];