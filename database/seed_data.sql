// Seed data for MongoDB - Run using MongoDB shell or script

// Admin User
db.users.insertOne({
  name: "Admin User",
  email: "admin@jansetu.com",
  password: "$2b$10$XQqV5Z4J0Z5Z5Z5Z5Z5Z5O", // hashed "admin123"
  phone: "9876543210",
  role: "admin",
  location: {
    type: "Point",
    coordinates: [88.3639, 22.5726],
    address: "Kolkata, West Bengal"
  },
  created_at: new Date(),
  updated_at: new Date(),
  is_active: true,
  verified: true,
  notifications_enabled: true
});

// Citizen Users
db.users.insertMany([
  {
    name: "John Doe",
    email: "citizen@jansetu.com",
    password: "$2b$10$XQqV5Z4J0Z5Z5Z5Z5Z5Z5O", // hashed "password123"
    phone: "9876543211",
    role: "citizen",
    location: {
      type: "Point",
      coordinates: [88.3639, 22.5726],
      address: "Salt Lake, Kolkata"
    },
    created_at: new Date(),
    updated_at: new Date(),
    is_active: true,
    verified: true,
    notifications_enabled: true
  },
  {
    name: "Jane Smith",
    email: "jane@example.com",
    password: "$2b$10$XQqV5Z4J0Z5Z5Z5Z5Z5Z5O",
    phone: "9876543212",
    role: "citizen",
    location: {
      type: "Point",
      coordinates: [88.3700, 22.5750],
      address: "Park Street, Kolkata"
    },
    created_at: new Date(),
    updated_at: new Date(),
    is_active: true,
    verified: true,
    notifications_enabled: true
  }
]);

// Sample Issues
db.issues.insertMany([
  {
    title: "Large Pothole on EM Bypass",
    description: "There is a large pothole near the Science City junction that is causing accidents. Immediate attention required.",
    category: "Pothole",
    location: {
      type: "Point",
      coordinates: [88.3950, 22.5400],
      address: "EM Bypass, Science City, Kolkata"
    },
    images: [],
    videos: [],
    user_id: "user_id_1",
    user_name: "John Doe",
    status: "Reported",
    priority: "High",
    assigned_to: null,
    department: null,
    upvotes: 5,
    upvoted_by: [],
    comments: [],
    status_history: [
      {
        status: "Reported",
        timestamp: new Date(),
        updated_by: "user_id_1",
        comment: "Issue reported"
      }
    ],
    created_at: new Date(),
    updated_at: new Date(),
    resolved_at: null,
    ai_confidence: 0.95,
    is_verified: false,
    verification_count: 5
  },
  {
    title: "Garbage Overflow at Park Street",
    description: "Garbage bins are overflowing for the past 3 days. Creating health hazard.",
    category: "Garbage",
    location: {
      type: "Point",
      coordinates: [88.3700, 22.5750],
      address: "Park Street, Kolkata"
    },
    images: [],
    videos: [],
    user_id: "user_id_2",
    user_name: "Jane Smith",
    status: "Assigned",
    priority: "Medium",
    assigned_to: "admin_id_1",
    department: "Solid Waste Management",
    upvotes: 8,
    upvoted_by: [],
    comments: [],
    status_history: [
      {
        status: "Reported",
        timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
        updated_by: "user_id_2",
        comment: "Issue reported"
      },
      {
        status: "Assigned",
        timestamp: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
        updated_by: "admin_id_1",
        comment: "Assigned to Solid Waste Management"
      }
    ],
    created_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
    updated_at: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
    resolved_at: null,
    ai_confidence: 0.88,
    is_verified: true,
    verification_count: 8
  },
  {
    title: "Street Light Not Working",
    description: "Street light near the bus stop has been non-functional for a week. Safety concern.",
    category: "Streetlight",
    location: {
      type: "Point",
      coordinates: [88.3600, 22.5800],
      address: "Esplanade, Kolkata"
    },
    images: [],
    videos: [],
    user_id: "user_id_1",
    user_name: "John Doe",
    status: "In Progress",
    priority: "Medium",
    assigned_to: "admin_id_1",
    department: "Electrical Department",
    upvotes: 3,
    upvoted_by: [],
    comments: [
      {
        user_id: "admin_id_1",
        user_name: "Admin User",
        comment: "Electrician has been assigned. Work will start tomorrow.",
        timestamp: new Date()
      }
    ],
    status_history: [
      {
        status: "Reported",
        timestamp: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
        updated_by: "user_id_1",
        comment: "Issue reported"
      },
      {
        status: "Assigned",
        timestamp: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
        updated_by: "admin_id_1",
        comment: "Assigned to Electrical Department"
      },
      {
        status: "In Progress",
        timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
        updated_by: "admin_id_1",
        comment: "Work started"
      }
    ],
    created_at: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
    updated_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
    resolved_at: null,
    ai_confidence: 0.92,
    is_verified: true,
    verification_count: 3
  }
]);

// Departments
db.departments.insertMany([
  {
    name: "Road Maintenance",
    description: "Handles all road-related issues including potholes, cracks, and road damage",
    contact_email: "roads@kolkatamunicipal.gov.in",
    contact_phone: "033-22861000",
    categories: ["Pothole", "Road Damage"],
    head: "Ravi Kumar",
    members: [],
    created_at: new Date(),
    updated_at: new Date()
  },
  {
    name: "Solid Waste Management",
    description: "Manages garbage collection and disposal",
    contact_email: "waste@kolkatamunicipal.gov.in",
    contact_phone: "033-22861001",
    categories: ["Garbage"],
    head: "Priya Sharma",
    members: [],
    created_at: new Date(),
    updated_at: new Date()
  },
  {
    name: "Electrical Department",
    description: "Handles street lighting and electrical issues",
    contact_email: "electrical@kolkatamunicipal.gov.in",
    contact_phone: "033-22861002",
    categories: ["Streetlight"],
    head: "Amit Banerjee",
    members: [],
    created_at: new Date(),
    updated_at: new Date()
  },
  {
    name: "Water Works",
    description: "Manages water supply and leakage issues",
    contact_email: "water@kolkatamunicipal.gov.in",
    contact_phone: "033-22861003",
    categories: ["Water Leakage"],
    head: "Sanjay Mukherjee",
    members: [],
    created_at: new Date(),
    updated_at: new Date()
  }
]);

print("Seed data inserted successfully!");