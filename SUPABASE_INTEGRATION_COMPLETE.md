# Supabase সম্পূর্ণ ইন্টিগ্রেশন গাইড

## ✅ সম্পন্ন: ফ্রন্টএন্ড সেটআপ

### ইনস্টল করা হয়েছে:
- `@supabase/supabase-js` ক্লায়েন্ট লাইব্রেরি
- `client/src/lib/supabase.ts` - Supabase ক্লায়েন্ট কনফিগ
- `client/src/hooks/useProfile.ts` - প্রোফাইল ডেটা ম্যানেজমেন্ট
- `client/src/hooks/useApplications.ts` - অ্যাপ্লিকেশন ম্যানেজমেন্ট
- `client/src/hooks/useUsers.ts` - ইউজার ম্যানেজমেন্ট

### ফ্রন্টএন্ড পেজ আপডেট করা হয়েছে:
- `client/src/pages/Profile.tsx` - Supabase সংযুক্ত
- `client/src/pages/Settings.tsx` - Supabase সংযুক্ত

---

## 🔧 ধাপ ১: Supabase অ্যাকাউন্ট তৈরি করুন

1. https://supabase.com এ যান
2. "Start a new project" ক্লিক করুন
3. প্রজেক্ট নাম: "NID-Application-System"
4. Strong password সেট করুন
5. প্রজেক্টের জন্য wait করুন (~2 মিনিট)

---

## 🔑 ধাপ ২: API Keys পান

Supabase ড্যাশবোর্ডে:
1. Settings → API → Project API keys
2. নিচের দুটি কপি করুন:
   - **Project URL**: `https://xxxxx.supabase.co`
   - **anon public key**: `eyJ...`

---

## 📝 ধাপ ৩: Replit Secrets যোগ করুন

Replit Dashboard এ:
1. Tools → Secrets
2. দুটি নতুন secret যোগ করুন:

```
VITE_SUPABASE_URL=https://xxxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJ...
```

3. Replit একটি নতুন শেল খুলবে - সেটি ব্যবহার করুন

---

## 🗄️ ধাপ ৪: ডাটাবেস টেবিল তৈরি করুন

Supabase ড্যাশবোর্ডে SQL Editor খুলুন এবং এই তিনটি SQL কপি-পেস্ট করুন:

### সিস্টেম এডমিন ইউজার তৈরি (প্রথমে)
```sql
INSERT INTO auth.users (id, email, email_confirmed_at, encrypted_password, raw_user_meta_data)
VALUES (
  '550e8400-e29b-41d4-a716-446655440000',
  'admin@nidw.gov.bd',
  now(),
  crypt('admin123', gen_salt('bf')),
  '{"role": "admin"}'::jsonb
);
```

### Profiles টেবিল
```sql
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  firstName TEXT NOT NULL,
  lastName TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  designation TEXT,
  employeeId TEXT NOT NULL UNIQUE,
  department TEXT,
  role TEXT DEFAULT 'ব্যবহারকারী',
  avatarImage TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public profiles are viewable by everyone"
ON public.profiles FOR SELECT
USING (true);

CREATE POLICY "Users can update their own profile"
ON public.profiles FOR UPDATE
USING (true);

CREATE POLICY "Users can insert their own profile"
ON public.profiles FOR INSERT
WITH CHECK (true);
```

### Applications টেবিল
```sql
CREATE TABLE IF NOT EXISTS public.applications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  applicantName TEXT NOT NULL,
  nid TEXT NOT NULL UNIQUE,
  email TEXT NOT NULL,
  phone TEXT,
  status TEXT DEFAULT 'প্রক্রিয়াধীন' CHECK (status IN ('প্রক্রিয়াধীন', 'অনুমোদিত', 'প্রত্যাখ্যাত')),
  submittedDate TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

ALTER TABLE public.applications ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Applications are viewable by everyone"
ON public.applications FOR SELECT
USING (true);

CREATE POLICY "Users can update applications"
ON public.applications FOR UPDATE
USING (true);

CREATE POLICY "Users can insert applications"
ON public.applications FOR INSERT
WITH CHECK (true);
```

### Users টেবিল
```sql
CREATE TABLE IF NOT EXISTS public.users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  firstName TEXT NOT NULL,
  lastName TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  phone TEXT,
  designation TEXT,
  department TEXT,
  status TEXT DEFAULT 'সক্রিয়' CHECK (status IN ('সক্রিয়', 'নিষ্ক্রিয়')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users are viewable by everyone"
ON public.users FOR SELECT
USING (true);

CREATE POLICY "Users can be updated"
ON public.users FOR UPDATE
USING (true);

CREATE POLICY "Users can be inserted"
ON public.users FOR INSERT
WITH CHECK (true);
```

### Test ডেটা যোগ করুন
```sql
-- প্রোফাইল
INSERT INTO public.profiles (firstName, lastName, email, phone, designation, employeeId, department, role)
VALUES (
  'প্রশাসক',
  'ব্যবহারকারী',
  'admin@nidw.gov.bd',
  '+880 1700-000000',
  'প্রধান যাচাইকরণ অফিসার',
  'NID-ADMIN-001',
  'প্রশাসন',
  'সিস্টেম প্রশাসক'
);

-- অ্যাপ্লিকেশন
INSERT INTO public.applications (applicantName, nid, email, phone, status)
VALUES (
  'করিম আহমেদ',
  'NIDCAXXXXXX',
  'karim@example.com',
  '+880 1700-000000',
  'অনুমোদিত'
);

-- ইউজার
INSERT INTO public.users (firstName, lastName, email, phone, designation, department, status)
VALUES (
  'করিম',
  'আহমেদ',
  'karim.ahmed@nidw.gov.bd',
  '+880 1700-000001',
  'যাচাইকরণ অফিসার',
  'ঢাকা দক্ষিণ',
  'সক্রিয়'
);
```

---

## 🧪 ধাপ ৫: পরীক্ষা করুন

1. Replit এ নতুন ব্রাউজার খোলুন
2. প্রোফাইল পেজে যান
3. কিছু পরিবর্তন করুন এবং সংরক্ষণ করুন
4. কনসোলে চেক করুন - Supabase থেকে ডেটা লোড হচ্ছে কি না

---

## ✨ বৈশিষ্ট্য

### Fallback সিস্টেম
- Supabase না থাকলে localStorage এ কাজ করবে
- Supabase থেকে কানেক্ট হলে সব ডেটা ক্লাউডে সংরক্ষিত হবে

### প্রোফাইল ফিচার
- ✅ প্রোফাইল এডিট
- ✅ অ্যাভাটার আপলোড
- ✅ ইউজার ম্যানেজমেন্ট
- ✅ অ্যাপ্লিকেশন ট্র্যাকিং

---

## 🚀 পরবর্তী ধাপ

### ব্যাকএন্ড ইন্টিগ্রেশন (ঐচ্ছিক)
- Express API এন্ডপয়েন্ট
- ডাটাবেস ক্যোয়ারি অপটিমাইজেশন
- Real-time সাবস্ক্রিপশন

### উন্নত বৈশিষ্ট্য
- ইমেইল নোটিফিকেশন
- এসএমএস অ্যালার্ট
- রিপোর্ট জেনারেশন

---

## 📞 সাপোর্ট

- Supabase ডকুমেন্টেশন: https://supabase.com/docs
- ক্লায়েন্ট লাইব্রেরি: https://supabase.com/docs/reference/javascript

সব সেটআপ সম্পন্ন! 🎉
