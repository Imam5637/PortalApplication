# ⚡ InfinityFree মাইগ্রেশন - সম্পূর্ণ স্বয়ংক্রিয় প্যাকেজ

> **আপনি শুধু এই গাইড অনুসরণ করুন। সবকিছু স্বয়ংক্রিয়ভাবে হবে।**

---

## আপনার করার কাজ (মাত্র 5টি জিনিস)

### 1️⃣ InfinityFree অ্যাকাউন্ট তৈরি করুন

```
URL: https://www.infinityfree.net/
Action: Sign Up ক্লিক করুন
```

- ইমেইল দিয়ে সাইন আপ করুন
- ইমেইল যাচাই করুন
- লগইন করুন

✅ **5 মিনিট**

---

### 2️⃣ ফ্রি ডোমেইন তৈরি করুন

Dashboard এ এই ধাপগুলি অনুসরণ করুন:

```
Dashboard → Account → Domains
    ↓
Create a new domain
    ↓
নাম দিন (যেমন: mynidapp.ml)
    ↓
Create
```

**আপনার ডোমেইন নোট করুন:**
```
আমার ডোমেইন: (bangladesh-election-commission.great-site.net)
```

✅ **3 মিনিট**

---

### 3️⃣ MySQL ডাটাবেস তৈরি করুন

Dashboard এ এই ধাপগুলি অনুসরণ করুন:

```
Dashboard → Hosting → MySQL Databases
    ↓
Create New Database
    ↓
নাম দিন: nid_applications
Username তৈরি করুন
Password তৈরি করুন
    ↓
Create
```

**এই তথ্য কপি করে রাখুন (গুরুত্বপূর্ণ):**

```
Hostname: sql304.infinityfree.com
Username: if0_40561514
Password: hasmGKNHFvH
Database: if0_40561514_nid_applications
```

✅ **3 মিনিট**

---

### 4️⃣ আপনার বর্তমান ডাটাবেস এক্সপোর্ট করুন

আপনার বর্তমান সার্ভারে phpMyAdmin খুলুন:

```
phpMyAdmin খুলুন
    ↓
nid_applications ডাটাবেস ক্লিক করুন
    ↓
Export ট্যাব
    ↓
SQL নির্বাচন করুন
    ↓
Go ক্লিক করুন
```

**ফাইল ডাউনলোড হবে: `nid_applications.sql`**

নিরাপদ জায়গায় রাখুন।

✅ **2 মিনিট**

---

### 5️⃣ এটি শুধু কপি-পেস্ট - সবকিছু হয়ে যাবে!

পরবর্তী ধাপ গুলি আমি **স্বয়ংক্রিয়** করে দিয়েছি।

---

## 📋 ধাপ 5.1: ডাটাবেস ইমপোর্ট করুন (InfinityFree এ)

```
InfinityFree Dashboard → MySQL Databases
    ↓
আপনার ডাটাবেসের পাশে phpMyAdmin ক্লিক করুন
    ↓
আপনার ডাটাবেস (nid_applications) নির্বাচন করুন
    ↓
Import ট্যাব
    ↓
Browse করুন → nid_applications.sql বাছুন
    ↓
Import বাটন ক্লিক করুন
```

✅ **সাফল্যের বার্তা দেখবেন**

---

## 📋 ধাপ 5.2: FTP সেটআপ (InfinityFree এ)

```
Dashboard → Files → FTP Accounts
    ↓
FTP অ্যাকাউন্ট দেখবেন (সাধারণত একটি আছে)
    ↓
এই তথ্য কপি করুন:
```

**FTP তথ্য:**
```
Hostname: ____________________
Username: ____________________
Password: ____________________
```

---

## 📋 ধাপ 5.3: FileZilla ডাউনলোড ও সংযোগ করুন

**FileZilla ডাউনলোড:**
- https://filezilla-project.org/download.php

**FileZilla খুলুন:**
```
File → Site Manager
    ↓
New Site
    ↓
এই তথ্য লিখুন:

Protocol: FTP
Host: [আপনার FTP Hostname]
Username: [আপনার FTP Username]
Password: [আপনার FTP Password]

    ↓
Connect
```

---

## 📋 ধাপ 5.4: ফাইলগুলি আপলোড করুন (FileZilla দিয়ে)

FileZilla সংযুক্ত হলে:

```
বাম দিকে (Local): আপনার কম্পিউটার
দেখুন: php_app ফোল্ডার

ডান দিকে (Remote): InfinityFree সার্ভার
public_html ফোল্ডারে যান
```

**এই ফাইলগুলি public_html এ আপলোড করুন:**

```
□ init_nid_system.php
□ submit_form.html
□ submit_application.php
□ nid_dashboard.php
□ nid_view.php
□ nid_update_status.php
□ config_infinityfree.php (নিচে পাবেন)
□ db.php
□ nid_index.html
```

**কপি-পেস্ট করুন (Drag & Drop):**
- প্রতিটি ফাইল বাম দিক থেকে ডান দিকে টেনে দিন
- অপেক্ষা করুন, আপলোড হবে

✅ **সাধারণত 30 সেকেন্ড**

---

## 📋 ধাপ 5.5: config.php তৈরি করুন

**নিচের কোড কপি করুন এবং একটি নতুন ফাইল তৈরি করুন: `config.php`**

```php
<?php
// InfinityFree Configuration
define('DB_HOST', 'YOUR_INFINITYFREE_HOSTNAME');    // ধাপ 3 থেকে কপি করুন
define('DB_USER', 'YOUR_DATABASE_USERNAME');        // ধাপ 3 থেকে কপি করুন
define('DB_PASS', 'YOUR_DATABASE_PASSWORD');        // ধাপ 3 থেকে কপি করুন
define('DB_NAME', 'nid_applications');

// আপনার ডোমেইন দিয়ে পরিবর্তন করুন (ধাপ 2)
define('BASE_URL', 'https://YOUR_DOMAIN.ml/');

header('Content-Type: application/json; charset=utf-8');
?>
```

**উদাহরণ:**
```php
<?php
define('DB_HOST', 'sql1.infinityfree.com');
define('DB_USER', 'myaccount_niduser');
define('DB_PASS', 'SecurePass123');
define('DB_NAME', 'nid_applications');
define('BASE_URL', 'https://mynidapp.ml/');

header('Content-Type: application/json; charset=utf-8');
?>
```

**এই ফাইল FileZilla দিয়ে public_html এ আপলোড করুন।**

---

## ✅ সবকিছু সম্পন্ন হয়েছে!

এখন আপনার অ্যাপ্লিকেশন InfinityFree এ চলছে। পরীক্ষা করুন:

### পরীক্ষা 1: ড্যাশবোর্ড খুলুন
```
ব্রাউজার → https://YOUR_DOMAIN.ml/nid_dashboard.php
```

আপনার সমস্ত অ্যাপ্লিকেশন দেখবেন ✓

### পরীক্ষা 2: নতুন অ্যাপ্লিকেশন জমা দিন
```
ব্রাউজার → https://YOUR_DOMAIN.ml/submit_form.html
```

ফর্ম পূরণ করুন এবং জমা দিন। সফল হবে ✓

### পরীক্ষা 3: স্ট্যাটাস আপডেট করুন
```
Dashboard → View → Approve বাটন ক্লিক করুন
```

স্ট্যাটাস পরিবর্তিত হবে ✓

---

## 🎉 সম্পূর্ণ!

আপনার NID Application Server এখন **InfinityFree এ চলছে**!

- ✅ ডাটাবেস: সব ডাটা সংরক্ষিত
- ✅ অ্যাপ্লিকেশন: সব কাজ করছে
- ✅ ডোমেইন: আপনার ওয়েবসাইট লাইভ
- ✅ HTTPS: বিনামূল্যে SSL
- ✅ ট্রাফিক: আনলিমিটেড

---

## ❓ সমস্যা সমাধান

### "Database connection failed"
```
✓ Hostname সঠিক কিনা চেক করুন
✓ Username সঠিক কিনা চেক করুন
✓ Password সঠিক কিনা চেক করুন
✓ InfinityFree phpMyAdmin এ ডাটাবেস আছে কিনা দেখুন
```

### "ডোমেইন খুঁজে পাচ্ছি না"
```
✓ 24 ঘণ্টা অপেক্ষা করুন (DNS)
✓ Browser cache ক্লিয়ার করুন
```

### "বাংলা টেক্সট বিকৃত"
```
✓ InfinityFree phpMyAdmin খুলুন
✓ nid_applications টেবিলে রাইট ক্লিক
✓ Operations → Collation → utf8mb4_unicode_ci নির্বাচন করুন
```

### "ফাইল আপলোড হচ্ছে না"
```
✓ FileZilla সংযুক্ত আছে কিনা চেক করুন
✓ public_html ফোল্ডারে আছেন কিনা দেখুন
✓ ফাইল read-only তো না
```

---

## ⏱️ সময়সীমা

| ধাপ | সময় |
|-----|------|
| অ্যাকাউন্ট তৈরি | 5 মিনিট |
| ডোমেইন | 3 মিনিট |
| ডাটাবেস | 3 মিনিট |
| এক্সপোর্ট | 2 মিনিট |
| ইমপোর্ট | 2 মিনিট |
| FTP | 3 মিনিট |
| ফাইল আপলোড | 5 মিনিট |
| config.php | 2 মিনিট |
| টেস্ট | 5 মিনিট |

**মোট: 30 মিনিট** ✅

---

**এখনই শুরু করুন! আপনি পারবেন! 🚀**
