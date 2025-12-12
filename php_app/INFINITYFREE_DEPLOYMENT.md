# InfinityFree এ ডাটাবেস ট্রান্সফার গাইড

## সম্ভব কিনা?
✅ **হ্যাঁ, সম্পূর্ণভাবে সম্ভব এবং সহজ!**

InfinityFree একটি বিনামূল্যে ওয়েব হোস্টিং সেবা যা PHP এবং MySQL উভয়ই সাপোর্ট করে। আপনার সম্পূর্ণ NID Application Server কে InfinityFree এ স্থানান্তর করা যায়।

---

## ধাপ 1: InfinityFree অ্যাকাউন্ট তৈরি করুন

1. এই লিংকে যান: https://www.infinityfree.net/
2. **Sign Up** ক্লিক করুন
3. ইমেইল দিয়ে নতুন অ্যাকাউন্ট খুলুন
4. অ্যাকাউন্ট যাচাই করুন
5. লগইন করুন

---

## ধাপ 2: ডোমেইন এবং হোস্টিং সেটআপ করুন

### অপশন A: InfinityFree ফ্রি ডোমেইন (সহজ)
1. Dashboard এ যান
2. **Account** → **Domains** ক্লিক করুন
3. **Create a new domain** বাটন ক্লিক করুন
4. একটি নাম বেছে নিন (যেমন: `mynidapp.ml` বা `mynidapp.tk`)
5. **Create** ক্লিক করুন

### অপশন B: নিজস্ব ডোমেইন ব্যবহার করুন
- নিজস্ব ডোমেইন কিনুন (Namecheap, GoDaddy, ইত্যাদি থেকে)
- InfinityFree এ নেমসার্ভার পরিবর্তন করুন (ইনস্ট্রাকশন ড্যাশবোর্ডে পাবেন)

---

## ধাপ 3: MySQL ডাটাবেস তৈরি করুন

1. InfinityFree Dashboard এ যান
2. **Hosting** সেকশনে যান
3. **MySQL Databases** খুঁজুন
4. **Create New Database** ক্লিক করুন
5. নাম দিন: `nid_applications` (অথবা যা খুশি)
6. Username এবং Password তৈরি করুন (নোট করে রাখুন)
7. Hostname দেখুন এবং নোট করুন (সাধারণত: `sql1.infinityfree.com` বা অনুরূপ)

**গুরুত্বপূর্ণ তথ্য নোট করুন:**
```
Hostname: (InfinityFree দ্বারা প্রদত্ত)
Username: (আপনি তৈরি করেছেন)
Password: (আপনি তৈরি করেছেন)
Database: nid_applications
```

---

## ধাপ 4: বর্তমান ডাটাবেস এক্সপোর্ট করুন

### পদ্ধতি 1: phpMyAdmin ব্যবহার করে (সহজ)

1. আপনার বর্তমান সার্ভারে phpMyAdmin খুলুন
2. লগইন করুন
3. **nid_applications** ডাটাবেস নির্বাচন করুন
4. উপরে **Export** ট্যাব ক্লিক করুন
5. সেটিংস:
   - Format: **SQL** নির্বাচন করুন
   - **Quick** অপশন সিলেক্ট করুন
   - **Go** ক্লিক করুন
6. ফাইল ডাউনলোড হয়ে যাবে (নাম: `nid_applications.sql`)

### পদ্ধতি 2: কমান্ড লাইন ব্যবহার করে (উন্নত)

```bash
mysqldump -u root -p nid_applications > nid_applications.sql
```

যখন পাসওয়ার্ড চাইবে, আপনার MySQL পাসওয়ার্ড দিন।

---

## ধাপ 5: InfinityFree এ ডাটাবেস ইমপোর্ট করুন

1. InfinityFree Dashboard এ যান
2. **Databases** → **MySQL Databases** খুঁজুন
3. আপনার ডাটাবেসের পাশে **phpMyAdmin** ক্লিক করুন
4. আপনার ডাটাবেস নির্বাচন করুন
5. **Import** ট্যাব ক্লিক করুন
6. **Choose File** ক্লিক করুন
7. আপনার `nid_applications.sql` ফাইল সিলেক্ট করুন
8. **Import** বাটন ক্লিক করুন
9. সাফল্যের বার্তা দেখবেন

✅ ডাটাবেস ট্রান্সফার সম্পন্ন!

---

## ধাপ 6: সকল PHP ফাইল আপলোড করুন

### FTP ব্যবহার করে:

1. InfinityFree Dashboard এ যান
2. **Files** → **FTP Accounts** খুঁজুন
3. একটি FTP অ্যাকাউন্ট তৈরি করুন (যদি না থাকে)
4. FTP ক্রেডেনশিয়াল নোট করুন:
   - Hostname
   - Username
   - Password

5. একটি FTP ক্লায়েন্ট ডাউনলোড করুন (FileZilla বিনামূল্যে):
   - https://filezilla-project.org/

6. FTP ক্লায়েন্টে সংযোগ করুন:
   - Host: InfinityFree FTP Hostname
   - Username: আপনার FTP ইউজারনেম
   - Password: আপনার FTP পাসওয়ার্ড

7. `public_html` ফোল্ডারে যান

8. সকল PHP ফাইল এখানে আপলোড করুন:
   - `init_nid_system.php`
   - `submit_form.html`
   - `submit_application.php`
   - `nid_dashboard.php`
   - `nid_view.php`
   - `nid_update_status.php`
   - `config.php` (আপডেটেড সংস্করণ)
   - `db.php`
   - `NID_SETUP.md`
   - `nid_index.html`

---

## ধাপ 7: config.php আপডেট করুন

আপনার `config.php` ফাইল এই তথ্য দিয়ে আপডেট করুন:

```php
<?php
define('DB_HOST', 'YOUR_INFINITYFREE_HOSTNAME');  // InfinityFree এ পাওয়া হোস্টনেম
define('DB_USER', 'YOUR_DATABASE_USERNAME');      // আপনি তৈরি করেছেন
define('DB_PASS', 'YOUR_DATABASE_PASSWORD');      // আপনি তৈরি করেছেন
define('DB_NAME', 'YOUR_DATABASE_NAME');          // ডাটাবেস নাম
define('BASE_URL', 'https://yourdomain.ml/');     // আপনার InfinityFree ডোমেইন

header('Content-Type: application/json');
?>
```

**উদাহরণ:**
```php
<?php
define('DB_HOST', 'sql1.infinityfree.com');
define('DB_USER', 'myaccount_niduser');
define('DB_PASS', 'SecurePassword123');
define('DB_NAME', 'myaccount_nidapp');
define('BASE_URL', 'https://mynidapp.ml/');

header('Content-Type: application/json');
?>
```

---

## ধাপ 8: আপনার অ্যাপ্লিকেশন চেষ্টা করুন

1. ব্রাউজারে এই URL খুলুন:
   ```
   https://yourdomain.ml/nid_index.html
   ```

2. সবকিছু লোড হলে ✅ সম্পন্ন!

3. Dashboard খুলুন:
   ```
   https://yourdomain.ml/nid_dashboard.php
   ```

4. নতুন অ্যাপ্লিকেশন জমা দিন এবং সবকিছু কাজ করছে কিনা যাচাই করুন।

---

## সমস্যা সমাধান

### সমস্যা 1: "Database connection failed"
- **সমাধান:** InfinityFree hostname, username, password চেক করুন
- phpMyAdmin খুলে দেখুন ডাটাবেস আছে কিনা

### সমস্যা 2: "Cannot connect to server"
- **সমাধান:** InfinityFree DNS সেটিংস সঠিক কিনা চেক করুন
- 24 ঘণ্টা অপেক্ষা করুন (DNS প্রসারণ সময়)

### সমস্যা 3: "Bengali text দেখাচ্ছে বিকৃত"
- **সমাধান:** phpMyAdmin খুলুন, ডাটাবেসে যান
- প্রতিটি টেবিল **Operations** → **Collation** `utf8mb4_unicode_ci` সেট করুন

### সমস্যা 4: ফাইল আপলোড হচ্ছে না
- **সমাধান:** FTP পারমিশন চেক করুন
- `public_html` এ রাইট পারমিশন আছে কিনা দেখুন

---

## নিরাপত্তা টিপস

1. **config.php** সবসময় সুরক্ষিত রাখুন
   - এতে সংবেদনশীল তথ্য আছে
   - কখনো শেয়ার করবেন না

2. **InfinityFree পাসওয়ার্ড শক্তিশালী করুন**
   - কমপক্ষে 12 অক্ষর
   - বিশেষ চিহ্ন ব্যবহার করুন

3. **HTTPS ব্যবহার করুন**
   - InfinityFree বিনামূল্যে SSL সার্টিফিকেট দেয়
   - সবসময় HTTPS লিঙ্ক ব্যবহার করুন

---

## উপকারী লিঙ্ক

- InfinityFree সাপোর্ট: https://www.infinityfree.net/community/
- FileZilla ডাউনলোড: https://filezilla-project.org/download.php
- phpMyAdmin গাইড: https://docs.phpmyadmin.net/

---

## পরবর্তী পদক্ষেপ

একবার InfinityFree এ সবকিছু কাজ করতে শুরু করলে:

1. **ব্যাকআপ নিন**: নিয়মিত ডাটাবেস ব্যাকআপ করুন
2. **মনিটর করুন**: ট্রাফিক এবং ডাটা ব্যবহার ট্র্যাক করুন
3. **স্কেল করুন**: প্রয়োজনে পেইড হোস্টিং এ যান

---

## সারসংক্ষেপ

| ধাপ | কাজ |
|-----|-----|
| 1 | InfinityFree অ্যাকাউন্ট তৈরি করুন |
| 2 | ডোমেইন সেটআপ করুন |
| 3 | MySQL ডাটাবেস তৈরি করুন |
| 4 | বর্তমান ডাটাবেস এক্সপোর্ট করুন |
| 5 | InfinityFree এ ইমপোর্ট করুন |
| 6 | সকল PHP ফাইল আপলোড করুন (FTP) |
| 7 | config.php আপডেট করুন |
| 8 | অ্যাপ্লিকেশন চেষ্টা করুন |

✅ **সম্পূর্ণ ট্রান্সফার প্রক্রিয়া মাত্র 30-45 মিনিট!**

---

**কোন প্রশ্ন থাকলে এই গাইড অনুসরণ করুন। সবকিছু কাজ করবে!**
