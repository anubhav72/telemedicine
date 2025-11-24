# Amrutam Telemedicine API Schema

## Base URL
`http://localhost:5000/api`

## Authentication
All endpoints (except auth) require JWT token in header:
`Authorization: Bearer <token>`

## Endpoints

### Authentication
| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/auth/register` | User registration | No |
| POST | `/auth/login` | User login | No |
| GET | `/auth/profile` | Get user profile | Yes |
| PUT | `/auth/profile` | Update profile | Yes |

### Appointments
| Method | Endpoint | Description | Role |
|--------|----------|-------------|------|
| POST | `/appointments` | Create appointment | Patient |
| GET | `/appointments` | Get user appointments | All |
| GET | `/appointments/:id` | Get appointment details | Owner |
| PUT | `/appointments/:id/status` | Update status | Doctor |
| GET | `/appointments/slots/:doctor_id/:date` | Get available slots | All |

### Doctors
| Method | Endpoint | Description | Role |
|--------|----------|-------------|------|
| GET | `/doctors` | List doctors | All |
| POST | `/doctors/availability` | Set availability | Doctor |
| GET | `/doctors/availability/:doctor_id` | Get availability | All |

### Prescriptions
| Method | Endpoint | Description | Role |
|--------|----------|-------------|------|
| POST | `/prescriptions` | Create prescription | Doctor |
| GET | `/prescriptions/appointment/:appointment_id` | Get appointment prescriptions | Owner |
| GET | `/prescriptions/patient/:patient_id` | Get patient prescriptions | Doctor/Patient |

### Admin
| Method | Endpoint | Description | Role |
|--------|----------|-------------|------|
| GET | `/admin/analytics` | Get system analytics | Admin |
| GET | `/admin/audit-logs` | Get audit logs | Admin |
| PATCH | `/admin/verify-doctor/:doctor_id` | Verify doctor | Admin |

## Data Models

### User
```json
{
  "id": 1,
  "email": "user@example.com",
  "first_name": "John",
  "last_name": "Doe",
  "phone": "+1234567890",
  "role": "patient",
  "specialization": "Cardiology",
  "is_verified": true,
  "created_at": "2024-01-01T00:00:00.000Z"
}