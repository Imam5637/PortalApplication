# API ইন্টিগ্রেশন উদাহরণ

## ফ্রন্টএন্ড হুক ব্যবহার

### প্রোফাইল লোড করুন
```typescript
import { useProfile } from '@/hooks/useProfile';

export function ProfileComponent() {
  const { profile, loading, error, updateProfile } = useProfile('NID-ADMIN-001');
  
  if (loading) return <div>লোড হচ্ছে...</div>;
  if (error) return <div>ত্রুটি: {error}</div>;
  
  return (
    <div>
      <h1>{profile?.firstName} {profile?.lastName}</h1>
      <button onClick={() => updateProfile({ firstName: 'নতুন নাম' })}>
        আপডেট
      </button>
    </div>
  );
}
```

### অ্যাপ্লিকেশন তালিকা
```typescript
import { useApplications } from '@/hooks/useApplications';

export function ApplicationsList() {
  const { applications, loading, updateApplication } = useApplications();
  
  const handleStatusChange = async (id: string, status: string) => {
    await updateApplication(id, { status });
  };
  
  return (
    <div>
      {applications.map(app => (
        <div key={app.id}>
          <h3>{app.applicantName}</h3>
          <p>অবস্থা: {app.status}</p>
          <button onClick={() => handleStatusChange(app.id, 'অনুমোদিত')}>
            অনুমোদন দিন
          </button>
        </div>
      ))}
    </div>
  );
}
```

### ব্যবহারকারী ব্যবস্থাপনা
```typescript
import { useUsers } from '@/hooks/useUsers';

export function UsersManagement() {
  const { users, addUser, deleteUser } = useUsers();
  
  const handleAddUser = async () => {
    const newUser = {
      firstName: 'নতুন',
      lastName: 'ব্যবহারকারী',
      email: 'new@example.com',
      phone: '+880 1700-000000',
      designation: 'কর্মচারী',
      department: 'প্রশাসন',
      status: 'সক্রিয়'
    };
    
    await addUser(newUser);
  };
  
  return (
    <div>
      <button onClick={handleAddUser}>নতুন ব্যবহারকারী যোগ করুন</button>
      {users.map(user => (
        <div key={user.id}>
          {user.firstName} {user.lastName}
          <button onClick={() => deleteUser(user.id)}>মুছুন</button>
        </div>
      ))}
    </div>
  );
}
```

---

## সরাসরি Supabase ক্লায়েন্ট ব্যবহার

### সিলেক্ট
```typescript
import { supabase } from '@/lib/supabase';

const { data, error } = await supabase
  .from('profiles')
  .select('*')
  .eq('employeeId', 'NID-ADMIN-001');
```

### ইনসার্ট
```typescript
const { data, error } = await supabase
  .from('profiles')
  .insert([
    {
      firstName: 'আহমেদ',
      lastName: 'খান',
      email: 'ahmed@example.com',
      employeeId: 'NID-001'
    }
  ]);
```

### আপডেট
```typescript
const { data, error } = await supabase
  .from('profiles')
  .update({ firstName: 'নতুন নাম' })
  .eq('id', profile_id);
```

### ডিলিট
```typescript
const { data, error } = await supabase
  .from('profiles')
  .delete()
  .eq('id', profile_id);
```

---

## রিয়েল-টাইম সাবস্ক্রিপশন

```typescript
const channel = supabase
  .channel('profile-changes')
  .on(
    'postgres_changes',
    {
      event: '*',
      schema: 'public',
      table: 'profiles'
    },
    (payload) => {
      console.log('পরিবর্তন:', payload);
      // UI আপডেট করুন
    }
  )
  .subscribe();

// আনসাবস্ক্রাইব করতে
supabase.removeChannel(channel);
```

---

## রিসোর্স রেফারেন্স

- [Supabase JS ডকুমেন্টেশন](https://supabase.com/docs/reference/javascript)
- [Query Builder](https://supabase.com/docs/reference/javascript/select)
- [Auth ডকুমেন্টেশন](https://supabase.com/docs/guides/auth)
- [Storage ফাইল আপলোড](https://supabase.com/docs/guides/storage)
