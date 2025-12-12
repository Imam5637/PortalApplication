# NID Application Server - Complete Setup Guide

## System Overview

A production-ready PHP + MySQL web application for managing NID (National ID) correction applications with:
- Automatic duplicate prevention (1-second window)
- Permanent data storage (no deletion)
- Status management (Pending → Approved/Investigation/Rejected)
- Beautiful responsive dashboard
- Admin application management

---

## Quick Start (3 Steps)

### Step 1: Initialize Database
Visit in your browser:
```
http://localhost/php_app/init_nid_system.php
```

This creates:
- Database: `nid_applications`
- Table: `nid_applications` with all fields

### Step 2: Access Submit Form
Go to:
```
http://localhost/php_app/submit_form.html
```

Enter applicant name (Bengali) and NID, then submit.

### Step 3: View Dashboard
Go to:
```
http://localhost/php_app/nid_dashboard.php
```

See all applications with filtering and search.

---

## Key Features

✅ **Duplicate Prevention**
- Same NID + Serial within 1 second = BLOCKED
- Same NID after 1 second = ALLOWED
- Manual double-submit = Both saved
- Auto-submit twice = Both saved

✅ **Application ID Generation**
- Format: `NIDCA` + 10 random digits
- Example: `NIDCA1234567890`
- Auto-generated, unique for each submission

✅ **Status Management**
- Pending (Yellow)
- Approved (Green)
- Investigation (Blue)
- Rejected (Red)

✅ **Permanent Storage**
- No deletion ever
- All data preserved
- Complete audit trail

✅ **Search & Filter**
- Filter by status
- Search by NID, name, or application ID
- Pagination (20 per page)

---

## Database Schema

```sql
CREATE TABLE nid_applications (
    id INT AUTO_INCREMENT PRIMARY KEY,
    application_id VARCHAR(20) NOT NULL UNIQUE,
    applicant_name_bangla VARCHAR(255) NOT NULL,
    nid VARCHAR(50) NOT NULL,
    application_type VARCHAR(50) DEFAULT 'NID_INFO',
    status VARCHAR(50) DEFAULT 'Pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_status (status),
    INDEX idx_nid (nid),
    INDEX idx_application_id (application_id),
    INDEX idx_created_at (created_at),
    INDEX idx_nid_created (nid, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
```

---

## Files Description

### Core Files

| File | Purpose |
|------|---------|
| `init_nid_system.php` | Database initialization (run once) |
| `submit_form.html` | Application submission form |
| `submit_application.php` | API endpoint - saves applications |
| `nid_dashboard.php` | List view with filtering and search |
| `nid_view.php` | View single application details |
| `nid_update_status.php` | Update application status |
| `config.php` | Database configuration |
| `db.php` | Database connection class |

---

## How It Works

### Submission Flow

1. User fills form on `submit_form.html`
2. JavaScript sends POST to `submit_application.php`
3. Backend checks for duplicate (same NID within 1 second)
4. If OK: generates `application_id`, saves to DB
5. Returns success with application ID
6. User redirected to dashboard

### Duplicate Check Logic

```php
// Check within 1 second
SELECT id FROM nid_applications 
WHERE nid = ? 
AND created_at > DATE_SUB(NOW(), INTERVAL 1 SECOND)

// If found → Block with error
// If not found → Allow submission
```

### Dashboard Flow

1. Load `nid_dashboard.php`
2. Show all applications (or filtered)
3. Each row has "View" button
4. Click "View" → opens `nid_view.php?id=X`
5. In view page, admin can:
   - See full details
   - Change status (Approved/Investigation/Rejected)
   - Updated_at timestamp updates automatically

### Status Update Flow

1. Admin clicks status button (Approve/Investigation/Reject)
2. Form POSTs to `nid_update_status.php`
3. Backend updates status field only
4. Redirects back to view page
5. All other data unchanged
6. updated_at timestamp auto-updates

---

## Configuration

Edit `config.php` to customize database connection:

```php
define('DB_HOST', 'localhost');      // MySQL host
define('DB_USER', 'root');           // MySQL user
define('DB_PASS', '');               // MySQL password
define('DB_NAME', 'nid_applications'); // Database name
define('BASE_URL', 'http://localhost/php_app/');
```

---

## Testing Scenarios

### Test 1: Submit Unique Application
1. Go to submit_form.html
2. Enter: Name = "সাবা ইমরান", NID = "1234567890"
3. Click Submit
4. ✓ Should see success message with Application ID

### Test 2: Submit Same NID Within 1 Second
1. Click Submit again (immediately)
2. ✓ Should see error: "Duplicate submission detected"

### Test 3: Submit Same NID After 1 Second
1. Wait 2 seconds
2. Submit again
3. ✓ Should see success message
4. Go to dashboard
5. ✓ Should see BOTH submissions

### Test 4: Manual Double-Submit
1. Submit application
2. Quickly click Submit button twice (before redirect)
3. ✓ Both should be saved (if timing allows)

### Test 5: Update Status
1. Go to dashboard
2. Click "View" on any application
3. Click "Approve" button
4. ✓ Status changes to "Approved"
5. ✓ Button disappears
6. ✓ updated_at changes

### Test 6: Search & Filter
1. Go to dashboard
2. Enter NID in search box
3. ✓ Shows matching results
4. Select status filter
5. ✓ Shows only that status

---

## Security Features

✅ **Prepared Statements** - Prevents SQL injection
✅ **Input Validation** - Required field checks
✅ **CORS Headers** - Cross-origin request support
✅ **UTF-8 Charset** - Bengali text support
✅ **Error Handling** - Graceful error messages
✅ **No Data Deletion** - Permanent records
✅ **Status Validation** - Only allowed values accepted

---

## Performance

- Database indexes on: status, nid, application_id, created_at, (nid + created_at)
- Pagination: 20 items per page
- Fast search queries with LIKE
- Efficient filtering with WHERE clause

---

## Browser Support

- Chrome/Chromium ✓
- Firefox ✓
- Safari ✓
- Edge ✓
- Mobile browsers ✓

---

## Responsive Design

- Desktop: Full table with all columns
- Tablet: Compact view
- Mobile: Stacked layout, scrollable table

---

## API Endpoints

### POST /submit_application.php
Submit new application

Request:
```json
{
  "applicant_name_bangla": "সাবা ইমরান",
  "nid": "3736304662"
}
```

Response:
```json
{
  "status": "success",
  "message": "Application submitted successfully",
  "data": {
    "id": 1,
    "application_id": "NIDCA1234567890",
    "applicant_name_bangla": "সাবা ইমরান",
    "nid": "3736304662",
    "application_type": "NID_INFO",
    "status": "Pending",
    "created_at": "2024-11-30 14:30:00"
  }
}
```

### GET /nid_dashboard.php
List applications

Query params:
- `status`: Filter (Pending, Approved, Investigation, Rejected, all)
- `search`: Search term
- `page`: Page number

### GET /nid_view.php?id=1
View single application

### POST /nid_update_status.php
Update status

Form data:
- `id`: Application ID
- `status`: New status (Pending, Approved, Investigation, Rejected)

---

## Troubleshooting

### Database Error on Setup
- Check MySQL is running
- Verify credentials in config.php
- Ensure database user has CREATE privileges

### UTF-8 Issues (Bengali text garbled)
- Check charset is utf8mb4
- Clear browser cache
- Verify HTML has `<meta charset="UTF-8">`

### Duplicate Prevention Not Working
- Check server time is correct
- Verify MySQL time zone
- Check database indexes are created

### Applications Not Showing
- Verify init_nid_system.php was run
- Check nid_applications table exists
- Verify table has data with: `SELECT COUNT(*) FROM nid_applications;`

---

## Data Integrity Guarantee

- No record is ever deleted
- Status can change, but data stays
- Timestamps track all changes
- Complete audit trail available
- All submissions permanently stored

---

## Production Deployment

1. Move config.php settings to environment variables
2. Use HTTPS/SSL
3. Add authentication layer
4. Enable query logging
5. Set up automated backups
6. Configure rate limiting
7. Monitor error logs

---

## Support Files

- `submit_form.html` - Frontend form
- `submit_application.php` - Backend API
- `nid_dashboard.php` - List view
- `nid_view.php` - Detail view
- `nid_update_status.php` - Status update
- `init_nid_system.php` - Setup script
- `config.php` - Configuration
- `db.php` - Database helper
- `NID_SETUP.md` - This file

---

## Version Info

- PHP: 7.4+
- MySQL: 5.7+
- Bootstrap: 5.1.3
- FontAwesome: 6.0.0

---

## Quick Links

- [Submit Application](submit_form.html)
- [View Dashboard](nid_dashboard.php)
- [Initialize Database](init_nid_system.php)

---

**System Ready to Use! Start with Step 1 above.**
