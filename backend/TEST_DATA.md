# Test Data for Forms

## 📅 Appointment Booking Test Data

### Example 1: Dog Vaccination
```json
{
  "owner_name": "John Smith",
  "pet_name": "Buddy",
  "pet_type": "Dog",
  "service": "Vaccination",
  "date": "2024-12-25T10:00:00.000Z",
  "time": "10:00",
  "phone": "9876543210",
  "notes": "Annual vaccination checkup for Buddy"
}
```

### Example 2: Cat Grooming
```json
{
  "owner_name": "Sarah Johnson",
  "pet_name": "Whiskers",
  "pet_type": "Cat",
  "service": "Grooming",
  "date": "2024-12-20T14:30:00.000Z",
  "time": "14:30",
  "phone": "9123456789",
  "notes": "Full grooming service including nail trimming"
}
```

### Example 3: Bird Checkup
```json
{
  "owner_name": "Mike Davis",
  "pet_name": "Polly",
  "pet_type": "Bird",
  "service": "General Checkup",
  "date": "2024-12-22T09:00:00.000Z",
  "time": "09:00",
  "phone": "9988776655",
  "notes": "Routine health check for Polly"
}
```

### Example 4: Rabbit Consultation
```json
{
  "owner_name": "Emily Brown",
  "pet_name": "Bunny",
  "pet_type": "Rabbit",
  "service": "Consultation",
  "date": "2024-12-21T11:00:00.000Z",
  "time": "11:00",
  "phone": "9876123456",
  "notes": "Diet consultation for Bunny"
}
```

### Example 5: Dog Surgery
```json
{
  "owner_name": "Robert Wilson",
  "pet_name": "Max",
  "pet_type": "Dog",
  "service": "Surgery",
  "date": "2024-12-28T08:00:00.000Z",
  "time": "08:00",
  "phone": "9123987654",
  "notes": "Neutering surgery for Max"
}
```

### Example 6: Cat Emergency
```json
{
  "owner_name": "Lisa Anderson",
  "pet_name": "Luna",
  "pet_type": "Cat",
  "service": "Emergency Care",
  "date": "2024-12-19T16:00:00.000Z",
  "time": "16:00",
  "phone": "9987654321",
  "notes": "Urgent care needed for Luna"
}
```

---

## 🐾 Adoption Application Test Data

### Example 1: Adopt a Dog
```json
{
  "pet": "PET_ID_HERE",  // Replace with actual pet ID from database
  "full_name": "John Smith",
  "email": "john.smith@example.com",
  "phone": "9876543210",
  "address": "123 Main Street, City, State, 12345",
  "reason": "I have always wanted a dog and have a large backyard perfect for a pet. I work from home and can provide constant care and attention."
}
```

### Example 2: Adopt a Cat
```json
{
  "pet": "PET_ID_HERE",
  "full_name": "Sarah Johnson",
  "email": "sarah.j@example.com",
  "phone": "9123456789",
  "address": "456 Oak Avenue, Apartment 5B, City, State, 67890",
  "reason": "I am looking for a companion cat. My apartment is pet-friendly and I have experience with cats from my childhood."
}
```

### Example 3: Adopt a Bird
```json
{
  "pet": "PET_ID_HERE",
  "full_name": "Mike Davis",
  "email": "mike.davis@example.com",
  "phone": "9988776655",
  "address": "789 Pine Road, City, State, 54321",
  "reason": "I am an experienced bird owner and have a spacious cage setup ready. Looking to provide a loving home for a bird."
}
```

---

## 🛁 Service Booking Test Data

### Example 1: Dog Grooming Service
```json
{
  "service_name": "Full Grooming",
  "owner_name": "John Smith",
  "pet_name": "Buddy",
  "email": "john.smith@example.com",
  "phone": "9876543210",
  "preferred_date": "2024-12-25T10:00:00.000Z",
  "preferred_time": "10:00",
  "notes": "Please include nail trimming and ear cleaning"
}
```

### Example 2: Cat Spa Service
```json
{
  "service_name": "Spa Treatment",
  "owner_name": "Sarah Johnson",
  "pet_name": "Whiskers",
  "email": "sarah.j@example.com",
  "phone": "9123456789",
  "preferred_date": "2024-12-20T14:30:00.000Z",
  "preferred_time": "14:30",
  "notes": "Full spa package with bath and grooming"
}
```

### Example 3: Pet Training Service
```json
{
  "service_name": "Training Session",
  "owner_name": "Robert Wilson",
  "pet_name": "Max",
  "email": "robert.w@example.com",
  "phone": "9123987654",
  "preferred_date": "2024-12-22T09:00:00.000Z",
  "preferred_time": "09:00",
  "notes": "Basic obedience training for 6-month-old puppy"
}
```

### Example 4: Pet Boarding Service
```json
{
  "service_name": "Boarding",
  "owner_name": "Emily Brown",
  "pet_name": "Bunny",
  "email": "emily.b@example.com",
  "phone": "9876123456",
  "preferred_date": "2024-12-28T08:00:00.000Z",
  "preferred_time": "08:00",
  "notes": "Need boarding for 3 days while traveling"
}
```

---

## 📝 Important Notes for Testing

### Date Format
- Dates must be in **ISO 8601 format** (YYYY-MM-DDTHH:mm:ss.sssZ)
- Dates must be **in the future**
- Example: `"2024-12-25T10:00:00.000Z"`

### Time Format
- Time must be in **24-hour format** (HH:MM)
- Valid examples: `"09:00"`, `"14:30"`, `"16:45"`
- Invalid examples: `"9:00"` (missing leading zero), `"2:30 PM"` (12-hour format)

### Phone Number Format
- Must be **exactly 10 digits**
- Numbers only (no spaces, dashes, or symbols)
- Valid examples: `"9876543210"`, `"9123456789"`
- Invalid examples: `"98765 43210"` (has space), `"987-654-3210"` (has dashes)

### Email Format
- Must be valid email format
- Valid examples: `"john.smith@example.com"`, `"user123@gmail.com"`
- Invalid examples: `"notanemail"`, `"user@domain"` (no TLD)

### Required Fields
- **Appointments**: owner_name, pet_name, pet_type, service, date, time, phone
- **Adoptions**: pet, full_name, email, phone, address, reason
- **Service Bookings**: service_name, owner_name, pet_name, email, phone, preferred_date, preferred_time

### Optional Fields
- **Appointments**: notes
- **Service Bookings**: notes

---

## 🧪 Testing Scenarios

### Test Valid Data
Use the examples above to test successful form submissions.

### Test Invalid Data (Should Fail)

#### Invalid Phone Numbers:
- `"123"` - Too short
- `"12345678901"` - Too long
- `"98765 43210"` - Has space
- `"987-654-3210"` - Has dashes

#### Invalid Dates:
- `"2020-01-01"` - Past date (should fail)
- `"invalid-date"` - Invalid format

#### Invalid Times:
- `"9:00"` - Missing leading zero
- `"2:30 PM"` - 12-hour format
- `"25:00"` - Invalid hour

#### Invalid Emails:
- `"notanemail"` - No @ symbol
- `"user@domain"` - No TLD
- `"user@.com"` - Invalid domain

#### Invalid Passwords (for registration):
- `"short"` - Too short
- `"nouppercase123!"` - No uppercase
- `"NOLOWERCASE123!"` - No lowercase
- `"NoNumbers!"` - No numbers
- `"NoSpecial123"` - No special characters

---

## 🔗 API Endpoints for Testing

### Create Appointment
```
POST http://localhost:5000/api/appointments
Headers: Authorization: Bearer YOUR_JWT_TOKEN
Body: (use appointment JSON above)
```

### Create Adoption Application
```
POST http://localhost:5000/api/adoptions
Headers: Authorization: Bearer YOUR_JWT_TOKEN
Body: (use adoption JSON above)
```

### Create Service Booking
```
POST http://localhost:5000/api/service-bookings
Headers: Authorization: Bearer YOUR_JWT_TOKEN
Body: (use service booking JSON above)
```

---

## 💡 Quick Test Tips

1. **Get a Pet ID for Adoption**: First, get pets from `/api/pets` endpoint to get a valid pet ID
2. **Get JWT Token**: Login first at `/api/auth/login` to get a token
3. **Use Future Dates**: Always use dates in the future (at least tomorrow)
4. **Test Validation**: Try submitting invalid data to see validation errors
5. **Check Conflicts**: Try booking the same phone number at the same date/time twice

