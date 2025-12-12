# NID Applications Management System - PHP + MySQL

A secure, production-ready system for permanently storing NID correction applications in MySQL database.

## Features

- **Permanent Data Storage**: All application data is stored permanently and never deleted
- **Status Management**: Update application status (Pending, Approved, Rejected) without affecting stored data
- **Dashboard**: List, filter, and search applications
- **Detailed View**: View complete application information
- **Data Integrity**: All data remains unchanged even after approval
- **RESTful API**: Clean JSON API endpoints

## Database Structure

### Applications Table
- **id**: Auto-increment primary key
- **applicant_name**: Full name of applicant
- **nid**: National ID number
- **serial_number**: Application serial number
- Current and wanted information for:
  - Names (Bengali & English)
  - Date of Birth
  - Birth Registration
  - Father's information (Name, NID)
  - Mother's information (Name, NID)
  - Marital Status
  - Spouse information (Name, NID)
  - Mobile number
  - Blood group
  - Distinguishing marks
- **status**: Application status (Pending, Approved, Rejected)
- **created_at**: Auto timestamp on creation
- **updated_at**: Auto timestamp on update

## Installation

1. **Create Database**
   - Run: `php create_database.php`
   - This creates the database and applications table

2. **Configure Database**
   - Edit `config.php` with your database credentials:
     ```php
     define('DB_HOST', 'localhost');
     define('DB_USER', 'root');
     define('DB_PASS', 'your_password');
     define('DB_NAME', 'nid_applications');
     ```

## API Endpoints

### 1. Save Application
**POST** `/save_application.php`

Request:
```json
{
  "applicant_name": "Saba Emran",
  "nid": "3736304662",
  "serial_number": "NIDCA21482000",
  "name_bn_current": "সাৰা ইমরান",
  "name_bn_wanted": "সাবা লোদী",
  "name_en_current": "Saba Emran",
  "name_en_wanted": "Saba Lodhi",
  "birth_reg_current": "19862692031166208",
  "status": "Pending"
}
```

Response:
```json
{
  "status": "success",
  "message": "Application saved successfully",
  "id": 1,
  "data": {...}
}
```

### 2. Update Status
**POST** `/update_status.php`

Request:
```json
{
  "id": 1,
  "status": "Approved"
}
```

Response:
```json
{
  "status": "success",
  "message": "Application status updated successfully",
  "id": 1,
  "new_status": "Approved",
  "note": "All application data remains permanently stored and unchanged"
}
```

### 3. Dashboard (List Applications)
**GET** `/dashboard.php?status=Pending&search=3736304662&page=1`

Query Parameters:
- `status`: Filter by status (All, Pending, Approved, Rejected) - default: All
- `search`: Search by NID, applicant name, or serial number
- `page`: Pagination (default: 1)

Response:
```json
{
  "status": "success",
  "data": [
    {
      "id": 1,
      "applicant_name": "Saba Emran",
      "nid": "3736304662",
      "serial_number": "NIDCA21482000",
      "status": "Pending",
      "created_at": "2024-11-30 10:00:00",
      "updated_at": "2024-11-30 10:00:00"
    }
  ],
  "pagination": {
    "current_page": 1,
    "per_page": 20,
    "total": 100,
    "total_pages": 5
  }
}
```

### 4. View Application
**GET** `/view_application.php?id=1`

Query Parameters:
- `id`: Application ID (required)

Response:
```json
{
  "status": "success",
  "data": {
    "id": 1,
    "applicant_name": "Saba Emran",
    "nid": "3736304662",
    "current_information": {...},
    "wanted_information": {...},
    "status": "Pending",
    "created_at": "2024-11-30 10:00:00",
    "updated_at": "2024-11-30 10:00:00"
  }
}
```

## Security Features

1. **SQL Injection Prevention**: Uses prepared statements
2. **XSS Protection**: Output encoding and input validation
3. **CORS Support**: Configurable cross-origin requests
4. **Data Integrity**: No data deletion - permanent storage
5. **Type Validation**: Input type checking and validation
6. **UTF-8 Support**: Full Unicode support for Bengali and English text

## Key Principles

✅ **No Data Deletion**: Once saved, data is never deleted
✅ **Status-Only Updates**: Only the status field is updated, all other data remains unchanged
✅ **Permanent History**: Each record maintains creation and update timestamps
✅ **Full Traceability**: Complete audit trail of all applications

## File Structure

```
php_app/
├── config.php              # Database configuration
├── db.php                  # Database connection class
├── create_database.php     # Database initialization
├── save_application.php    # API endpoint to save applications
├── update_status.php       # API endpoint to update status
├── dashboard.php           # API endpoint for listing applications
├── view_application.php    # API endpoint to view single application
└── README.md              # This file
```

## Example Usage

### Save an Application
```bash
curl -X POST http://localhost/php_app/save_application.php \
  -H "Content-Type: application/json" \
  -d '{
    "applicant_name": "Saba Emran",
    "nid": "3736304662",
    "serial_number": "NIDCA21482000",
    "name_bn_current": "সাৰা ইমরান",
    "name_bn_wanted": "সাবা লোদী"
  }'
```

### Update Status
```bash
curl -X POST http://localhost/php_app/update_status.php \
  -H "Content-Type: application/json" \
  -d '{
    "id": 1,
    "status": "Approved"
  }'
```

### List Applications
```bash
curl "http://localhost/php_app/dashboard.php?status=Pending&page=1"
```

### View Single Application
```bash
curl "http://localhost/php_app/view_application.php?id=1"
```

## Database Indexes

The applications table includes the following indexes for performance:
- `idx_nid`: For fast NID lookups
- `idx_status`: For filtering by status
- `idx_applicant_name`: For searching by name
- `idx_created_at`: For chronological ordering

## Production Considerations

1. **Database Backups**: Regular backups of the MySQL database
2. **Access Control**: Implement authentication for admin operations
3. **Logging**: Enable MySQL general query log for audit trails
4. **Performance**: Monitor slow queries and optimize as needed
5. **Security**: Use HTTPS for all API calls
6. **Rate Limiting**: Implement rate limiting for API endpoints
7. **Validation**: Add stronger input validation for production use

## Support

For issues or questions, contact the development team.
