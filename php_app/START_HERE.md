# 🚀 শুরু করুন এখানে থেকে

## আপনার করার কাজ (মাত্র এই ধাপগুলি)

### ধাপ 1: আমার তৈরি এক্সপোর্ট টুল ব্যবহার করুন

ব্রাউজারে এই URL খুলুন:
```
http://localhost/php_app/QUICK_EXPORT_DB.php
```

**"এক্সপোর্ট এবং ডাউনলোড করুন" বাটন ক্লিক করুন**

✅ ফাইল ডাউনলোড হবে: `nid_applications_DATE_TIME.sql`

---

### ধাপ 2: InfinityFree অ্যাকাউন্ট তৈরি করুন

যান: https://www.infinityfree.net/
- Sign Up ক্লিক করুন
- ইমেইল দিয়ে সাইন আপ করুন

**সময়: 5 মিনিট**

---

### ধাপ 3: ফ্রি ডোমেইন + MySQL ডাটাবেস তৈরি করুন

InfinityFree Dashboard এ:

```
1. Dashboard → Account → Domains → Create New Domain
   দিন: mynidapp.ml (অথবা যা খুশি)
   
2. Dashboard → Hosting → MySQL Databases → Create New Database
   Database Name: nid_applications
   Username: (নিজে তৈরি করুন) 
   Password: (শক্তিশালী পাসওয়ার্ড দিন)
```

**এই 4টি তথ্য নোট করুন (গুরুত্বপূর্ণ):**
```
Hostname: ____________________
Username: ____________________
Password: ____________________
Domain: ____________________
```

**সময়: 5 মিনিট**

---

### ধাপ 4: ডাটাবেস ইমপোর্ট করুন

InfinityFree Dashboard:

```
MySQL Databases → [আপনার ডাটাবেস] → phpMyAdmin
    ↓
Import ট্যাব
    ↓
Browse → nid_applications_*.sql ফাইল বাছুন
    ↓
Import বাটন ক্লিক করুন
```

**সময়: 2 মিনিট**

---

### ধাপ 5: FTP দিয়ে সকল ফাইল আপলোড করুন

**1. FileZilla ডাউনলোড করুন:**
https://filezilla-project.org/download.php

**2. FileZilla খুলুন → File → Site Manager → New Site**

এই তথ্য দিন:
```
Protocol: FTP
Host: [InfinityFree FTP Hostname]
Username: [InfinityFree FTP Username]
Password: [InfinityFree FTP Password]

Connect ক্লিক করুন
```

**3. public_html এ যান এবং এই ফাইল আপলোড করুন:**
```
✓ init_nid_system.php
✓ submit_form.html
✓ submit_application.php
✓ nid_dashboard.php
✓ nid_view.php
✓ nid_update_status.php
✓ db.php
✓ nid_index.html
```

(আপনার কম্পিউটার → public_html ফোল্ডারে টেনে দিন)

**সময়: 5 মিনিট**

---

### ধাপ 6: config.php তৈরি করুন (গুরুত্বপূর্ণ)

**আমার টেমপ্লেট ফাইল ব্যবহার করুন:** `config_infinityfree_template.php`

```
1. এই ফাইল খুলুন
2. আপনার তথ্য দিয়ে পূরণ করুন:
   - Hostname
   - Username
   - Password
   - Domain

3. ফাইল সেভ করুন
4. নাম পরিবর্তন করুন: config.php
5. FileZilla দিয়ে public_html এ আপলোড করুন
```

**উদাহরণ:**
```php
define('DB_HOST', 'sql1.infinityfree.com');
define('DB_USER', 'if0_12345_niduser');
define('DB_PASS', 'MyPassword123');
define('DB_NAME', 'nid_applications');
define('BASE_URL', 'https://mynidapp.ml/');
```

**সময়: 2 মিনিট**

---

### ধাপ 7: পরীক্ষা করুন

ব্রাউজারে খুলুন:

**ড্যাশবোর্ড:**
```
https://YOUR_DOMAIN.ml/nid_dashboard.php
```

✅ আপনার সব অ্যাপ্লিকেশন দেখবেন!

**নতুন অ্যাপ্লিকেশন জমা দিন:**
```
https://YOUR_DOMAIN.ml/submit_form.html
```

✅ সবকিছু কাজ করছে!

---

## 🎉 সম্পূর্ণ!

আপনার **NID Application Server** এখন InfinityFree এ চলছে! 🚀

- ✅ ডাটাবেস: স্থানান্তরিত (সব ডাটা সংরক্ষিত)
- ✅ অ্যাপ্লিকেশন: লাইভ
- ✅ ডোমেইন: আপনার ওয়েবসাইট
- ✅ HTTPS: বিনামূল্যে SSL

**সময়মোট: 30 মিনিট** ⏱️

---

## ❓ সমস্যা হলে

**Database connection error?**
- InfinityFree phpMyAdmin খুলুন
- Hostname, Username, Password সঠিক কিনা দেখুন

**ডোমেইন খুঁজে পাচ্ছি না?**
- 24 ঘণ্টা অপেক্ষা করুন
- Browser cache সাফ করুন

**বাংলা টেক্সট বিকৃত?**
- InfinityFree phpMyAdmin → Collation → utf8mb4_unicode_ci

---

## 📚 বিস্তারিত গাইড

আরো তথ্য চান? দেখুন:
- `AUTO_MIGRATION_GUIDE.md` - সম্পূর্ণ বিস্তারিত
- `INFINITYFREE_DEPLOYMENT.md` - পূর্ণ ডকুমেন্টেশন
- `INFINITYFREE_CHECKLIST.txt` - চেকলিস্ট

---

**এখনই শুরু করুন! আপনি পারবেন! 💪**
