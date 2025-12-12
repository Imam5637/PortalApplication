# NID Applications Dashboard - Setup Guide

## Quick Start

### 1. Create Database
Visit in your browser:
```
http://localhost/php_app/setup.php
```

This creates:
- Database: `nid_applications`
- Table: `applications` with fields:
  - id (auto-increment primary key)
  - applicant_name_bn
  - nid
  - serial_number
  - type (default: NID_INFO)
  - status (default: Pending)
  - created_at
  - updated_at

### 2. Load Sample Data (Optional)
Visit in your browser:
```
http://localhost/php_app/sample_data.php
```

This inserts 7 sample applications for testing.

### 3. Access Dashboard
Visit:
```
http://localhost/php_app/dashboard.php
```

## Features

### Dashboard (dashboard.php)
- **Table Columns:**
  - Application ID (serial_number)
  - Applicant Name (Bangla, right-to-left)
  - NID Number
  - Type (NID_INFO)
  - Status (with color coding)
  - Action (View button)

- **Status Colors:**
  - Pending: Yellow (#ffc107)
  - Approved: Green (#28a745)
  - Investigation: Blue (#17a2b8)
  - Rejected: Red (#dc3545)

- **Features:**
  - Filter by status (Pending, Approved, Investigation, Rejected, All)
  - Search by NID, applicant name, or serial number
  - Pagination (20 items per page)
  - Responsive design for mobile

### View Application (view.php?id=ID)
- Shows all application details
- Current status with color badge
- Timestamps (created, updated)
- Action buttons:
  - Approve
  - Send for Investigation
  - Reject

### Update Status (update_status.php)
- Updates only the status field
- Never deletes or modifies other data
- Redirects back to view page after update
- Supports: Pending, Approved, Investigation, Rejected

## File Structure

```
php_app/
├── config.php              # Database configuration
├── db.php                  # Database connection
├── setup.php               # Database initialization
├── sample_data.php         # Load test data
├── dashboard.php           # Main dashboard table
├── view.php                # View single application
├── update_status.php       # Update application status
└── DASHBOARD_SETUP.md      # This file
```

## Database Schema

```sql
CREATE TABLE applications (
    id INT AUTO_INCREMENT PRIMARY KEY,
    applicant_name_bn VARCHAR(255) NOT NULL,
    nid VARCHAR(50) NOT NULL UNIQUE,
    serial_number VARCHAR(100) NOT NULL UNIQUE,
    type VARCHAR(50) DEFAULT 'NID_INFO',
    status VARCHAR(50) DEFAULT 'Pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_status (status),
    INDEX idx_nid (nid),
    INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
```

## Workflow

1. **Create Application**
   - Status: Pending
   - Data saved permanently

2. **Admin Reviews**
   - Click "View" button
   - Choose action

3. **Update Status**
   - Approve → Status: Approved
   - Send to Investigation → Status: Investigation
   - Reject → Status: Rejected
   - **All data remains unchanged**

4. **History**
   - updated_at timestamp changes
   - But all original data preserved forever

## Configuration

Edit `config.php` to change database connection:

```php
define('DB_HOST', 'localhost');
define('DB_USER', 'root');
define('DB_PASS', 'password');
define('DB_NAME', 'nid_applications');
```

## Security Features

✅ **Prepared Statements** - SQL injection prevention
✅ **No Data Deletion** - Permanent storage
✅ **UTF-8 Support** - Bengali text handling
✅ **Input Validation** - All inputs validated
✅ **Error Handling** - Graceful error messages

## Responsive Design

- Desktop: Full table with all columns
- Tablet: Optimized for touch
- Mobile: Compact view, scrollable table
- All buttons accessible on mobile

## Performance

- Database indexes on: status, nid, created_at
- Pagination: 20 items per page
- Fast search queries
- Efficient filtering

## Testing

### Test 1: View Dashboard
```bash
curl http://localhost/php_app/dashboard.php
```

### Test 2: View Application
```bash
curl http://localhost/php_app/view.php?id=1
```

### Test 3: Update Status (using form)
- Go to view.php?id=1
- Click "Approve" button
- Confirm action
- Status updates

## Support

For issues:
1. Check database is created: `php setup.php`
2. Check database credentials in `config.php`
3. Check web server has proper permissions
4. Check PHP version (7.4+)
5. Check MySQL is running

## Production Deployment

1. Use environment variables for database credentials
2. Enable HTTPS
3. Add authentication
4. Set up logging
5. Configure backups
6. Enable query logging
7. Use connection pooling

## API Endpoints

### GET /dashboard.php
List applications

Query params:
- `status`: Filter (Pending, Approved, Investigation, Rejected, All)
- `search`: Search term
- `page`: Page number

### GET /view.php?id=1
View single application

### POST /update_status.php
Update status

Form data:
- `id`: Application ID
- `status`: New status (Approved, Investigation, Rejected)

## Data Integrity Rules

✅ No data is deleted
✅ Only status field is updated
✅ All timestamps preserved
✅ Complete audit trail
✅ Permanent record keeping

## Timestamps

- **created_at**: Auto-set on creation, never changes
- **updated_at**: Auto-updated when status changes
- Format: YYYY-MM-DD HH:MM:SS
- Display format: "31 Dec 2024 - 14:30"
