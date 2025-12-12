# Installation & Setup Guide

## System Requirements

- PHP 7.4 or higher
- MySQL 5.7 or higher
- Apache/Nginx web server
- curl (for testing API endpoints)

## Installation Steps

### 1. Upload Files
Upload all PHP files to your web server:
- `config.php`
- `db.php`
- `create_database.php`
- `save_application.php`
- `update_status.php`
- `dashboard.php`
- `view_application.php`
- `index.html`

### 2. Configure Database Connection

Edit `config.php` and update database credentials:

```php
define('DB_HOST', 'localhost');      // Your MySQL host
define('DB_USER', 'root');           // Your MySQL username
define('DB_PASS', 'password');       // Your MySQL password
define('DB_NAME', 'nid_applications'); // Database name
define('BASE_URL', 'http://localhost/php_app/');
```

### 3. Create Database and Table

Run the initialization script in your browser or via command line:

**Via Browser:**
```
http://localhost/php_app/create_database.php
```

**Via Command Line:**
```bash
php create_database.php
```

Expected response:
```json
{
  "status": "success",
  "message": "Database and table created successfully"
}
```

### 4. Verify Installation

Check that all files are in place:
```bash
ls -la /var/www/html/php_app/
```

## Testing the API

### Test 1: Save an Application

```bash
curl -X POST http://localhost/php_app/save_application.php \
  -H "Content-Type: application/json" \
  -d '{
    "applicant_name": "Test User",
    "nid": "1234567890",
    "serial_number": "NIDCA0001",
    "name_bn_current": "টেস্ট ব্যবহারকারী",
    "name_bn_wanted": "টেস্ট নতুন নাম",
    "name_en_current": "Test User",
    "name_en_wanted": "Test New Name",
    "dob_current": "1990-01-01",
    "dob_wanted": "1990-01-01",
    "mobile_current": "01700000000",
    "mobile_wanted": "01700000001"
  }'
```

Expected response:
```json
{
  "status": "success",
  "message": "Application saved successfully",
  "id": 1,
  "data": {...}
}
```

### Test 2: List Applications

```bash
curl "http://localhost/php_app/dashboard.php"
```

Or with filters:
```bash
curl "http://localhost/php_app/dashboard.php?status=Pending&page=1"
```

### Test 3: View Single Application

```bash
curl "http://localhost/php_app/view_application.php?id=1"
```

### Test 4: Update Status

```bash
curl -X POST http://localhost/php_app/update_status.php \
  -H "Content-Type: application/json" \
  -d '{
    "id": 1,
    "status": "Approved"
  }'
```

## File Permissions

Ensure proper file permissions:

```bash
chmod 755 /var/www/html/php_app/
chmod 644 /var/www/html/php_app/*.php
chmod 644 /var/www/html/php_app/*.html
chmod 644 /var/www/html/php_app/*.md
```

## Troubleshooting

### Connection Error
If you get "Connection failed":
- Check MySQL is running
- Verify credentials in `config.php`
- Check database host (use IP if hostname doesn't work)

### UTF-8 Issues
If Bengali characters appear garbled:
- Ensure database uses utf8mb4 charset
- Check HTML file has `<meta charset="UTF-8">`
- Verify browser encoding is set to UTF-8

### Permission Denied
If you get permission errors:
- Check file ownership: `chown www-data:www-data /var/www/html/php_app/`
- Verify PHP can write to temp directory
- Check MySQL user has proper privileges

### Large Data Issues
If bulk imports fail:
- Check `max_allowed_packet` in MySQL (default 16MB)
- Adjust if needed: `SET GLOBAL max_allowed_packet=64*1024*1024;`

## Production Deployment

### Security Checklist

- [ ] Move database credentials to environment variables
- [ ] Implement authentication/authorization
- [ ] Add HTTPS/SSL certificates
- [ ] Enable rate limiting
- [ ] Set up logging and monitoring
- [ ] Configure firewall rules
- [ ] Enable MySQL query logging
- [ ] Set up automated backups
- [ ] Use connection pooling
- [ ] Implement query caching

### Recommended Configuration

```php
// config.php (production)
define('DB_HOST', $_ENV['DB_HOST'] ?? 'localhost');
define('DB_USER', $_ENV['DB_USER'] ?? 'root');
define('DB_PASS', $_ENV['DB_PASS'] ?? '');
define('DB_NAME', $_ENV['DB_NAME'] ?? 'nid_applications');

// Enable error logging
error_reporting(E_ALL);
ini_set('display_errors', 0);
ini_set('log_errors', 1);
ini_set('error_log', '/var/log/php_errors.log');
```

## Backup & Recovery

### Daily Backup

```bash
mysqldump -u root -p nid_applications > /backup/nid_apps_$(date +%Y%m%d).sql
```

### Restore from Backup

```bash
mysql -u root -p nid_applications < /backup/nid_apps_20240101.sql
```

## Performance Optimization

### MySQL Optimization

```sql
-- Add composite index for common queries
CREATE INDEX idx_status_created ON applications(status, created_at DESC);

-- Optimize existing indexes
ANALYZE TABLE applications;
OPTIMIZE TABLE applications;
```

### PHP Optimization

- Enable OPcache
- Use query result caching
- Implement connection pooling
- Add database query indexing

## Maintenance

### Regular Tasks

1. **Weekly**: Check error logs
2. **Monthly**: Analyze slow queries
3. **Monthly**: Verify backups
4. **Quarterly**: Update MySQL/PHP versions
5. **Quarterly**: Review security settings

### Monitoring

```bash
# Check MySQL server status
mysqladmin -u root -p status

# Check database size
mysql -u root -p -e "SELECT table_name, ROUND(((data_length + index_length) / 1024 / 1024), 2) as size_mb FROM information_schema.tables WHERE table_schema = 'nid_applications';"

# Check table row count
mysql -u root -p -e "SELECT COUNT(*) FROM nid_applications.applications;"
```

## Support & Documentation

For detailed API documentation, see `README.md`

For issues:
1. Check error logs: `/var/log/php_errors.log`
2. Check MySQL logs: `/var/log/mysql/error.log`
3. Test with: `php -r "echo phpinfo();"`
