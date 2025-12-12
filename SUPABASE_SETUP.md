# Supabase সেটআপ গাইড

## ধাপ ১: Supabase প্রজেক্ট তৈরি করুন
1. [supabase.com](https://supabase.com) এ যান
2. নতুন প্রজেক্ট তৈরি করুন
3. প্রজেক্ট URL এবং Anon Key কপি করুন

## ধাপ ২: পরিবেশ ভেরিয়েবল সেট করুন
Replit এ Secrets যোগ করুন:
- `VITE_SUPABASE_URL` = আপনার Supabase URL
- `VITE_SUPABASE_ANON_KEY` = আপনার Anon Key

## ধাপ ৩: Supabase ডাটাবেস টেবিল তৈরি করুন

### Profiles টেবিল
```sql
CREATE TABLE profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  firstName TEXT NOT NULL,
  lastName TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  designation TEXT,
  employeeId TEXT NOT NULL UNIQUE,
  department TEXT,
  role TEXT,
  avatarImage TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

### Applications টেবিল
```sql
CREATE TABLE applications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  applicantName TEXT NOT NULL,
  nid TEXT NOT NULL UNIQUE,
  email TEXT NOT NULL,
  phone TEXT,
  status TEXT DEFAULT 'প্রক্রিয়াধীন',
  submittedDate TIMESTAMP DEFAULT NOW(),
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

### Users টেবিল
```sql
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  firstName TEXT NOT NULL,
  lastName TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  designation TEXT,
  department TEXT,
  status TEXT DEFAULT 'সক্রিয়',
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

## ধাপ ৪: ফ্রন্টএন্ড ইন্টিগ্রেশন
সমস্ত প্রোফাইল এবং ডেটা localStorage এর পরিবর্তে Supabase থেকে লোড হবে।

## প্রয়োজনীয় কমান্ড
```bash
npm install @supabase/supabase-js
```

সম্পন্ন! এখন ফ্রন্টএন্ড Supabase ডাটাবেসের সাথে সংযুক্ত।
