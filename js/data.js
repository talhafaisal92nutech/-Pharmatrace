/* PharmaTrace (PT-MT-2026-001)
   Copyright (c) 2026 Muhammad Talha. All rights reserved.
   Original work by Muhammad Talha, NUTECH Islamabad. */

/* PharmaTrace seed data.
   Realistic demonstration data for the GitHub showcase build.
   The academic version of this project stores the same entities in
   MySQL (InnoDB) loaded with 100,000+ rows. */
const SEED = {
  "manufacturers": [
    {
      "id": "MFR-01",
      "name": "NovaGen Pharmaceuticals",
      "city": "Karachi",
      "country": "Pakistan",
      "license": "DRAP-MFG-1042",
      "contact": "qa@novagen.example.pk",
      "since": 1998
    },
    {
      "id": "MFR-02",
      "name": "Hilton Pharma",
      "city": "Karachi",
      "country": "Pakistan",
      "license": "DRAP-MFG-0217",
      "contact": "quality@hilton.example.pk",
      "since": 1984
    },
    {
      "id": "MFR-03",
      "name": "Searle Pakistan",
      "city": "Karachi",
      "country": "Pakistan",
      "license": "DRAP-MFG-0093",
      "contact": "pv@searle.example.pk",
      "since": 1965
    },
    {
      "id": "MFR-04",
      "name": "Getz Pharma",
      "city": "Karachi",
      "country": "Pakistan",
      "license": "DRAP-MFG-0551",
      "contact": "qa@getz.example.pk",
      "since": 1995
    },
    {
      "id": "MFR-05",
      "name": "AGP Limited",
      "city": "Karachi",
      "country": "Pakistan",
      "license": "DRAP-MFG-0310",
      "contact": "compliance@agp.example.pk",
      "since": 1989
    },
    {
      "id": "MFR-06",
      "name": "Ferozsons Laboratories",
      "city": "Nowshera",
      "country": "Pakistan",
      "license": "DRAP-MFG-0148",
      "contact": "qa@ferozsons.example.pk",
      "since": 1954
    },
    {
      "id": "MFR-07",
      "name": "Sami Pharmaceuticals",
      "city": "Karachi",
      "country": "Pakistan",
      "license": "DRAP-MFG-0675",
      "contact": "quality@sami.example.pk",
      "since": 1970
    },
    {
      "id": "MFR-08",
      "name": "Martin Dow",
      "city": "Lahore",
      "country": "Pakistan",
      "license": "DRAP-MFG-0426",
      "contact": "pv@martindow.example.pk",
      "since": 1995
    }
  ],
  "distributors": [
    {
      "id": "DST-01",
      "name": "MedSupply Logistics",
      "city": "Lahore",
      "license": "DRAP-DST-2210",
      "contact": "ops@medsupply.example.pk",
      "coverage": "Punjab"
    },
    {
      "id": "DST-02",
      "name": "PharmaLink Distribution",
      "city": "Karachi",
      "license": "DRAP-DST-1187",
      "contact": "dispatch@pharmalink.example.pk",
      "coverage": "Sindh"
    },
    {
      "id": "DST-03",
      "name": "Northern Med Distributors",
      "city": "Islamabad",
      "license": "DRAP-DST-3302",
      "contact": "orders@northernmed.example.pk",
      "coverage": "ICT / KP"
    },
    {
      "id": "DST-04",
      "name": "CareBridge Pharma",
      "city": "Rawalpindi",
      "license": "DRAP-DST-3390",
      "contact": "supply@carebridge.example.pk",
      "coverage": "Punjab North"
    },
    {
      "id": "DST-05",
      "name": "Indus Healthcare Supply",
      "city": "Hyderabad",
      "license": "DRAP-DST-1455",
      "contact": "info@indushcs.example.pk",
      "coverage": "Sindh Interior"
    },
    {
      "id": "DST-06",
      "name": "Khyber Pharma Traders",
      "city": "Peshawar",
      "license": "DRAP-DST-4108",
      "contact": "sales@khyberpharma.example.pk",
      "coverage": "Khyber Pakhtunkhwa"
    },
    {
      "id": "DST-07",
      "name": "Balochistan Med Services",
      "city": "Quetta",
      "license": "DRAP-DST-5012",
      "contact": "ops@balochmed.example.pk",
      "coverage": "Balochistan"
    },
    {
      "id": "DST-08",
      "name": "Faisalabad Drug House",
      "city": "Faisalabad",
      "license": "DRAP-DST-2644",
      "contact": "orders@fdhouse.example.pk",
      "coverage": "Central Punjab"
    },
    {
      "id": "DST-09",
      "name": "Multan Pharma Agency",
      "city": "Multan",
      "license": "DRAP-DST-2871",
      "contact": "info@multanpharma.example.pk",
      "coverage": "South Punjab"
    },
    {
      "id": "DST-10",
      "name": "Capital Care Distribution",
      "city": "Islamabad",
      "license": "DRAP-DST-3519",
      "contact": "dispatch@capitalcare.example.pk",
      "coverage": "ICT / AJK"
    }
  ],
  "pharmacies": [
    {
      "id": "PHR-01",
      "name": "CityCare Pharmacy",
      "city": "Islamabad",
      "type": "Retail",
      "license": "DRAP-PHR-7701"
    },
    {
      "id": "PHR-02",
      "name": "Shifa International Pharmacy",
      "city": "Islamabad",
      "type": "Hospital",
      "license": "DRAP-PHR-7702"
    },
    {
      "id": "PHR-03",
      "name": "D-Watson Chemists",
      "city": "Rawalpindi",
      "type": "Retail Chain",
      "license": "DRAP-PHR-7845"
    },
    {
      "id": "PHR-04",
      "name": "Servaid Pharmacy",
      "city": "Lahore",
      "type": "Retail Chain",
      "license": "DRAP-PHR-7910"
    },
    {
      "id": "PHR-05",
      "name": "Fazal Din Pharma Plus",
      "city": "Lahore",
      "type": "Retail Chain",
      "license": "DRAP-PHR-7952"
    },
    {
      "id": "PHR-06",
      "name": "Aga Khan University Pharmacy",
      "city": "Karachi",
      "type": "Hospital",
      "license": "DRAP-PHR-8011"
    },
    {
      "id": "PHR-07",
      "name": "DVAGO Pharmacy",
      "city": "Karachi",
      "type": "Retail Chain",
      "license": "DRAP-PHR-8130"
    },
    {
      "id": "PHR-08",
      "name": "Clinix Pharmacy",
      "city": "Faisalabad",
      "type": "Retail Chain",
      "license": "DRAP-PHR-8266"
    },
    {
      "id": "PHR-09",
      "name": "GreenPlus Pharmacy",
      "city": "Peshawar",
      "type": "Retail",
      "license": "DRAP-PHR-8391"
    },
    {
      "id": "PHR-10",
      "name": "HealthFirst Pharmacy",
      "city": "Multan",
      "type": "Retail",
      "license": "DRAP-PHR-8447"
    },
    {
      "id": "PHR-11",
      "name": "PIMS Hospital Pharmacy",
      "city": "Islamabad",
      "type": "Hospital",
      "license": "DRAP-PHR-8520"
    },
    {
      "id": "PHR-12",
      "name": "Quetta Medical Store",
      "city": "Quetta",
      "type": "Retail",
      "license": "DRAP-PHR-8613"
    }
  ],
  "batches": [
    {
      "id": "BAT-1001",
      "batchNo": "NO2501-100",
      "drug": "Paracetamol",
      "form": "500 mg Tablets",
      "category": "Analgesic",
      "manufacturerId": "MFR-01",
      "manufactureDate": "2025-01-03",
      "expiryDate": "2027-01-03",
      "quantity": 18000,
      "status": "At Pharmacies",
      "chain": [
        {
          "stage": "Distributor",
          "refId": "DST-01",
          "date": "2025-01-09",
          "quantity": 18000
        },
        {
          "stage": "Distributor",
          "refId": "DST-05",
          "date": "2025-01-14",
          "quantity": 9000
        },
        {
          "stage": "Pharmacy",
          "refId": "PHR-01",
          "date": "2025-01-17",
          "quantity": 9000
        },
        {
          "stage": "Pharmacy",
          "refId": "PHR-04",
          "date": "2025-01-20",
          "quantity": 4500
        }
      ]
    },
    {
      "id": "BAT-1002",
      "batchNo": "HI2508-107",
      "drug": "Amoxicillin",
      "form": "250 mg Capsules",
      "category": "Antibiotic",
      "manufacturerId": "MFR-02",
      "manufactureDate": "2025-08-08",
      "expiryDate": "2027-08-08",
      "quantity": 12000,
      "status": "In Distribution",
      "chain": [
        {
          "stage": "Distributor",
          "refId": "DST-04",
          "date": "2025-08-14",
          "quantity": 12000
        },
        {
          "stage": "Pharmacy",
          "refId": "PHR-03",
          "date": "2025-08-22",
          "quantity": 4000
        },
        {
          "stage": "Pharmacy",
          "refId": "PHR-06",
          "date": "2025-08-25",
          "quantity": 4000
        },
        {
          "stage": "Pharmacy",
          "refId": "PHR-09",
          "date": "2025-08-28",
          "quantity": 2000
        }
      ]
    },
    {
      "id": "BAT-1003",
      "batchNo": "SE2603-114",
      "drug": "Azithromycin",
      "form": "500 mg Tablets",
      "category": "Antibiotic",
      "manufacturerId": "MFR-03",
      "manufactureDate": "2026-03-13",
      "expiryDate": "2028-03-13",
      "quantity": 45000,
      "status": "Recalled",
      "chain": [
        {
          "stage": "Distributor",
          "refId": "DST-07",
          "date": "2026-03-19",
          "quantity": 45000
        },
        {
          "stage": "Pharmacy",
          "refId": "PHR-05",
          "date": "2026-03-27",
          "quantity": 11250
        },
        {
          "stage": "Pharmacy",
          "refId": "PHR-08",
          "date": "2026-03-28",
          "quantity": 11250
        },
        {
          "stage": "Pharmacy",
          "refId": "PHR-11",
          "date": "2026-03-28",
          "quantity": 11250
        },
        {
          "stage": "Pharmacy",
          "refId": "PHR-02",
          "date": "2026-03-28",
          "quantity": 5625
        }
      ]
    },
    {
      "id": "BAT-1004",
      "batchNo": "GE2502-121",
      "drug": "Ciprofloxacin",
      "form": "500 mg Tablets",
      "category": "Antibiotic",
      "manufacturerId": "MFR-04",
      "manufactureDate": "2025-02-18",
      "expiryDate": "2027-02-18",
      "quantity": 30000,
      "status": "In Distribution",
      "chain": [
        {
          "stage": "Distributor",
          "refId": "DST-10",
          "date": "2025-02-24",
          "quantity": 30000
        },
        {
          "stage": "Distributor",
          "refId": "DST-04",
          "date": "2025-02-28",
          "quantity": 15000
        },
        {
          "stage": "Pharmacy",
          "refId": "PHR-07",
          "date": "2025-02-28",
          "quantity": 15000
        },
        {
          "stage": "Pharmacy",
          "refId": "PHR-10",
          "date": "2025-02-28",
          "quantity": 7500
        }
      ]
    },
    {
      "id": "BAT-1005",
      "batchNo": "AG2509-128",
      "drug": "Metformin",
      "form": "850 mg Tablets",
      "category": "Antidiabetic",
      "manufacturerId": "MFR-05",
      "manufactureDate": "2025-09-23",
      "expiryDate": "2027-09-23",
      "quantity": 30000,
      "status": "At Pharmacies",
      "chain": [
        {
          "stage": "Distributor",
          "refId": "DST-03",
          "date": "2025-09-28",
          "quantity": 30000
        },
        {
          "stage": "Pharmacy",
          "refId": "PHR-09",
          "date": "2025-09-28",
          "quantity": 10000
        },
        {
          "stage": "Pharmacy",
          "refId": "PHR-12",
          "date": "2025-09-28",
          "quantity": 10000
        },
        {
          "stage": "Pharmacy",
          "refId": "PHR-03",
          "date": "2025-09-28",
          "quantity": 5000
        }
      ]
    },
    {
      "id": "BAT-1006",
      "batchNo": "FE2604-135",
      "drug": "Amlodipine",
      "form": "5 mg Tablets",
      "category": "Antihypertensive",
      "manufacturerId": "MFR-06",
      "manufactureDate": "2023-07-15",
      "expiryDate": "2026-07-15",
      "quantity": 24000,
      "status": "Expired",
      "chain": [
        {
          "stage": "Distributor",
          "refId": "DST-06",
          "date": "2026-04-09",
          "quantity": 24000
        },
        {
          "stage": "Pharmacy",
          "refId": "PHR-11",
          "date": "2026-04-17",
          "quantity": 6000
        },
        {
          "stage": "Pharmacy",
          "refId": "PHR-02",
          "date": "2026-04-20",
          "quantity": 6000
        },
        {
          "stage": "Pharmacy",
          "refId": "PHR-05",
          "date": "2026-04-23",
          "quantity": 6000
        },
        {
          "stage": "Pharmacy",
          "refId": "PHR-08",
          "date": "2026-04-26",
          "quantity": 3000
        }
      ]
    },
    {
      "id": "BAT-1007",
      "batchNo": "SA2503-142",
      "drug": "Losartan",
      "form": "50 mg Tablets",
      "category": "Antihypertensive",
      "manufacturerId": "MFR-07",
      "manufactureDate": "2025-03-08",
      "expiryDate": "2027-03-08",
      "quantity": 18000,
      "status": "At Pharmacies",
      "chain": [
        {
          "stage": "Distributor",
          "refId": "DST-09",
          "date": "2025-03-14",
          "quantity": 18000
        },
        {
          "stage": "Distributor",
          "refId": "DST-03",
          "date": "2025-03-19",
          "quantity": 9000
        },
        {
          "stage": "Pharmacy",
          "refId": "PHR-01",
          "date": "2025-03-22",
          "quantity": 9000
        },
        {
          "stage": "Pharmacy",
          "refId": "PHR-04",
          "date": "2025-03-25",
          "quantity": 4500
        }
      ]
    },
    {
      "id": "BAT-1008",
      "batchNo": "MA2510-149",
      "drug": "Omeprazole",
      "form": "20 mg Capsules",
      "category": "Proton Pump Inhibitor",
      "manufacturerId": "MFR-08",
      "manufactureDate": "2025-10-13",
      "expiryDate": "2027-10-13",
      "quantity": 18000,
      "status": "Recalled",
      "chain": [
        {
          "stage": "Distributor",
          "refId": "DST-02",
          "date": "2025-10-19",
          "quantity": 18000
        },
        {
          "stage": "Pharmacy",
          "refId": "PHR-03",
          "date": "2025-10-27",
          "quantity": 6000
        },
        {
          "stage": "Pharmacy",
          "refId": "PHR-06",
          "date": "2025-10-28",
          "quantity": 6000
        },
        {
          "stage": "Pharmacy",
          "refId": "PHR-09",
          "date": "2025-10-28",
          "quantity": 3000
        }
      ]
    },
    {
      "id": "BAT-1009",
      "batchNo": "NO2605-156",
      "drug": "Ibuprofen",
      "form": "400 mg Tablets",
      "category": "NSAID",
      "manufacturerId": "MFR-01",
      "manufactureDate": "2026-05-18",
      "expiryDate": "2028-05-18",
      "quantity": 80000,
      "status": "At Pharmacies",
      "chain": [
        {
          "stage": "Distributor",
          "refId": "DST-05",
          "date": "2026-05-24",
          "quantity": 80000
        },
        {
          "stage": "Pharmacy",
          "refId": "PHR-05",
          "date": "2026-05-28",
          "quantity": 20000
        },
        {
          "stage": "Pharmacy",
          "refId": "PHR-08",
          "date": "2026-05-28",
          "quantity": 20000
        },
        {
          "stage": "Pharmacy",
          "refId": "PHR-11",
          "date": "2026-05-28",
          "quantity": 20000
        },
        {
          "stage": "Pharmacy",
          "refId": "PHR-02",
          "date": "2026-05-28",
          "quantity": 10000
        }
      ]
    },
    {
      "id": "BAT-1010",
      "batchNo": "HI2504-163",
      "drug": "Cetirizine",
      "form": "10 mg Tablets",
      "category": "Antihistamine",
      "manufacturerId": "MFR-02",
      "manufactureDate": "2025-04-23",
      "expiryDate": "2027-04-23",
      "quantity": 12000,
      "status": "In Distribution",
      "chain": [
        {
          "stage": "Distributor",
          "refId": "DST-08",
          "date": "2025-04-28",
          "quantity": 12000
        },
        {
          "stage": "Distributor",
          "refId": "DST-02",
          "date": "2025-04-28",
          "quantity": 6000
        },
        {
          "stage": "Pharmacy",
          "refId": "PHR-07",
          "date": "2025-04-28",
          "quantity": 6000
        },
        {
          "stage": "Pharmacy",
          "refId": "PHR-10",
          "date": "2025-04-28",
          "quantity": 3000
        }
      ]
    },
    {
      "id": "BAT-1011",
      "batchNo": "SE2511-170",
      "drug": "Atorvastatin",
      "form": "20 mg Tablets",
      "category": "Statin",
      "manufacturerId": "MFR-03",
      "manufactureDate": "2025-11-03",
      "expiryDate": "2027-11-03",
      "quantity": 12000,
      "status": "At Pharmacies",
      "chain": [
        {
          "stage": "Distributor",
          "refId": "DST-01",
          "date": "2025-11-09",
          "quantity": 12000
        },
        {
          "stage": "Pharmacy",
          "refId": "PHR-09",
          "date": "2025-11-17",
          "quantity": 4000
        },
        {
          "stage": "Pharmacy",
          "refId": "PHR-12",
          "date": "2025-11-20",
          "quantity": 4000
        },
        {
          "stage": "Pharmacy",
          "refId": "PHR-03",
          "date": "2025-11-23",
          "quantity": 2000
        }
      ]
    },
    {
      "id": "BAT-1012",
      "batchNo": "GE2606-177",
      "drug": "Salbutamol",
      "form": "100 mcg Inhaler",
      "category": "Bronchodilator",
      "manufacturerId": "MFR-04",
      "manufactureDate": "2026-06-08",
      "expiryDate": "2028-06-08",
      "quantity": 18000,
      "status": "Quarantined",
      "chain": [
        {
          "stage": "Distributor",
          "refId": "DST-04",
          "date": "2026-06-14",
          "quantity": 18000
        },
        {
          "stage": "Pharmacy",
          "refId": "PHR-11",
          "date": "2026-06-22",
          "quantity": 4500
        },
        {
          "stage": "Pharmacy",
          "refId": "PHR-02",
          "date": "2026-06-25",
          "quantity": 4500
        },
        {
          "stage": "Pharmacy",
          "refId": "PHR-05",
          "date": "2026-06-28",
          "quantity": 4500
        },
        {
          "stage": "Pharmacy",
          "refId": "PHR-08",
          "date": "2026-06-28",
          "quantity": 2250
        }
      ]
    },
    {
      "id": "BAT-1013",
      "batchNo": "AG2505-184",
      "drug": "Insulin Glargine",
      "form": "100 IU/ml Injection",
      "category": "Antidiabetic",
      "manufacturerId": "MFR-05",
      "manufactureDate": "2025-05-13",
      "expiryDate": "2027-05-13",
      "quantity": 30000,
      "status": "At Pharmacies",
      "chain": [
        {
          "stage": "Distributor",
          "refId": "DST-07",
          "date": "2025-05-19",
          "quantity": 30000
        },
        {
          "stage": "Distributor",
          "refId": "DST-01",
          "date": "2025-05-24",
          "quantity": 15000
        },
        {
          "stage": "Pharmacy",
          "refId": "PHR-01",
          "date": "2025-05-27",
          "quantity": 15000
        },
        {
          "stage": "Pharmacy",
          "refId": "PHR-04",
          "date": "2025-05-28",
          "quantity": 7500
        }
      ]
    },
    {
      "id": "BAT-1014",
      "batchNo": "FE2512-191",
      "drug": "Ceftriaxone",
      "form": "1 g Injection",
      "category": "Antibiotic",
      "manufacturerId": "MFR-06",
      "manufactureDate": "2025-12-18",
      "expiryDate": "2027-12-18",
      "quantity": 30000,
      "status": "In Distribution",
      "chain": [
        {
          "stage": "Distributor",
          "refId": "DST-10",
          "date": "2025-12-24",
          "quantity": 30000
        },
        {
          "stage": "Pharmacy",
          "refId": "PHR-03",
          "date": "2025-12-28",
          "quantity": 10000
        },
        {
          "stage": "Pharmacy",
          "refId": "PHR-06",
          "date": "2025-12-28",
          "quantity": 10000
        },
        {
          "stage": "Pharmacy",
          "refId": "PHR-09",
          "date": "2025-12-28",
          "quantity": 5000
        }
      ]
    },
    {
      "id": "BAT-1015",
      "batchNo": "SA2607-198",
      "drug": "Diclofenac Sodium",
      "form": "50 mg Tablets",
      "category": "NSAID",
      "manufacturerId": "MFR-07",
      "manufactureDate": "2026-07-23",
      "expiryDate": "2028-07-23",
      "quantity": 12000,
      "status": "At Pharmacies",
      "chain": [
        {
          "stage": "Distributor",
          "refId": "DST-03",
          "date": "2026-07-28",
          "quantity": 12000
        },
        {
          "stage": "Pharmacy",
          "refId": "PHR-05",
          "date": "2026-07-28",
          "quantity": 3000
        },
        {
          "stage": "Pharmacy",
          "refId": "PHR-08",
          "date": "2026-07-28",
          "quantity": 3000
        },
        {
          "stage": "Pharmacy",
          "refId": "PHR-11",
          "date": "2026-07-28",
          "quantity": 3000
        },
        {
          "stage": "Pharmacy",
          "refId": "PHR-02",
          "date": "2026-07-28",
          "quantity": 1500
        }
      ]
    },
    {
      "id": "BAT-1016",
      "batchNo": "MA2506-205",
      "drug": "Montelukast",
      "form": "10 mg Tablets",
      "category": "Antiasthmatic",
      "manufacturerId": "MFR-08",
      "manufactureDate": "2025-06-03",
      "expiryDate": "2027-06-03",
      "quantity": 30000,
      "status": "In Distribution",
      "chain": [
        {
          "stage": "Distributor",
          "refId": "DST-06",
          "date": "2025-06-09",
          "quantity": 30000
        },
        {
          "stage": "Distributor",
          "refId": "DST-10",
          "date": "2025-06-14",
          "quantity": 15000
        },
        {
          "stage": "Pharmacy",
          "refId": "PHR-07",
          "date": "2025-06-17",
          "quantity": 15000
        },
        {
          "stage": "Pharmacy",
          "refId": "PHR-10",
          "date": "2025-06-20",
          "quantity": 7500
        }
      ]
    },
    {
      "id": "BAT-1017",
      "batchNo": "NO2601-212",
      "drug": "Esomeprazole",
      "form": "40 mg Tablets",
      "category": "Proton Pump Inhibitor",
      "manufacturerId": "MFR-01",
      "manufactureDate": "2026-01-08",
      "expiryDate": "2028-01-08",
      "quantity": 80000,
      "status": "At Pharmacies",
      "chain": [
        {
          "stage": "Distributor",
          "refId": "DST-09",
          "date": "2026-01-14",
          "quantity": 80000
        },
        {
          "stage": "Pharmacy",
          "refId": "PHR-09",
          "date": "2026-01-22",
          "quantity": 26666
        },
        {
          "stage": "Pharmacy",
          "refId": "PHR-12",
          "date": "2026-01-25",
          "quantity": 26667
        },
        {
          "stage": "Pharmacy",
          "refId": "PHR-03",
          "date": "2026-01-28",
          "quantity": 13333
        }
      ]
    },
    {
      "id": "BAT-1018",
      "batchNo": "HI2608-219",
      "drug": "Levothyroxine",
      "form": "50 mcg Tablets",
      "category": "Thyroid Hormone",
      "manufacturerId": "MFR-02",
      "manufactureDate": "2023-07-15",
      "expiryDate": "2026-07-15",
      "quantity": 30000,
      "status": "Expired",
      "chain": [
        {
          "stage": "Distributor",
          "refId": "DST-02",
          "date": "2026-08-19",
          "quantity": 30000
        },
        {
          "stage": "Pharmacy",
          "refId": "PHR-11",
          "date": "2026-08-27",
          "quantity": 7500
        },
        {
          "stage": "Pharmacy",
          "refId": "PHR-02",
          "date": "2026-08-28",
          "quantity": 7500
        },
        {
          "stage": "Pharmacy",
          "refId": "PHR-05",
          "date": "2026-08-28",
          "quantity": 7500
        },
        {
          "stage": "Pharmacy",
          "refId": "PHR-08",
          "date": "2026-08-28",
          "quantity": 3750
        }
      ]
    },
    {
      "id": "BAT-1019",
      "batchNo": "SE2507-226",
      "drug": "Gabapentin",
      "form": "300 mg Capsules",
      "category": "Antiepileptic",
      "manufacturerId": "MFR-03",
      "manufactureDate": "2025-07-18",
      "expiryDate": "2027-07-18",
      "quantity": 100000,
      "status": "At Pharmacies",
      "chain": [
        {
          "stage": "Distributor",
          "refId": "DST-05",
          "date": "2025-07-24",
          "quantity": 100000
        },
        {
          "stage": "Distributor",
          "refId": "DST-09",
          "date": "2025-07-28",
          "quantity": 50000
        },
        {
          "stage": "Pharmacy",
          "refId": "PHR-01",
          "date": "2025-07-28",
          "quantity": 50000
        },
        {
          "stage": "Pharmacy",
          "refId": "PHR-04",
          "date": "2025-07-28",
          "quantity": 25000
        }
      ]
    },
    {
      "id": "BAT-1020",
      "batchNo": "GE2602-233",
      "drug": "Hydrochlorothiazide",
      "form": "25 mg Tablets",
      "category": "Diuretic",
      "manufacturerId": "MFR-04",
      "manufactureDate": "2026-02-23",
      "expiryDate": "2028-02-23",
      "quantity": 45000,
      "status": "In Distribution",
      "chain": [
        {
          "stage": "Distributor",
          "refId": "DST-08",
          "date": "2026-02-28",
          "quantity": 45000
        },
        {
          "stage": "Pharmacy",
          "refId": "PHR-03",
          "date": "2026-02-28",
          "quantity": 15000
        },
        {
          "stage": "Pharmacy",
          "refId": "PHR-06",
          "date": "2026-02-28",
          "quantity": 15000
        },
        {
          "stage": "Pharmacy",
          "refId": "PHR-09",
          "date": "2026-02-28",
          "quantity": 7500
        }
      ]
    },
    {
      "id": "BAT-1021",
      "batchNo": "AG2501-240",
      "drug": "Paracetamol",
      "form": "500 mg Tablets",
      "category": "Analgesic",
      "manufacturerId": "MFR-05",
      "manufactureDate": "2025-01-03",
      "expiryDate": "2027-01-03",
      "quantity": 12000,
      "status": "At Pharmacies",
      "chain": [
        {
          "stage": "Distributor",
          "refId": "DST-01",
          "date": "2025-01-09",
          "quantity": 12000
        },
        {
          "stage": "Pharmacy",
          "refId": "PHR-05",
          "date": "2025-01-17",
          "quantity": 3000
        },
        {
          "stage": "Pharmacy",
          "refId": "PHR-08",
          "date": "2025-01-20",
          "quantity": 3000
        },
        {
          "stage": "Pharmacy",
          "refId": "PHR-11",
          "date": "2025-01-23",
          "quantity": 3000
        },
        {
          "stage": "Pharmacy",
          "refId": "PHR-02",
          "date": "2025-01-26",
          "quantity": 1500
        }
      ]
    },
    {
      "id": "BAT-1022",
      "batchNo": "FE2508-247",
      "drug": "Amoxicillin",
      "form": "250 mg Capsules",
      "category": "Antibiotic",
      "manufacturerId": "MFR-06",
      "manufactureDate": "2025-08-08",
      "expiryDate": "2027-08-08",
      "quantity": 24000,
      "status": "In Distribution",
      "chain": [
        {
          "stage": "Distributor",
          "refId": "DST-04",
          "date": "2025-08-14",
          "quantity": 24000
        },
        {
          "stage": "Distributor",
          "refId": "DST-08",
          "date": "2025-08-19",
          "quantity": 12000
        },
        {
          "stage": "Pharmacy",
          "refId": "PHR-07",
          "date": "2025-08-22",
          "quantity": 12000
        },
        {
          "stage": "Pharmacy",
          "refId": "PHR-10",
          "date": "2025-08-25",
          "quantity": 6000
        }
      ]
    },
    {
      "id": "BAT-1023",
      "batchNo": "SA2603-254",
      "drug": "Azithromycin",
      "form": "500 mg Tablets",
      "category": "Antibiotic",
      "manufacturerId": "MFR-07",
      "manufactureDate": "2026-03-13",
      "expiryDate": "2028-03-13",
      "quantity": 80000,
      "status": "Recalled",
      "chain": [
        {
          "stage": "Distributor",
          "refId": "DST-07",
          "date": "2026-03-19",
          "quantity": 80000
        },
        {
          "stage": "Pharmacy",
          "refId": "PHR-09",
          "date": "2026-03-27",
          "quantity": 26666
        },
        {
          "stage": "Pharmacy",
          "refId": "PHR-12",
          "date": "2026-03-28",
          "quantity": 26667
        },
        {
          "stage": "Pharmacy",
          "refId": "PHR-03",
          "date": "2026-03-28",
          "quantity": 13333
        }
      ]
    },
    {
      "id": "BAT-1024",
      "batchNo": "MA2502-261",
      "drug": "Ciprofloxacin",
      "form": "500 mg Tablets",
      "category": "Antibiotic",
      "manufacturerId": "MFR-08",
      "manufactureDate": "2025-02-18",
      "expiryDate": "2027-02-18",
      "quantity": 60000,
      "status": "Quarantined",
      "chain": [
        {
          "stage": "Distributor",
          "refId": "DST-10",
          "date": "2025-02-24",
          "quantity": 60000
        },
        {
          "stage": "Pharmacy",
          "refId": "PHR-11",
          "date": "2025-02-28",
          "quantity": 15000
        },
        {
          "stage": "Pharmacy",
          "refId": "PHR-02",
          "date": "2025-02-28",
          "quantity": 15000
        },
        {
          "stage": "Pharmacy",
          "refId": "PHR-05",
          "date": "2025-02-28",
          "quantity": 15000
        },
        {
          "stage": "Pharmacy",
          "refId": "PHR-08",
          "date": "2025-02-28",
          "quantity": 7500
        }
      ]
    },
    {
      "id": "BAT-1025",
      "batchNo": "NO2509-268",
      "drug": "Metformin",
      "form": "850 mg Tablets",
      "category": "Antidiabetic",
      "manufacturerId": "MFR-01",
      "manufactureDate": "2025-09-23",
      "expiryDate": "2027-09-23",
      "quantity": 45000,
      "status": "At Pharmacies",
      "chain": [
        {
          "stage": "Distributor",
          "refId": "DST-03",
          "date": "2025-09-28",
          "quantity": 45000
        },
        {
          "stage": "Distributor",
          "refId": "DST-07",
          "date": "2025-09-28",
          "quantity": 22500
        },
        {
          "stage": "Pharmacy",
          "refId": "PHR-01",
          "date": "2025-09-28",
          "quantity": 22500
        },
        {
          "stage": "Pharmacy",
          "refId": "PHR-04",
          "date": "2025-09-28",
          "quantity": 11250
        }
      ]
    },
    {
      "id": "BAT-1026",
      "batchNo": "HI2604-275",
      "drug": "Amlodipine",
      "form": "5 mg Tablets",
      "category": "Antihypertensive",
      "manufacturerId": "MFR-02",
      "manufactureDate": "2026-04-03",
      "expiryDate": "2028-04-03",
      "quantity": 24000,
      "status": "In Distribution",
      "chain": [
        {
          "stage": "Distributor",
          "refId": "DST-06",
          "date": "2026-04-09",
          "quantity": 24000
        },
        {
          "stage": "Pharmacy",
          "refId": "PHR-03",
          "date": "2026-04-17",
          "quantity": 8000
        },
        {
          "stage": "Pharmacy",
          "refId": "PHR-06",
          "date": "2026-04-20",
          "quantity": 8000
        },
        {
          "stage": "Pharmacy",
          "refId": "PHR-09",
          "date": "2026-04-23",
          "quantity": 4000
        }
      ]
    },
    {
      "id": "BAT-1027",
      "batchNo": "SE2503-282",
      "drug": "Losartan",
      "form": "50 mg Tablets",
      "category": "Antihypertensive",
      "manufacturerId": "MFR-03",
      "manufactureDate": "2025-03-08",
      "expiryDate": "2027-03-08",
      "quantity": 30000,
      "status": "Recalled",
      "chain": [
        {
          "stage": "Distributor",
          "refId": "DST-09",
          "date": "2025-03-14",
          "quantity": 30000
        },
        {
          "stage": "Pharmacy",
          "refId": "PHR-05",
          "date": "2025-03-22",
          "quantity": 7500
        },
        {
          "stage": "Pharmacy",
          "refId": "PHR-08",
          "date": "2025-03-25",
          "quantity": 7500
        },
        {
          "stage": "Pharmacy",
          "refId": "PHR-11",
          "date": "2025-03-28",
          "quantity": 7500
        },
        {
          "stage": "Pharmacy",
          "refId": "PHR-02",
          "date": "2025-03-28",
          "quantity": 3750
        }
      ]
    },
    {
      "id": "BAT-1028",
      "batchNo": "GE2510-289",
      "drug": "Omeprazole",
      "form": "20 mg Capsules",
      "category": "Proton Pump Inhibitor",
      "manufacturerId": "MFR-04",
      "manufactureDate": "2025-10-13",
      "expiryDate": "2027-10-13",
      "quantity": 60000,
      "status": "In Distribution",
      "chain": [
        {
          "stage": "Distributor",
          "refId": "DST-02",
          "date": "2025-10-19",
          "quantity": 60000
        },
        {
          "stage": "Distributor",
          "refId": "DST-06",
          "date": "2025-10-24",
          "quantity": 30000
        },
        {
          "stage": "Pharmacy",
          "refId": "PHR-07",
          "date": "2025-10-27",
          "quantity": 30000
        },
        {
          "stage": "Pharmacy",
          "refId": "PHR-10",
          "date": "2025-10-28",
          "quantity": 15000
        }
      ]
    },
    {
      "id": "BAT-1029",
      "batchNo": "AG2605-296",
      "drug": "Ibuprofen",
      "form": "400 mg Tablets",
      "category": "NSAID",
      "manufacturerId": "MFR-05",
      "manufactureDate": "2026-05-18",
      "expiryDate": "2028-05-18",
      "quantity": 18000,
      "status": "At Pharmacies",
      "chain": [
        {
          "stage": "Distributor",
          "refId": "DST-05",
          "date": "2026-05-24",
          "quantity": 18000
        },
        {
          "stage": "Pharmacy",
          "refId": "PHR-09",
          "date": "2026-05-28",
          "quantity": 6000
        },
        {
          "stage": "Pharmacy",
          "refId": "PHR-12",
          "date": "2026-05-28",
          "quantity": 6000
        },
        {
          "stage": "Pharmacy",
          "refId": "PHR-03",
          "date": "2026-05-28",
          "quantity": 3000
        }
      ]
    },
    {
      "id": "BAT-1030",
      "batchNo": "FE2504-303",
      "drug": "Cetirizine",
      "form": "10 mg Tablets",
      "category": "Antihistamine",
      "manufacturerId": "MFR-06",
      "manufactureDate": "2023-07-15",
      "expiryDate": "2026-07-15",
      "quantity": 18000,
      "status": "Expired",
      "chain": [
        {
          "stage": "Distributor",
          "refId": "DST-08",
          "date": "2025-04-28",
          "quantity": 18000
        },
        {
          "stage": "Pharmacy",
          "refId": "PHR-11",
          "date": "2025-04-28",
          "quantity": 4500
        },
        {
          "stage": "Pharmacy",
          "refId": "PHR-02",
          "date": "2025-04-28",
          "quantity": 4500
        },
        {
          "stage": "Pharmacy",
          "refId": "PHR-05",
          "date": "2025-04-28",
          "quantity": 4500
        },
        {
          "stage": "Pharmacy",
          "refId": "PHR-08",
          "date": "2025-04-28",
          "quantity": 2250
        }
      ]
    },
    {
      "id": "BAT-1031",
      "batchNo": "SA2511-310",
      "drug": "Atorvastatin",
      "form": "20 mg Tablets",
      "category": "Statin",
      "manufacturerId": "MFR-07",
      "manufactureDate": "2025-11-03",
      "expiryDate": "2027-11-03",
      "quantity": 80000,
      "status": "At Pharmacies",
      "chain": [
        {
          "stage": "Distributor",
          "refId": "DST-01",
          "date": "2025-11-09",
          "quantity": 80000
        },
        {
          "stage": "Distributor",
          "refId": "DST-05",
          "date": "2025-11-14",
          "quantity": 40000
        },
        {
          "stage": "Pharmacy",
          "refId": "PHR-01",
          "date": "2025-11-17",
          "quantity": 40000
        },
        {
          "stage": "Pharmacy",
          "refId": "PHR-04",
          "date": "2025-11-20",
          "quantity": 20000
        }
      ]
    },
    {
      "id": "BAT-1032",
      "batchNo": "MA2606-317",
      "drug": "Salbutamol",
      "form": "100 mcg Inhaler",
      "category": "Bronchodilator",
      "manufacturerId": "MFR-08",
      "manufactureDate": "2026-06-08",
      "expiryDate": "2028-06-08",
      "quantity": 18000,
      "status": "In Distribution",
      "chain": [
        {
          "stage": "Distributor",
          "refId": "DST-04",
          "date": "2026-06-14",
          "quantity": 18000
        },
        {
          "stage": "Pharmacy",
          "refId": "PHR-03",
          "date": "2026-06-22",
          "quantity": 6000
        },
        {
          "stage": "Pharmacy",
          "refId": "PHR-06",
          "date": "2026-06-25",
          "quantity": 6000
        },
        {
          "stage": "Pharmacy",
          "refId": "PHR-09",
          "date": "2026-06-28",
          "quantity": 3000
        }
      ]
    },
    {
      "id": "BAT-1033",
      "batchNo": "NO2505-324",
      "drug": "Insulin Glargine",
      "form": "100 IU/ml Injection",
      "category": "Antidiabetic",
      "manufacturerId": "MFR-01",
      "manufactureDate": "2025-05-13",
      "expiryDate": "2027-05-13",
      "quantity": 60000,
      "status": "At Pharmacies",
      "chain": [
        {
          "stage": "Distributor",
          "refId": "DST-07",
          "date": "2025-05-19",
          "quantity": 60000
        },
        {
          "stage": "Pharmacy",
          "refId": "PHR-05",
          "date": "2025-05-27",
          "quantity": 15000
        },
        {
          "stage": "Pharmacy",
          "refId": "PHR-08",
          "date": "2025-05-28",
          "quantity": 15000
        },
        {
          "stage": "Pharmacy",
          "refId": "PHR-11",
          "date": "2025-05-28",
          "quantity": 15000
        },
        {
          "stage": "Pharmacy",
          "refId": "PHR-02",
          "date": "2025-05-28",
          "quantity": 7500
        }
      ]
    },
    {
      "id": "BAT-1034",
      "batchNo": "HI2512-331",
      "drug": "Ceftriaxone",
      "form": "1 g Injection",
      "category": "Antibiotic",
      "manufacturerId": "MFR-02",
      "manufactureDate": "2025-12-18",
      "expiryDate": "2027-12-18",
      "quantity": 60000,
      "status": "In Distribution",
      "chain": [
        {
          "stage": "Distributor",
          "refId": "DST-10",
          "date": "2025-12-24",
          "quantity": 60000
        },
        {
          "stage": "Distributor",
          "refId": "DST-04",
          "date": "2025-12-28",
          "quantity": 30000
        },
        {
          "stage": "Pharmacy",
          "refId": "PHR-07",
          "date": "2025-12-28",
          "quantity": 30000
        },
        {
          "stage": "Pharmacy",
          "refId": "PHR-10",
          "date": "2025-12-28",
          "quantity": 15000
        }
      ]
    },
    {
      "id": "BAT-1035",
      "batchNo": "SE2607-338",
      "drug": "Diclofenac Sodium",
      "form": "50 mg Tablets",
      "category": "NSAID",
      "manufacturerId": "MFR-03",
      "manufactureDate": "2026-07-23",
      "expiryDate": "2028-07-23",
      "quantity": 45000,
      "status": "Recalled",
      "chain": [
        {
          "stage": "Distributor",
          "refId": "DST-03",
          "date": "2026-07-28",
          "quantity": 45000
        },
        {
          "stage": "Pharmacy",
          "refId": "PHR-09",
          "date": "2026-07-28",
          "quantity": 15000
        },
        {
          "stage": "Pharmacy",
          "refId": "PHR-12",
          "date": "2026-07-28",
          "quantity": 15000
        },
        {
          "stage": "Pharmacy",
          "refId": "PHR-03",
          "date": "2026-07-28",
          "quantity": 7500
        }
      ]
    },
    {
      "id": "BAT-1036",
      "batchNo": "GE2506-345",
      "drug": "Montelukast",
      "form": "10 mg Tablets",
      "category": "Antiasthmatic",
      "manufacturerId": "MFR-04",
      "manufactureDate": "2025-06-03",
      "expiryDate": "2027-06-03",
      "quantity": 12000,
      "status": "Depleted",
      "chain": [
        {
          "stage": "Distributor",
          "refId": "DST-06",
          "date": "2025-06-09",
          "quantity": 12000
        },
        {
          "stage": "Pharmacy",
          "refId": "PHR-11",
          "date": "2025-06-17",
          "quantity": 3000
        },
        {
          "stage": "Pharmacy",
          "refId": "PHR-02",
          "date": "2025-06-20",
          "quantity": 3000
        },
        {
          "stage": "Pharmacy",
          "refId": "PHR-05",
          "date": "2025-06-23",
          "quantity": 3000
        },
        {
          "stage": "Pharmacy",
          "refId": "PHR-08",
          "date": "2025-06-26",
          "quantity": 1500
        }
      ]
    },
    {
      "id": "BAT-1037",
      "batchNo": "AG2601-352",
      "drug": "Esomeprazole",
      "form": "40 mg Tablets",
      "category": "Proton Pump Inhibitor",
      "manufacturerId": "MFR-05",
      "manufactureDate": "2026-01-08",
      "expiryDate": "2028-01-08",
      "quantity": 100000,
      "status": "At Pharmacies",
      "chain": [
        {
          "stage": "Distributor",
          "refId": "DST-09",
          "date": "2026-01-14",
          "quantity": 100000
        },
        {
          "stage": "Distributor",
          "refId": "DST-03",
          "date": "2026-01-19",
          "quantity": 50000
        },
        {
          "stage": "Pharmacy",
          "refId": "PHR-01",
          "date": "2026-01-22",
          "quantity": 50000
        },
        {
          "stage": "Pharmacy",
          "refId": "PHR-04",
          "date": "2026-01-25",
          "quantity": 25000
        }
      ]
    },
    {
      "id": "BAT-1038",
      "batchNo": "FE2608-359",
      "drug": "Levothyroxine",
      "form": "50 mcg Tablets",
      "category": "Thyroid Hormone",
      "manufacturerId": "MFR-06",
      "manufactureDate": "2026-08-13",
      "expiryDate": "2028-08-13",
      "quantity": 18000,
      "status": "In Distribution",
      "chain": [
        {
          "stage": "Distributor",
          "refId": "DST-02",
          "date": "2026-08-19",
          "quantity": 18000
        },
        {
          "stage": "Pharmacy",
          "refId": "PHR-03",
          "date": "2026-08-27",
          "quantity": 6000
        },
        {
          "stage": "Pharmacy",
          "refId": "PHR-06",
          "date": "2026-08-28",
          "quantity": 6000
        },
        {
          "stage": "Pharmacy",
          "refId": "PHR-09",
          "date": "2026-08-28",
          "quantity": 3000
        }
      ]
    },
    {
      "id": "BAT-1039",
      "batchNo": "SA2507-366",
      "drug": "Gabapentin",
      "form": "300 mg Capsules",
      "category": "Antiepileptic",
      "manufacturerId": "MFR-07",
      "manufactureDate": "2025-07-18",
      "expiryDate": "2027-07-18",
      "quantity": 80000,
      "status": "At Pharmacies",
      "chain": [
        {
          "stage": "Distributor",
          "refId": "DST-05",
          "date": "2025-07-24",
          "quantity": 80000
        },
        {
          "stage": "Pharmacy",
          "refId": "PHR-05",
          "date": "2025-07-28",
          "quantity": 20000
        },
        {
          "stage": "Pharmacy",
          "refId": "PHR-08",
          "date": "2025-07-28",
          "quantity": 20000
        },
        {
          "stage": "Pharmacy",
          "refId": "PHR-11",
          "date": "2025-07-28",
          "quantity": 20000
        },
        {
          "stage": "Pharmacy",
          "refId": "PHR-02",
          "date": "2025-07-28",
          "quantity": 10000
        }
      ]
    },
    {
      "id": "BAT-1040",
      "batchNo": "MA2602-373",
      "drug": "Hydrochlorothiazide",
      "form": "25 mg Tablets",
      "category": "Diuretic",
      "manufacturerId": "MFR-08",
      "manufactureDate": "2026-02-23",
      "expiryDate": "2028-02-23",
      "quantity": 18000,
      "status": "In Distribution",
      "chain": [
        {
          "stage": "Distributor",
          "refId": "DST-08",
          "date": "2026-02-28",
          "quantity": 18000
        },
        {
          "stage": "Distributor",
          "refId": "DST-02",
          "date": "2026-02-28",
          "quantity": 9000
        },
        {
          "stage": "Pharmacy",
          "refId": "PHR-07",
          "date": "2026-02-28",
          "quantity": 9000
        },
        {
          "stage": "Pharmacy",
          "refId": "PHR-10",
          "date": "2026-02-28",
          "quantity": 4500
        }
      ]
    },
    {
      "id": "BAT-1041",
      "batchNo": "NO2501-380",
      "drug": "Paracetamol",
      "form": "500 mg Tablets",
      "category": "Analgesic",
      "manufacturerId": "MFR-01",
      "manufactureDate": "2025-01-03",
      "expiryDate": "2027-01-03",
      "quantity": 45000,
      "status": "At Pharmacies",
      "chain": [
        {
          "stage": "Distributor",
          "refId": "DST-01",
          "date": "2025-01-09",
          "quantity": 45000
        },
        {
          "stage": "Pharmacy",
          "refId": "PHR-09",
          "date": "2025-01-17",
          "quantity": 15000
        },
        {
          "stage": "Pharmacy",
          "refId": "PHR-12",
          "date": "2025-01-20",
          "quantity": 15000
        },
        {
          "stage": "Pharmacy",
          "refId": "PHR-03",
          "date": "2025-01-23",
          "quantity": 7500
        }
      ]
    },
    {
      "id": "BAT-1042",
      "batchNo": "HI2508-387",
      "drug": "Amoxicillin",
      "form": "250 mg Capsules",
      "category": "Antibiotic",
      "manufacturerId": "MFR-02",
      "manufactureDate": "2025-08-08",
      "expiryDate": "2027-08-08",
      "quantity": 60000,
      "status": "Depleted",
      "chain": [
        {
          "stage": "Distributor",
          "refId": "DST-04",
          "date": "2025-08-14",
          "quantity": 60000
        },
        {
          "stage": "Pharmacy",
          "refId": "PHR-11",
          "date": "2025-08-22",
          "quantity": 15000
        },
        {
          "stage": "Pharmacy",
          "refId": "PHR-02",
          "date": "2025-08-25",
          "quantity": 15000
        },
        {
          "stage": "Pharmacy",
          "refId": "PHR-05",
          "date": "2025-08-28",
          "quantity": 15000
        },
        {
          "stage": "Pharmacy",
          "refId": "PHR-08",
          "date": "2025-08-28",
          "quantity": 7500
        }
      ]
    },
    {
      "id": "BAT-1043",
      "batchNo": "SE2603-394",
      "drug": "Azithromycin",
      "form": "500 mg Tablets",
      "category": "Antibiotic",
      "manufacturerId": "MFR-03",
      "manufactureDate": "2026-03-13",
      "expiryDate": "2028-03-13",
      "quantity": 30000,
      "status": "At Pharmacies",
      "chain": [
        {
          "stage": "Distributor",
          "refId": "DST-07",
          "date": "2026-03-19",
          "quantity": 30000
        },
        {
          "stage": "Distributor",
          "refId": "DST-01",
          "date": "2026-03-24",
          "quantity": 15000
        },
        {
          "stage": "Pharmacy",
          "refId": "PHR-01",
          "date": "2026-03-27",
          "quantity": 15000
        },
        {
          "stage": "Pharmacy",
          "refId": "PHR-04",
          "date": "2026-03-28",
          "quantity": 7500
        }
      ]
    },
    {
      "id": "BAT-1044",
      "batchNo": "GE2502-401",
      "drug": "Ciprofloxacin",
      "form": "500 mg Tablets",
      "category": "Antibiotic",
      "manufacturerId": "MFR-04",
      "manufactureDate": "2025-02-18",
      "expiryDate": "2027-02-18",
      "quantity": 18000,
      "status": "In Distribution",
      "chain": [
        {
          "stage": "Distributor",
          "refId": "DST-10",
          "date": "2025-02-24",
          "quantity": 18000
        },
        {
          "stage": "Pharmacy",
          "refId": "PHR-03",
          "date": "2025-02-28",
          "quantity": 6000
        },
        {
          "stage": "Pharmacy",
          "refId": "PHR-06",
          "date": "2025-02-28",
          "quantity": 6000
        },
        {
          "stage": "Pharmacy",
          "refId": "PHR-09",
          "date": "2025-02-28",
          "quantity": 3000
        }
      ]
    },
    {
      "id": "BAT-1045",
      "batchNo": "AG2509-408",
      "drug": "Metformin",
      "form": "850 mg Tablets",
      "category": "Antidiabetic",
      "manufacturerId": "MFR-05",
      "manufactureDate": "2025-09-23",
      "expiryDate": "2027-09-23",
      "quantity": 12000,
      "status": "At Pharmacies",
      "chain": [
        {
          "stage": "Distributor",
          "refId": "DST-03",
          "date": "2025-09-28",
          "quantity": 12000
        },
        {
          "stage": "Pharmacy",
          "refId": "PHR-05",
          "date": "2025-09-28",
          "quantity": 3000
        },
        {
          "stage": "Pharmacy",
          "refId": "PHR-08",
          "date": "2025-09-28",
          "quantity": 3000
        },
        {
          "stage": "Pharmacy",
          "refId": "PHR-11",
          "date": "2025-09-28",
          "quantity": 3000
        },
        {
          "stage": "Pharmacy",
          "refId": "PHR-02",
          "date": "2025-09-28",
          "quantity": 1500
        }
      ]
    },
    {
      "id": "BAT-1046",
      "batchNo": "FE2604-415",
      "drug": "Amlodipine",
      "form": "5 mg Tablets",
      "category": "Antihypertensive",
      "manufacturerId": "MFR-06",
      "manufactureDate": "2026-04-03",
      "expiryDate": "2028-04-03",
      "quantity": 30000,
      "status": "Recalled",
      "chain": [
        {
          "stage": "Distributor",
          "refId": "DST-06",
          "date": "2026-04-09",
          "quantity": 30000
        },
        {
          "stage": "Distributor",
          "refId": "DST-10",
          "date": "2026-04-14",
          "quantity": 15000
        },
        {
          "stage": "Pharmacy",
          "refId": "PHR-07",
          "date": "2026-04-17",
          "quantity": 15000
        },
        {
          "stage": "Pharmacy",
          "refId": "PHR-10",
          "date": "2026-04-20",
          "quantity": 7500
        }
      ]
    },
    {
      "id": "BAT-1047",
      "batchNo": "SA2503-422",
      "drug": "Losartan",
      "form": "50 mg Tablets",
      "category": "Antihypertensive",
      "manufacturerId": "MFR-07",
      "manufactureDate": "2025-03-08",
      "expiryDate": "2027-03-08",
      "quantity": 45000,
      "status": "At Pharmacies",
      "chain": [
        {
          "stage": "Distributor",
          "refId": "DST-09",
          "date": "2025-03-14",
          "quantity": 45000
        },
        {
          "stage": "Pharmacy",
          "refId": "PHR-09",
          "date": "2025-03-22",
          "quantity": 15000
        },
        {
          "stage": "Pharmacy",
          "refId": "PHR-12",
          "date": "2025-03-25",
          "quantity": 15000
        },
        {
          "stage": "Pharmacy",
          "refId": "PHR-03",
          "date": "2025-03-28",
          "quantity": 7500
        }
      ]
    },
    {
      "id": "BAT-1048",
      "batchNo": "MA2510-429",
      "drug": "Omeprazole",
      "form": "20 mg Capsules",
      "category": "Proton Pump Inhibitor",
      "manufacturerId": "MFR-08",
      "manufactureDate": "2025-10-13",
      "expiryDate": "2027-10-13",
      "quantity": 18000,
      "status": "Depleted",
      "chain": [
        {
          "stage": "Distributor",
          "refId": "DST-02",
          "date": "2025-10-19",
          "quantity": 18000
        },
        {
          "stage": "Pharmacy",
          "refId": "PHR-11",
          "date": "2025-10-27",
          "quantity": 4500
        },
        {
          "stage": "Pharmacy",
          "refId": "PHR-02",
          "date": "2025-10-28",
          "quantity": 4500
        },
        {
          "stage": "Pharmacy",
          "refId": "PHR-05",
          "date": "2025-10-28",
          "quantity": 4500
        },
        {
          "stage": "Pharmacy",
          "refId": "PHR-08",
          "date": "2025-10-28",
          "quantity": 2250
        }
      ]
    }
  ],
  "recalls": [
    {
      "id": "REC-501",
      "recallNo": "RCL-2026-101",
      "batchIds": [
        "BAT-1003",
        "BAT-1023"
      ],
      "drug": "Azithromycin 500 mg Tablets",
      "recallClass": "II",
      "reason": "Mislabeling",
      "description": "Carton label printed with incorrect expiry date; batch identity itself is unaffected.",
      "initiatedBy": "Manufacturer",
      "dateInitiated": "2026-11-18",
      "status": "In Progress",
      "unitsAffected": 125000,
      "unitsRecovered": 67900
    },
    {
      "id": "REC-502",
      "recallNo": "RCL-2026-102",
      "batchIds": [
        "BAT-1008"
      ],
      "drug": "Omeprazole 20 mg Capsules",
      "recallClass": "I",
      "reason": "Contamination",
      "description": "Microbial contamination detected in retained samples during routine quality testing.",
      "initiatedBy": "DRAP (Regulator)",
      "dateInitiated": "2026-12-02",
      "status": "In Progress",
      "unitsAffected": 18000,
      "unitsRecovered": 7380
    },
    {
      "id": "REC-503",
      "recallNo": "RCL-2026-103",
      "batchIds": [
        "BAT-1012"
      ],
      "drug": "Salbutamol 100 mcg Inhaler",
      "recallClass": "II",
      "reason": "Sub-potency",
      "description": "Assay results below 90% of label claim at the 12-month stability point.",
      "initiatedBy": "Manufacturer",
      "dateInitiated": "2026-12-08",
      "status": "Initiated",
      "unitsAffected": 18000,
      "unitsRecovered": 2160
    },
    {
      "id": "REC-504",
      "recallNo": "RCL-2026-104",
      "batchIds": [
        "BAT-1015"
      ],
      "drug": "Diclofenac Sodium 50 mg Tablets",
      "recallClass": "III",
      "reason": "Packaging Defect",
      "description": "Blister foil seal integrity failure reported by two distributors.",
      "initiatedBy": "Manufacturer",
      "dateInitiated": "2026-09-21",
      "status": "Completed",
      "unitsAffected": 12000,
      "unitsRecovered": 11520
    },
    {
      "id": "REC-505",
      "recallNo": "RCL-2026-105",
      "batchIds": [
        "BAT-1020"
      ],
      "drug": "Hydrochlorothiazide 25 mg Tablets",
      "recallClass": "II",
      "reason": "Mislabeling",
      "description": "Carton label printed with incorrect expiry date; batch identity itself is unaffected.",
      "initiatedBy": "DRAP (Regulator)",
      "dateInitiated": "2026-08-14",
      "status": "Completed",
      "unitsAffected": 45000,
      "unitsRecovered": 44100
    },
    {
      "id": "REC-506",
      "recallNo": "RCL-2026-106",
      "batchIds": [
        "BAT-1024"
      ],
      "drug": "Ciprofloxacin 500 mg Tablets",
      "recallClass": "I",
      "reason": "Contamination",
      "description": "Microbial contamination detected in retained samples during routine quality testing.",
      "initiatedBy": "DRAP (Regulator)",
      "dateInitiated": "2026-12-10",
      "status": "Initiated",
      "unitsAffected": 60000,
      "unitsRecovered": 4800
    },
    {
      "id": "REC-507",
      "recallNo": "RCL-2026-107",
      "batchIds": [
        "BAT-1027"
      ],
      "drug": "Losartan 50 mg Tablets",
      "recallClass": "II",
      "reason": "Dissolution Failure",
      "description": "Dissolution profile outside specification in confirmatory laboratory testing.",
      "initiatedBy": "Manufacturer",
      "dateInitiated": "2026-11-27",
      "status": "In Progress",
      "unitsAffected": 30000,
      "unitsRecovered": 16500
    },
    {
      "id": "REC-508",
      "recallNo": "RCL-2026-108",
      "batchIds": [
        "BAT-1032"
      ],
      "drug": "Salbutamol 100 mcg Inhaler",
      "recallClass": "III",
      "reason": "Packaging Defect",
      "description": "Blister foil seal integrity failure reported by two distributors.",
      "initiatedBy": "Manufacturer",
      "dateInitiated": "2026-05-30",
      "status": "Closed",
      "unitsAffected": 18000,
      "unitsRecovered": 18000
    },
    {
      "id": "REC-509",
      "recallNo": "RCL-2026-109",
      "batchIds": [
        "BAT-1035"
      ],
      "drug": "Diclofenac Sodium 50 mg Tablets",
      "recallClass": "II",
      "reason": "Foreign Particles",
      "description": "Visible particulate matter observed in a small number of units.",
      "initiatedBy": "Manufacturer",
      "dateInitiated": "2026-11-05",
      "status": "In Progress",
      "unitsAffected": 45000,
      "unitsRecovered": 32850
    },
    {
      "id": "REC-510",
      "recallNo": "RCL-2026-110",
      "batchIds": [
        "BAT-1039"
      ],
      "drug": "Gabapentin 300 mg Capsules",
      "recallClass": "I",
      "reason": "Incorrect Strength",
      "description": "Tablets manufactured at double the labelled strength due to a dispensing error.",
      "initiatedBy": "DRAP (Regulator)",
      "dateInitiated": "2026-07-19",
      "status": "Completed",
      "unitsAffected": 80000,
      "unitsRecovered": 75200
    },
    {
      "id": "REC-511",
      "recallNo": "RCL-2026-111",
      "batchIds": [
        "BAT-1042"
      ],
      "drug": "Amoxicillin 250 mg Capsules",
      "recallClass": "II",
      "reason": "Sub-potency",
      "description": "Assay results below 90% of label claim at the 12-month stability point.",
      "initiatedBy": "Manufacturer",
      "dateInitiated": "2026-04-11",
      "status": "Closed",
      "unitsAffected": 60000,
      "unitsRecovered": 60000
    },
    {
      "id": "REC-512",
      "recallNo": "RCL-2026-112",
      "batchIds": [
        "BAT-1045"
      ],
      "drug": "Metformin 850 mg Tablets",
      "recallClass": "III",
      "reason": "Mislabeling",
      "description": "Carton label printed with incorrect expiry date; batch identity itself is unaffected.",
      "initiatedBy": "Manufacturer",
      "dateInitiated": "2026-10-02",
      "status": "Completed",
      "unitsAffected": 12000,
      "unitsRecovered": 10920
    },
    {
      "id": "REC-513",
      "recallNo": "RCL-2026-113",
      "batchIds": [
        "BAT-1010"
      ],
      "drug": "Cetirizine 10 mg Tablets",
      "recallClass": "II",
      "reason": "Contamination",
      "description": "Microbial contamination detected in retained samples during routine quality testing.",
      "initiatedBy": "DRAP (Regulator)",
      "dateInitiated": "2026-03-16",
      "status": "Closed",
      "unitsAffected": 12000,
      "unitsRecovered": 12000
    },
    {
      "id": "REC-514",
      "recallNo": "RCL-2026-114",
      "batchIds": [
        "BAT-1046"
      ],
      "drug": "Amlodipine 5 mg Tablets",
      "recallClass": "II",
      "reason": "Stability Failure",
      "description": "Degradation products above the qualified limit under accelerated conditions.",
      "initiatedBy": "Manufacturer",
      "dateInitiated": "2026-12-11",
      "status": "Initiated",
      "unitsAffected": 30000,
      "unitsRecovered": 1500
    }
  ]
};

if (typeof module !== "undefined" && module.exports) {
  module.exports = SEED;
}
