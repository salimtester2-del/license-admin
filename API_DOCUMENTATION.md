# API Documentation

## Base URL

Production: `https://your-domain.com`
Development: `http://localhost:3000`

## Authentication

All admin endpoints require authentication via Supabase Auth. Authentication is handled via HTTP-only cookies.

### Login Endpoint

**POST** `/api/auth/login`

Request:
```json
{
  "email": "admin@example.com",
  "password": "password123"
}
```

Response:
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": { ... },
    "session": { ... }
  }
}
```

### Logout Endpoint

**POST** `/api/auth/logout`

Response:
```json
{
  "success": true,
  "message": "Logout successful"
}
```

### Get Current User

**GET** `/api/auth/user`

Response:
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "uuid",
      "email": "admin@example.com",
      "created_at": "2024-01-01T00:00:00Z"
    },
    "admin": {
      "id": "uuid",
      "email": "admin@example.com",
      "role": "super_admin"
    }
  }
}
```

## License Endpoints

All license endpoints require admin authentication.

### Get All Licenses

**GET** `/api/licenses?page=1&limit=10&q=search`

Query Parameters:
- `page` (optional): Page number (default: 1)
- `limit` (optional): Items per page (default: 10)
- `q` (optional): Search query

Response:
```json
{
  "success": true,
  "data": {
    "licenses": [
      {
        "id": "uuid",
        "license_key": "AIFA-XXXX-XXXX-XXXX",
        "customer_name": "Customer Name",
        "email": "customer@example.com",
        "active": true,
        "plan": "pro",
        "max_devices": 5,
        "devices": 2,
        "expires_at": "2025-12-31T23:59:59Z",
        "notes": null,
        "created_at": "2024-01-01T00:00:00Z",
        "updated_at": "2024-01-01T00:00:00Z"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 10,
      "total": 100,
      "totalPages": 10
    }
  }
}
```

### Create License

**POST** `/api/licenses`

Request:
```json
{
  "customer_name": "Customer Name",
  "email": "customer@example.com",
  "plan": "pro",
  "max_devices": 5,
  "expires_at": "2025-12-31T23:59:59Z",
  "notes": "Optional notes"
}
```

Response:
```json
{
  "success": true,
  "message": "License created successfully",
  "data": {
    "license": { ... }
  }
}
```

### Get License

**GET** `/api/licenses/{id}`

Response:
```json
{
  "success": true,
  "data": {
    "license": { ... }
  }
}
```

### Update License

**PATCH** `/api/licenses/{id}`

Request:
```json
{
  "customer_name": "New Name",
  "email": "newemail@example.com",
  "plan": "enterprise",
  "max_devices": 10,
  "active": true,
  "expires_at": "2026-12-31T23:59:59Z",
  "notes": "Updated notes"
}
```

Response:
```json
{
  "success": true,
  "message": "License updated successfully",
  "data": {
    "license": { ... }
  }
}
```

### Delete License

**DELETE** `/api/licenses/{id}`

Response:
```json
{
  "success": true,
  "message": "License deleted successfully"
}
```

### Enable License

**POST** `/api/licenses/{id}/enable`

Response:
```json
{
  "success": true,
  "message": "License enabled successfully",
  "data": {
    "license": { ... }
  }
}
```

### Disable License

**POST** `/api/licenses/{id}/disable`

Response:
```json
{
  "success": true,
  "message": "License disabled successfully",
  "data": {
    "license": { ... }
  }
}
```

### Reset Devices

**POST** `/api/licenses/{id}/reset-devices`

Response:
```json
{
  "success": true,
  "message": "All devices reset successfully"
}
```

### Generate Licenses

**POST** `/api/licenses/generate`

Request:
```json
{
  "count": 10,
  "prefix": "AIFA"
}
```

Response:
```json
{
  "success": true,
  "message": "10 license(s) generated successfully",
  "data": {
    "licenses": [
      {
        "id": "uuid",
        "license_key": "AIFA-XXXX-XXXX-XXXX",
        ...
      }
    ]
  }
}
```

## Public API

### Verify License (for Chrome Extension)

**POST** `/api/verify-license`

This endpoint is public and does NOT require authentication.

Request:
```json
{
  "licenseKey": "AIFA-XXXX-XXXX-XXXX",
  "deviceId": "unique-device-id-123"
}
```

Response (Valid):
```json
{
  "success": true,
  "valid": true,
  "active": true,
  "message": "License is valid",
  "expiresAt": "2025-12-31T23:59:59Z",
  "remainingDevices": 3,
  "isExpired": false
}
```

Response (Invalid):
```json
{
  "success": false,
  "valid": false,
  "active": false,
  "message": "License not found",
  "expiresAt": null,
  "remainingDevices": 0,
  "isExpired": false
}
```

## Error Responses

All error responses follow this format:

```json
{
  "success": false,
  "message": "Error message"
}
```

### HTTP Status Codes

- `200` - OK
- `201` - Created
- `400` - Bad Request (validation error)
- `401` - Unauthorized (not authenticated)
- `403` - Forbidden (not admin)
- `404` - Not Found
- `500` - Internal Server Error

## Rate Limiting

Currently no rate limiting is implemented. For production, implement:

- Login attempts: 5 per minute
- API calls: 100 per minute (per user)
- License generation: 1000 per day

## Pagination

Use page-based pagination:
- `page`: Current page (starts at 1)
- `limit`: Items per page (max 100)
- `total`: Total items available
- `totalPages`: Total pages available

Example:
```
GET /api/licenses?page=2&limit=20
```

## Filtering & Search

Licenses support search on:
- `license_key` - Exact or partial match
- `customer_name` - Partial match
- `email` - Partial match

Example:
```
GET /api/licenses?q=customer&page=1&limit=10
```

## Date Format

All dates use ISO 8601 format:
```
2024-01-01T12:00:00Z
```

## Request Headers

All requests should include:
```
Content-Type: application/json
```

For authenticated requests, authentication is handled via HTTP-only cookies automatically set during login.

## Example Usage

### cURL

```bash
# Login
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@example.com",
    "password": "password123"
  }' \
  -c cookies.txt

# Get licenses
curl -X GET http://localhost:3000/api/licenses?page=1&limit=10 \
  -H "Content-Type: application/json" \
  -b cookies.txt

# Create license
curl -X POST http://localhost:3000/api/licenses \
  -H "Content-Type: application/json" \
  -b cookies.txt \
  -d '{
    "customer_name": "Acme Corp",
    "email": "contact@acme.com",
    "plan": "pro",
    "max_devices": 5
  }'
```

### JavaScript/Fetch

```javascript
// Login
const loginResponse = await fetch('/api/auth/login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    email: 'admin@example.com',
    password: 'password123'
  }),
  credentials: 'include'
})

// Get licenses
const licensesResponse = await fetch('/api/licenses?page=1&limit=10', {
  headers: { 'Content-Type': 'application/json' },
  credentials: 'include'
})

const data = await licensesResponse.json()
```

### Python/Requests

```python
import requests

session = requests.Session()

# Login
session.post('http://localhost:3000/api/auth/login', json={
    'email': 'admin@example.com',
    'password': 'password123'
})

# Get licenses
response = session.get('http://localhost:3000/api/licenses?page=1&limit=10')
data = response.json()
```

## Changelog

### v1.0.0
- Initial API release
- All endpoints working
- Authentication implemented
- RLS policies active
