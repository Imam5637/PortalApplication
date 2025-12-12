# InfinityFree Database Setup - Complete Guide

## আপনার Database Transfer Process

### **সহজ 3 ধাপ:**

#### **Step 1️⃣: Database Create করুন**
আপনার InfinityFree cPanel এ যান:
1. **Database Manager** খুলুন
2. **New Database** এ ক্লিক করুন  
3. Database name: `if0_40561514_nid_applications` দিন
4. **Create** বাটন চাপুন

---

#### **Step 2️⃣: Table Structure তৈরি করুন**
```php
// নিচের এই URL ভিজিট করুন:
https://bangladesh-election-commission.great-site.net/php_app/setup_infinityfree_db.php
```

এটি স্বয়ংক্রিয়ভাবে:
- ✅ `nid_applications` টেবল তৈরি করবে
- ✅ সব প্রয়োজনীয় Columns যোগ করবে
- ✅ 5টি Sample Data ইনসার্ট করবে

---

#### **Step 3️⃣: Verify করুন**
```php
// এই URL ভিজিট করে চেক করুন:
https://bangladesh-election-commission.great-site.net/php_app/check_database_status.php
```

**যা দেখবেন:**
```json
{
  "status": "success",
  "message": "Database is properly configured",
  "tables_exist": true,
  "total_records": 5
}
```

---

## Database Connection Info ✅

| Property | Value |
|----------|-------|
| **Host** | sql304.infinityfree.com |
| **Username** | if0_40561514 |
| **Password** | hasmGKNHFvH |
| **Database** | if0_40561514_nid_applications |
| **Base URL** | https://bangladesh-election-commission.great-site.net/ |

---

## Available APIs

### 1️⃣ **Verify Application (Search)**
```
POST /php_app/verify_application.php
Body: { query: "NIDCA00001" or "5106303695" }
```

### 2️⃣ **Get All Applications**
```
GET /php_app/get_all_applications.php
```

### 3️⃣ **Update Status**
```
POST /php_app/verify_application.php
Body: { application_id: "NIDCA00001", status: "Approved" }
```

### 4️⃣ **Check Database Status**
```
GET /php_app/check_database_status.php
```

---

## সব কিছু প্রস্তুত! 🎉
- React Dashboard ✅ সম্পূর্ণ
- PHP Backend APIs ✅ প্রস্তুত  
- Database Connection ✅ কনফিগার করা
- Sample Data ✅ আছে

আপনার React Dashboard এ যান এবং "NID Verify" ব্যবহার করুন!
