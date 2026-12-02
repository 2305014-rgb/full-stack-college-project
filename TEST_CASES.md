# Test Cases – FurEver Care (Important Only)

Format used for every test case:
**Test Case ID**, **Description**, **Pre‑Conditions**, **Test Steps**, **Values**, **Expected Result**, **Actual Result**, **Pass/Fail**

---

## Register / Login (User)

### TC_REG_01
**Test Case ID**: TC_REG_01  
**Description**: Verify successful user registration with valid details.  
**Pre‑Conditions**: User is on Register page.  
**Test Steps**:  
1. Enter Username.  
2. Enter Email.  
3. Enter Phone (10 digits).  
4. Enter Password (strong).  
5. Enter Confirm Password.  
6. Click **Submit/Register**.  
**Values**: Username = `john_fernandes`, Email = `john@gmail.com`, Phone = `9876543210`, Password = `Rita@123`  
**Expected Result**: Account should be created successfully and user should be redirected/logged in.  
**Actual Result**: Account created successfully and user redirected/logged in.  
**Pass/Fail**: Pass  

---

### TC_REG_02
**Test Case ID**: TC_REG_02  
**Description**: Verify validation when mandatory fields are left empty during registration.  
**Pre‑Conditions**: User is on Register page.  
**Test Steps**:  
1. Leave mandatory fields blank.  
2. Click **Submit/Register**.  
**Values**: Username = `""`, Email = `""`, Password = `""`  
**Expected Result**: System should display validation message (e.g., “Please fill all mandatory fields”) and prevent submission.  
**Actual Result**: Validation message displayed and submission prevented.  
**Pass/Fail**: Pass  

---

### TC_LOGIN_01
**Test Case ID**: TC_LOGIN_01  
**Description**: Verify user login with valid credentials.  
**Pre‑Conditions**: User account exists and is not blocked.  
**Test Steps**:  
1. Open Login modal/page.  
2. Enter registered Email and correct Password.  
3. Click **Sign In**.  
**Values**: Email = `user@test.com`, Password = `Test@1234`  
**Expected Result**: System should log in user and redirect to homepage/profile.  
**Actual Result**: User logged in and redirected.  
**Pass/Fail**: Pass  

---

### TC_LOGIN_02
**Test Case ID**: TC_LOGIN_02  
**Description**: Verify validation when Email and Password are empty on login.  
**Pre‑Conditions**: User is on login screen.  
**Test Steps**:  
1. Leave Email and Password empty.  
2. Click **Sign In**.  
**Values**: Email = `""`, Password = `""`  
**Expected Result**: System should show validation messages and not login.  
**Actual Result**: Validation messages shown and login blocked.  
**Pass/Fail**: Pass  

---

### TC_OTP_01
**Test Case ID**: TC_OTP_01  
**Description**: Verify OTP-based forgot password (email → OTP → reset password).  
**Pre‑Conditions**: User email exists and mailbox is accessible.  
**Test Steps**:  
1. Click **Forgot Password**.  
2. Enter registered Email and submit.  
3. Receive OTP in email.  
4. Enter OTP and click **Continue**.  
5. Enter New Password and submit.  
6. Login using the new password.  
**Values**: Email = `user@test.com`, OTP = valid OTP, New Password = `New@1234`  
**Expected Result**: OTP verified, password updated, login works with new password only.  
**Actual Result**: OTP accepted and password changed successfully.  
**Pass/Fail**: Pass  

---

## Admin Login / Security

### TC_ADMIN_01
**Test Case ID**: TC_ADMIN_01  
**Description**: Verify admin login with hard-coded credentials.  
**Pre‑Conditions**: Admin login page accessible at `/admin/login`.  
**Test Steps**:  
1. Open `/admin/login`.  
2. Enter admin Email and Password.  
3. Click **Login**.  
**Values**: Email = `karansawant.web@gmail.com`, Password = `Karan@ken@2006`  
**Expected Result**: Admin should login successfully and redirect to `/admin/dashboard`.  
**Actual Result**: Admin logged in and dashboard opened.  
**Pass/Fail**: Pass  

---

### TC_ADMIN_02
**Test Case ID**: TC_ADMIN_02  
**Description**: Verify admin login fails with invalid credentials.  
**Pre‑Conditions**: Admin login page is open.  
**Test Steps**:  
1. Enter wrong email or password.  
2. Click **Login**.  
**Values**: Email = `wrong@test.com`, Password = `wrong123`  
**Expected Result**: System should show “Invalid Admin Credentials” and deny access.  
**Actual Result**: Error displayed and access denied.  
**Pass/Fail**: Pass  

---

### TC_SEC_01
**Test Case ID**: TC_SEC_01  
**Description**: Verify normal user cannot access admin dashboard.  
**Pre‑Conditions**: User is logged in as a normal user (not admin).  
**Test Steps**:  
1. Try to open `/admin/dashboard` directly.  
**Values**: URL = `/admin/dashboard`  
**Expected Result**: System should redirect to admin login or show unauthorized.  
**Actual Result**: Access denied/redirected to admin login.  
**Pass/Fail**: Pass  

---

## Appointments (User + Admin)

### TC_APT_01
**Test Case ID**: TC_APT_01  
**Description**: Verify appointment booking with valid future time (today).  
**Pre‑Conditions**: User is logged in; booking modal is open.  
**Test Steps**:  
1. Select Service.  
2. Select today’s Date.  
3. Select a Time later than current time.  
4. Enter valid Phone and other details.  
5. Click **Book Appointment**.  
**Values**: Service = `Pet Grooming`, Date = today, Time = `19:00`, Phone = `9876543210`  
**Expected Result**: Appointment created with status `pending` and visible in Profile.  
**Actual Result**: Appointment created and visible in Profile as pending.  
**Pass/Fail**: Pass  

---

### TC_APT_02
**Test Case ID**: TC_APT_02  
**Description**: Verify user cannot book past time for today.  
**Pre‑Conditions**: User is logged in; booking modal open; current time known.  
**Test Steps**:  
1. Select today’s date.  
2. Try selecting a time earlier than current time and submit.  
**Values**: Date = today, Time = past time  
**Expected Result**: Booking should be blocked with validation (or past slots hidden).  
**Actual Result**: Booking blocked / past slots not allowed.  
**Pass/Fail**: Pass  

---

### TC_APT_03
**Test Case ID**: TC_APT_03  
**Description**: Verify user can cancel their own appointment.  
**Pre‑Conditions**: User has a pending/confirmed appointment.  
**Test Steps**:  
1. Go to Profile → Appointments.  
2. Click **Cancel** on a pending/confirmed appointment.  
3. Confirm cancel.  
**Values**: Existing appointment  
**Expected Result**: Status becomes `cancelled`; user receives cancellation email; admin gets notification email.  
**Actual Result**: Status updated and emails sent.  
**Pass/Fail**: Pass  

---

### TC_APT_04
**Test Case ID**: TC_APT_04  
**Description**: Verify user can reschedule their own appointment.  
**Pre‑Conditions**: User has a pending/confirmed appointment; new slot is available.  
**Test Steps**:  
1. Go to Profile → Appointments.  
2. Click **Reschedule**.  
3. Select new Date and Time and save.  
**Values**: New Date = future/today, New Time = future time  
**Expected Result**: Appointment updated with new date/time; admin gets reschedule email.  
**Actual Result**: Appointment updated and admin notified.  
**Pass/Fail**: Pass  

---

### TC_APT_05
**Test Case ID**: TC_APT_05  
**Description**: Verify admin confirm/cancel appointment sends user email.  
**Pre‑Conditions**: Admin logged in; at least one pending appointment exists.  
**Test Steps**:  
1. Admin opens Dashboard → Appointments.  
2. Click **Confirm** or **Cancel** on an appointment.  
**Values**: Status = `confirmed` / `cancelled`  
**Expected Result**: Appointment status updated; user receives email; admin receives confirm copy email (when confirmed).  
**Actual Result**: Status updated and emails triggered.  
**Pass/Fail**: Pass  

---

## Adoption

### TC_ADOPT_01
**Test Case ID**: TC_ADOPT_01  
**Description**: Verify user can submit an adoption application.  
**Pre‑Conditions**: User logged in; pet is available.  
**Test Steps**:  
1. Open Adoptions page.  
2. Select available pet and click **Apply**.  
3. Fill application form and submit.  
**Values**: Full Name = `Karan`, Email = `user@test.com`, Phone = `9876543210`  
**Expected Result**: Application created with status `pending`; visible in user profile and admin dashboard; admin gets email.  
**Actual Result**: Application created and visible; email sent.  
**Pass/Fail**: Pass  

---

### TC_ADOPT_02
**Test Case ID**: TC_ADOPT_02  
**Description**: Verify admin approves/rejects adoption and user gets email.  
**Pre‑Conditions**: Admin logged in; a pending adoption application exists.  
**Test Steps**:  
1. Admin opens Applications tab.  
2. Change status to **Approved** or **Rejected**.  
**Values**: Status = `approved` / `rejected`  
**Expected Result**: Status updated; user receives approval/rejection email; pet availability updates.  
**Actual Result**: Status changed and emails sent; pet availability updated.  
**Pass/Fail**: Pass  

---

## Contact + Reviews

### TC_CONTACT_01
**Test Case ID**: TC_CONTACT_01  
**Description**: Verify contact form submission is saved and admin is notified.  
**Pre‑Conditions**: Contact section visible; backend running.  
**Test Steps**:  
1. Fill Name, Email, Phone, Message.  
2. Click **Send Message**.  
**Values**: Name = `Karan`, Email = `teamproject1work@gmail.com`, Phone = `9049517441`, Message = `Need help with my pet.`  
**Expected Result**: Contact saved in DB; admin dashboard shows inquiry; admin gets email.  
**Actual Result**: Contact saved; inquiry visible; email received.  
**Pass/Fail**: Pass  

---

### TC_CONTACT_02
**Test Case ID**: TC_CONTACT_02  
**Description**: Verify user gets email when admin changes contact status (Read/Replied/Archived).  
**Pre‑Conditions**: Contact inquiry exists with user email; admin logged in.  
**Test Steps**:  
1. Admin opens Contacts tab.  
2. Change status to **Read**, **Replied**, or **Archived**.  
**Values**: Status = `read` / `replied` / `archived`  
**Expected Result**: Status saved; user receives status update email.  
**Actual Result**: Status saved; email sent.  
**Pass/Fail**: Pass  

---

### TC_REVIEW_01
**Test Case ID**: TC_REVIEW_01  
**Description**: Verify logged-in user can submit review and it shows on homepage.  
**Pre‑Conditions**: User logged in; Reviews section available.  
**Test Steps**:  
1. Open Review modal.  
2. Enter Rating and Comment and submit.  
**Values**: Rating = `5`, Comment = `Great service!`  
**Expected Result**: Review stored and displayed in homepage reviews section.  
**Actual Result**: Review displayed on homepage.  
**Pass/Fail**: Pass  

---

## Payment (UPI QR – Optional)

### TC_PAY_01
**Test Case ID**: TC_PAY_01  
**Description**: Verify appointment booking with UPI reference stores payment info.  
**Pre‑Conditions**: User logged in; booking modal shows UPI QR; reference ID available.  
**Test Steps**:  
1. Fill appointment form.  
2. Enter UPI transaction/reference ID.  
3. Submit booking.  
**Values**: Reference ID = `1234567890`  
**Expected Result**: Appointment saved with `payment.method=upi_qr`, `payment.reference` stored, `payment.status=pending`; admin can view reference.  
**Actual Result**: Payment info saved and visible in admin dashboard.  
**Pass/Fail**: Pass  

# Test Cases Documentation - FurEver Care

## Table of Contents
1. [User Authentication Test Cases](#user-authentication-test-cases)
2. [Admin Authentication Test Cases](#admin-authentication-test-cases)
3. [Pet Adoption Test Cases](#pet-adoption-test-cases)
4. [Appointment Booking Test Cases](#appointment-booking-test-cases)
5. [Service Booking Test Cases](#service-booking-test-cases)
6. [User Profile Management Test Cases](#user-profile-management-test-cases)
7. [Admin Dashboard Test Cases](#admin-dashboard-test-cases)
8. [Contact Form Test Cases](#contact-form-test-cases)
9. [Review/Feedback Test Cases](#reviewfeedback-test-cases)
10. [Payment Integration Test Cases](#payment-integration-test-cases)

---

## User Authentication Test Cases

### TC-001: User Registration - Valid Data
**Priority:** High  
**Precondition:** User is on the homepage  
**Steps:**
1. Click on "Register" button
2. Enter valid username (e.g., "john_doe")
3. Enter valid email (e.g., "john@example.com")
4. Enter valid password (e.g., "Test@1234" - min 8 chars, uppercase, lowercase, number, special char)
5. Enter valid phone number (10 digits, e.g., "9876543210")
6. Click "Register" button

**Expected Result:** 
- User is successfully registered
- Success message displayed
- User is automatically logged in
- Redirected to homepage or profile page

---

### TC-002: User Registration - Invalid Email
**Priority:** High  
**Precondition:** User is on registration page  
**Steps:**
1. Enter invalid email format (e.g., "invalid-email")
2. Fill other fields with valid data
3. Click "Register" button

**Expected Result:** 
- Error message displayed: "Please enter a valid email address"
- Registration fails
- User remains on registration page

---

### TC-003: User Registration - Weak Password
**Priority:** High  
**Precondition:** User is on registration page  
**Steps:**
1. Enter password that doesn't meet requirements (e.g., "weak123")
2. Fill other fields with valid data
3. Click "Register" button

**Expected Result:** 
- Error message displayed about password requirements
- Registration fails
- User remains on registration page

---

### TC-004: User Registration - Duplicate Email
**Priority:** Medium  
**Precondition:** A user with email "test@example.com" already exists  
**Steps:**
1. Try to register with same email "test@example.com"
2. Fill other fields with valid data
3. Click "Register" button

**Expected Result:** 
- Error message: "User with this email already exists"
- Registration fails

---

### TC-005: User Login - Valid Credentials
**Priority:** High  
**Precondition:** User account exists  
**Steps:**
1. Click "Login" button
2. Enter registered email
3. Enter correct password
4. Click "Login" button

**Expected Result:** 
- User successfully logged in
- Success message displayed
- Redirected to homepage
- Navbar shows user name/email and "Logout" option

---

### TC-006: User Login - Invalid Email
**Priority:** High  
**Precondition:** User is on login page  
**Steps:**
1. Enter non-existent email
2. Enter any password
3. Click "Login" button

**Expected Result:** 
- Error message: "Invalid credentials"
- Login fails
- User remains on login page

---

### TC-007: User Login - Invalid Password
**Priority:** High  
**Precondition:** User account exists  
**Steps:**
1. Enter correct email
2. Enter wrong password
3. Click "Login" button

**Expected Result:** 
- Error message: "Invalid credentials"
- Login fails

---

### TC-008: Password Reset - Valid Email
**Priority:** Medium  
**Precondition:** User account exists  
**Steps:**
1. Click "Forgot Password" link
2. Enter registered email
3. Click "Send OTP" button
4. Check email for OTP
5. Enter OTP received
6. Enter new password
7. Confirm new password
8. Click "Reset Password" button

**Expected Result:** 
- OTP sent successfully
- Password reset successful
- User can login with new password

---

### TC-009: Password Reset - Rate Limiting
**Priority:** Low  
**Precondition:** User is on password reset page  
**Steps:**
1. Try to request OTP more than 10 times in 1 hour
2. Observe behavior

**Expected Result:** 
- After 10 requests, error message: "Too many password reset requests. Please try again later."
- Further requests blocked for 1 hour

---

### TC-010: User Logout
**Priority:** High  
**Precondition:** User is logged in  
**Steps:**
1. Click "Logout" button in navbar
2. Confirm logout

**Expected Result:** 
- User logged out successfully
- Redirected to homepage
- Navbar shows "Login" and "Register" buttons
- Protected routes are no longer accessible

---

## Admin Authentication Test Cases

### TC-101: Admin Login - Valid Credentials
**Priority:** High  
**Precondition:** Admin credentials are configured  
**Steps:**
1. Navigate to `/admin/login`
2. Enter admin email: `karansawant.web@gmail.com`
3. Enter admin password: `Karan@ken@2006`
4. Click "Login" button

**Expected Result:** 
- Admin successfully logged in
- Redirected to admin dashboard
- Admin dashboard displays overview statistics

---

### TC-102: Admin Login - Invalid Credentials
**Priority:** High  
**Precondition:** User is on admin login page  
**Steps:**
1. Enter wrong email or password
2. Click "Login" button

**Expected Result:** 
- Error message: "Invalid Admin Credentials"
- Login fails
- User remains on login page

---

### TC-103: Admin Access - Unauthorized User
**Priority:** High  
**Precondition:** Regular user is logged in  
**Steps:**
1. Try to access `/admin/dashboard` directly via URL
2. Observe behavior

**Expected Result:** 
- Access denied
- Redirected to admin login page or homepage
- Error message displayed

---

## Pet Adoption Test Cases

### TC-201: View Available Pets
**Priority:** High  
**Precondition:** User is on homepage  
**Steps:**
1. Click "Adoption" in navbar
2. Browse available pets

**Expected Result:** 
- All available pets displayed
- Pet cards show: name, breed, age, image, description
- No price displayed (pets are free)

---

### TC-202: Apply for Pet Adoption - Logged In User
**Priority:** High  
**Precondition:** User is logged in, on Adoptions page  
**Steps:**
1. Click on a pet card
2. Click "Adopt Now" button
3. Fill adoption form (if any additional fields)
4. Submit application

**Expected Result:** 
- Adoption application submitted successfully
- Success message displayed
- Application visible in user's profile under "Adoptions" tab
- Status shows as "pending"

---

### TC-203: Apply for Pet Adoption - Not Logged In
**Priority:** High  
**Precondition:** User is not logged in  
**Steps:**
1. Navigate to Adoptions page
2. Click "Adopt Now" on any pet
3. Observe behavior

**Expected Result:** 
- Login modal appears
- User must login first before applying

---

### TC-204: Filter Pets by Type
**Priority:** Medium  
**Precondition:** User is on Adoptions page  
**Steps:**
1. Use filter dropdown to select pet type (e.g., "Dog")
2. Observe results

**Expected Result:** 
- Only dogs are displayed
- Filter works correctly

---

### TC-205: Search Pets
**Priority:** Medium  
**Precondition:** User is on Adoptions page  
**Steps:**
1. Enter search term in search box (e.g., "Golden")
2. Observe results

**Expected Result:** 
- Pets matching search term are displayed
- Search is case-insensitive

---

## Appointment Booking Test Cases

### TC-301: Book Appointment - Valid Data
**Priority:** High  
**Precondition:** User is logged in  
**Steps:**
1. Click "Book Appointment" button
2. Fill form:
   - Owner Name: "John Doe"
   - Pet Name: "Buddy"
   - Pet Type: "Dog"
   - Service: "Health Checkup"
   - Date: Select future date
   - Time: Select available time slot
   - Phone: "9876543210"
   - Notes (optional): "Regular checkup"
3. Click "Book Appointment" button

**Expected Result:** 
- Appointment booked successfully
- Success message displayed
- Appointment visible in user's profile
- Status: "pending"

---

### TC-302: Book Appointment - Past Date
**Priority:** High  
**Precondition:** User is on appointment booking form  
**Steps:**
1. Try to select a past date
2. Observe date picker

**Expected Result:** 
- Past dates are disabled/not selectable
- Only today and future dates available

---

### TC-303: Book Appointment - Past Time for Today
**Priority:** High  
**Precondition:** Current time is 2:30 PM, user selects today's date  
**Steps:**
1. Select today's date
2. Try to select time slot before 2:30 PM (e.g., "10:00 AM")
3. Observe time slots

**Expected Result:** 
- Past time slots are not available
- Only future time slots shown (e.g., "3:00 PM", "4:00 PM")

---

### TC-304: Book Appointment - Future Date Time Slots
**Priority:** Medium  
**Precondition:** User selects a future date  
**Steps:**
1. Select a date 3 days from now
2. Check available time slots

**Expected Result:** 
- All time slots are available (9:00 AM to 7:00 PM)
- No restrictions on time selection

---

### TC-305: Book Appointment - Duplicate Time Slot
**Priority:** High  
**Precondition:** An appointment already exists for same phone, date, and time  
**Steps:**
1. Try to book appointment with same phone number, date, and time
2. Submit form

**Expected Result:** 
- Error message: "An appointment already exists for this phone number at the selected date and time"
- Booking fails

---

### TC-306: Book Appointment - Invalid Phone Number
**Priority:** High  
**Precondition:** User is on appointment booking form  
**Steps:**
1. Enter phone number with less than 10 digits (e.g., "12345")
2. Fill other valid fields
3. Submit form

**Expected Result:** 
- Error message: "Please enter a valid phone number (exactly 10 digits)"
- Booking fails

---

### TC-307: Cancel Own Appointment
**Priority:** High  
**Precondition:** User has a pending/confirmed appointment  
**Steps:**
1. Go to Profile → Appointments tab
2. Find appointment with status "pending" or "confirmed"
3. Click "Cancel" button
4. Confirm cancellation

**Expected Result:** 
- Appointment status changes to "cancelled"
- Success message displayed
- Cancel button no longer visible for this appointment

---

### TC-308: Cancel Completed Appointment
**Priority:** Medium  
**Precondition:** User has a completed appointment  
**Steps:**
1. Go to Profile → Appointments tab
2. Find appointment with status "completed"
3. Check for Cancel button

**Expected Result:** 
- Cancel button is not visible
- User cannot cancel completed appointments

---

### TC-309: Reschedule Appointment
**Priority:** High  
**Precondition:** User has a pending/confirmed appointment  
**Steps:**
1. Go to Profile → Appointments tab
2. Click "Reschedule" button
3. Select new date (future date)
4. Select new time
5. Update notes (optional)
6. Click "Save Changes"

**Expected Result:** 
- Appointment rescheduled successfully
- New date and time saved
- Success message displayed
- Updated appointment visible in profile

---

### TC-310: Reschedule Appointment - Past Time Validation
**Priority:** High  
**Precondition:** User is rescheduling to today's date, current time is 3:00 PM  
**Steps:**
1. Click "Reschedule" on an appointment
2. Select today's date
3. Try to select time before 3:00 PM

**Expected Result:** 
- Past time slots are not available
- Only future time slots shown

---

### TC-311: Filter Appointments by Status
**Priority:** Medium  
**Precondition:** User has multiple appointments with different statuses  
**Steps:**
1. Go to Profile → Appointments tab
2. Select filter: "Status" → "Confirmed"
3. Observe results

**Expected Result:** 
- Only confirmed appointments are displayed
- Filter works correctly

---

### TC-312: Filter Appointments by Date Range
**Priority:** Medium  
**Precondition:** User has appointments in different months  
**Steps:**
1. Go to Profile → Appointments tab
2. Set "From Date" to first day of current month
3. Set "To Date" to last day of current month
4. Observe results

**Expected Result:** 
- Only appointments within date range are displayed

---

### TC-313: Search Appointments by Service
**Priority:** Medium  
**Precondition:** User has multiple appointments with different services  
**Steps:**
1. Go to Profile → Appointments tab
2. Enter service name in search box (e.g., "Grooming")
3. Observe results

**Expected Result:** 
- Only appointments matching service name are displayed
- Search is case-insensitive

---

## Service Booking Test Cases

### TC-401: Book Service - Valid Data
**Priority:** High  
**Precondition:** User is logged in, viewing services section  
**Steps:**
1. Click "Book Now" on any service card
2. Fill form:
   - Owner Name: "Jane Smith"
   - Pet Name: "Fluffy"
   - Email: "jane@example.com"
   - Phone: "9876543210"
   - Date: Select future date
   - Time: Select available time
   - Notes (optional)
3. Click "Book Service" button

**Expected Result:** 
- Service booking created successfully
- Success message displayed
- Booking visible in Appointments tab (not separate service bookings)
- Status: "pending"

---

### TC-402: Book Service - Payment Reference (Optional)
**Priority:** Medium  
**Precondition:** User is on service booking form  
**Steps:**
1. Fill all required fields
2. Scroll to Payment section
3. Scan QR code (if configured)
4. Enter transaction/reference ID (e.g., "UPI123456789")
5. Submit form

**Expected Result:** 
- Booking created with payment reference
- Payment status: "pending"
- Reference ID stored in database

---

### TC-403: Book Service - Without Payment
**Priority:** High  
**Precondition:** User is on service booking form  
**Steps:**
1. Fill all required fields
2. Skip payment section (leave reference ID empty)
3. Submit form

**Expected Result:** 
- Booking created successfully
- Payment status: "unpaid"
- No error for missing payment

---

## User Profile Management Test Cases

### TC-501: View Profile
**Priority:** High  
**Precondition:** User is logged in  
**Steps:**
1. Click on profile icon/name in navbar
2. Navigate to Profile page

**Expected Result:** 
- Profile page displays:
  - User information (username, email)
  - Appointments tab with all appointments
  - Adoptions tab with adoption applications
  - Settings tab for profile editing

---

### TC-502: Update Profile Information
**Priority:** Medium  
**Precondition:** User is on Profile → Settings tab  
**Steps:**
1. Click "Edit Profile" or navigate to Settings tab
2. Update username (e.g., "john_updated")
3. Update phone number
4. Click "Save Changes"

**Expected Result:** 
- Profile updated successfully
- Success message displayed
- Updated information visible immediately

---

### TC-503: View Appointment History
**Priority:** High  
**Precondition:** User has multiple appointments  
**Steps:**
1. Go to Profile → Appointments tab
2. View all appointments

**Expected Result:** 
- All appointments displayed in chronological order (newest first)
- Each appointment shows: service, pet name, date, time, status
- Status badges displayed correctly (pending/confirmed/completed/cancelled)

---

### TC-504: View Adoption Applications
**Priority:** High  
**Precondition:** User has submitted adoption applications  
**Steps:**
1. Go to Profile → Adoptions tab
2. View all applications

**Expected Result:** 
- All adoption applications displayed
- Each shows: pet name, breed, type, application date, status
- Status badges: pending/approved/rejected

---

## Admin Dashboard Test Cases

### TC-601: View Dashboard Overview
**Priority:** High  
**Precondition:** Admin is logged in  
**Steps:**
1. Navigate to admin dashboard
2. View overview section

**Expected Result:** 
- Overview cards display:
  - Total Users count
  - Total Pets count
  - Total Appointments count
  - Total Service Bookings count
  - Total Adoption Applications count
  - Total Contacts count
  - Total Services count
- Upcoming appointments list displayed

---

### TC-602: Manage Pets - Add New Pet
**Priority:** High  
**Precondition:** Admin is on dashboard → Manage Pets tab  
**Steps:**
1. Click "Add New Pet" button
2. Fill form:
   - Name: "Max"
   - Breed: "Golden Retriever"
   - Type: "Dog"
   - Age: "2"
   - Description: "Friendly and playful"
   - Image URL (optional)
3. Click "Save" button

**Expected Result:** 
- Pet added successfully
- Success message displayed
- Pet appears in pets list
- No price field (pets are free)

---

### TC-603: Manage Pets - Edit Pet
**Priority:** High  
**Precondition:** Admin is on Manage Pets tab, pet exists  
**Steps:**
1. Click "Edit" on any pet
2. Update pet information (e.g., change age from "2" to "3")
3. Click "Save" button

**Expected Result:** 
- Pet updated successfully
- Changes reflected in pets list
- Success message displayed

---

### TC-604: Manage Pets - Delete Pet
**Priority:** Medium  
**Precondition:** Admin is on Manage Pets tab, pet exists  
**Steps:**
1. Click "Delete" on any pet
2. Confirm deletion

**Expected Result:** 
- Pet deleted successfully
- Pet removed from list
- Success message displayed

---

### TC-605: Manage Services - Add Service
**Priority:** High  
**Precondition:** Admin is on dashboard → Services tab  
**Steps:**
1. Click "Add Service" button
2. Fill form:
   - Name: "Pet Spa"
   - Description: "Full body spa treatment"
   - Price: "2500"
   - Category: "main"
   - Icon: "Scissors"
   - Color: "primary"
3. Click "Save" button

**Expected Result:** 
- Service added successfully
- Service appears in services list
- Service visible on homepage services section

---

### TC-606: Manage Services - Edit Service
**Priority:** High  
**Precondition:** Admin is on Services tab, service exists  
**Steps:**
1. Click "Edit" on any service
2. Update price (e.g., from "1500" to "1800")
3. Click "Save" button

**Expected Result:** 
- Service updated successfully
- Changes reflected in services list and homepage
- Success message displayed

---

### TC-607: Manage Services - Delete Service
**Priority:** Medium  
**Precondition:** Admin is on Services tab, service exists  
**Steps:**
1. Click "Delete" on any service
2. Confirm deletion

**Expected Result:** 
- Service deleted successfully
- Service removed from list
- Service no longer visible on homepage (or fallback services shown)

---

### TC-608: Manage Appointments - Confirm Appointment
**Priority:** High  
**Precondition:** Admin is on Appointments tab, pending appointment exists  
**Steps:**
1. Find appointment with status "pending"
2. Click "Confirm" button

**Expected Result:** 
- Appointment status changes to "confirmed"
- User receives email notification (if email configured)
- Success message displayed

---

### TC-609: Manage Appointments - Cancel Appointment
**Priority:** High  
**Precondition:** Admin is on Appointments tab, pending/confirmed appointment exists  
**Steps:**
1. Find appointment with status "pending" or "confirmed"
2. Click "Cancel" button

**Expected Result:** 
- Appointment status changes to "cancelled"
- User receives email notification
- Success message displayed

---

### TC-610: Manage Adoption Applications - Approve
**Priority:** High  
**Precondition:** Admin is on Adoption Applications tab, pending application exists  
**Steps:**
1. Find application with status "pending"
2. Click "Approve" button

**Expected Result:** 
- Application status changes to "approved"
- User receives email notification: "Your adoption application is approved"
- Success message displayed

---

### TC-611: Manage Adoption Applications - Reject
**Priority:** High  
**Precondition:** Admin is on Adoption Applications tab, pending application exists  
**Steps:**
1. Find application with status "pending"
2. Click "Reject" button

**Expected Result:** 
- Application status changes to "rejected"
- User receives email notification: "Your adoption application is rejected"
- Success message displayed

---

### TC-612: View Contact Inquiries
**Priority:** Medium  
**Precondition:** Admin is on dashboard, contact form submissions exist  
**Steps:**
1. Navigate to "Contact Inquiries" tab
2. View all contact submissions

**Expected Result:** 
- All contact inquiries displayed
- Each shows: name, email, phone, message, status, date
- Status can be updated (new/read/replied/archived)

---

### TC-613: Update Contact Inquiry Status
**Priority:** Medium  
**Precondition:** Admin is on Contact Inquiries tab  
**Steps:**
1. Select status dropdown for any inquiry
2. Change status from "new" to "read"
3. Observe update

**Expected Result:** 
- Status updated successfully
- Changes saved immediately
- No page refresh required

---

### TC-614: Delete Contact Inquiry
**Priority:** Low  
**Precondition:** Admin is on Contact Inquiries tab  
**Steps:**
1. Click "Delete" on any contact inquiry
2. Confirm deletion

**Expected Result:** 
- Inquiry deleted successfully
- Removed from list
- Success message displayed

---

### TC-615: Manage Users - Block User
**Priority:** Medium  
**Precondition:** Admin is on Users tab  
**Steps:**
1. Find any user
2. Click "Block" button
3. Confirm blocking

**Expected Result:** 
- User blocked successfully
- User cannot login
- Status shows as "blocked"

---

### TC-616: Manage Users - Unblock User
**Priority:** Medium  
**Precondition:** Admin is on Users tab, blocked user exists  
**Steps:**
1. Find blocked user
2. Click "Unblock" button

**Expected Result:** 
- User unblocked successfully
- User can login again
- Status shows as "active"

---

## Contact Form Test Cases

### TC-701: Submit Contact Form - Valid Data
**Priority:** High  
**Precondition:** User is on homepage  
**Steps:**
1. Scroll to Contact section
2. Fill form:
   - Name: "John Doe"
   - Email: "john@example.com"
   - Phone: "9876543210"
   - Message: "I have a question about pet care"
3. Click "Send Message" button

**Expected Result:** 
- Form submitted successfully
- Success message: "Message Sent! We'll get back to you within 24 hours."
- Form fields cleared
- Admin receives email notification (if configured)
- Submission visible in admin dashboard

---

### TC-702: Submit Contact Form - Invalid Email
**Priority:** High  
**Precondition:** User is on contact form  
**Steps:**
1. Enter invalid email (e.g., "invalid-email")
2. Fill other fields with valid data
3. Click "Send Message" button

**Expected Result:** 
- Error message: "Please enter a valid email address"
- Form submission fails
- Data not cleared

---

### TC-703: Submit Contact Form - Invalid Phone
**Priority:** High  
**Precondition:** User is on contact form  
**Steps:**
1. Enter phone with less than 10 digits (e.g., "12345")
2. Fill other fields with valid data
3. Click "Send Message" button

**Expected Result:** 
- Error message: "Please enter a valid phone number (exactly 10 digits)"
- Form submission fails

---

### TC-704: Submit Contact Form - Empty Message
**Priority:** Medium  
**Precondition:** User is on contact form  
**Steps:**
1. Fill name, email, phone
2. Leave message field empty
3. Click "Send Message" button

**Expected Result:** 
- Error message: "Message is required"
- Form submission fails

---

## Review/Feedback Test Cases

### TC-801: Submit Review - Logged In User
**Priority:** High  
**Precondition:** User is logged in, on homepage  
**Steps:**
1. Scroll to Reviews section
2. Click "Write a Review" or "Add Review" button
3. Fill form:
   - Rating: Select 5 stars
   - Comment: "Great service! Very professional staff."
4. Click "Submit Review" button

**Expected Result:** 
- Review submitted successfully
- Success message displayed
- Review appears in reviews section
- Review visible to all users

---

### TC-802: Submit Review - Not Logged In
**Priority:** High  
**Precondition:** User is not logged in  
**Steps:**
1. Scroll to Reviews section
2. Click "Write a Review" button
3. Observe behavior

**Expected Result:** 
- Login modal appears
- User must login first

---

### TC-803: View Reviews
**Priority:** Medium  
**Precondition:** User is on homepage  
**Steps:**
1. Scroll to Reviews section
2. View all reviews

**Expected Result:** 
- All reviews displayed
- Each review shows: user name, rating (stars), comment, date
- Reviews sorted by date (newest first)

---

### TC-804: Submit Review - Invalid Rating
**Priority:** Medium  
**Precondition:** User is logged in, on review form  
**Steps:**
1. Try to submit review without selecting rating
2. Fill comment field
3. Click "Submit Review" button

**Expected Result:** 
- Error message: "Please select a rating"
- Review submission fails

---

## Payment Integration Test Cases

### TC-901: View Payment QR Code
**Priority:** Medium  
**Precondition:** UPI QR is configured, user is on booking form  
**Steps:**
1. Open appointment or service booking form
2. Scroll to Payment section
3. Observe QR code display

**Expected Result:** 
- QR code image displayed (if configured)
- UPI ID displayed (if configured)
- UPI Name displayed (if configured)
- Instructions visible: "Scan QR code and enter transaction ID"

---

### TC-902: Payment QR Not Configured
**Priority:** Low  
**Precondition:** UPI QR is not configured  
**Steps:**
1. Open booking form
2. Scroll to Payment section

**Expected Result:** 
- Message displayed: "Payment QR code not configured"
- Form can still be submitted without payment

---

### TC-903: Submit Booking with Payment Reference
**Priority:** High  
**Precondition:** User is on booking form, QR code visible  
**Steps:**
1. Fill all booking fields
2. Scan QR code using UPI app
3. Complete payment
4. Copy transaction/reference ID
5. Paste in "Transaction / Reference ID" field
6. Submit booking

**Expected Result:** 
- Booking created with payment reference
- Payment status: "pending"
- Reference ID stored in database
- Admin can verify payment later

---

### TC-904: Submit Booking without Payment
**Priority:** High  
**Precondition:** User is on booking form  
**Steps:**
1. Fill all booking fields
2. Skip payment section (leave reference ID empty)
3. Submit booking

**Expected Result:** 
- Booking created successfully
- Payment status: "unpaid"
- No error for missing payment
- Booking is still valid

---

## Cross-Browser and Responsive Test Cases

### TC-1001: Website Responsive - Mobile View
**Priority:** High  
**Precondition:** Open website on mobile device or browser dev tools  
**Steps:**
1. Open website on mobile (or resize browser to mobile width)
2. Navigate through all pages
3. Test all forms and buttons

**Expected Result:** 
- Website is fully responsive
- All elements visible and clickable
- Forms work correctly
- No horizontal scrolling
- Navbar collapses to hamburger menu

---

### TC-1002: Website Responsive - Tablet View
**Priority:** Medium  
**Precondition:** Open website on tablet or browser dev tools  
**Steps:**
1. Open website on tablet (or resize browser to tablet width)
2. Navigate through all pages
3. Test layout

**Expected Result:** 
- Layout adapts to tablet size
- All features functional
- Good user experience

---

### TC-1003: Browser Compatibility - Chrome
**Priority:** High  
**Precondition:** Chrome browser installed  
**Steps:**
1. Open website in Chrome
2. Test all features

**Expected Result:** 
- All features work correctly
- No console errors
- UI renders properly

---

### TC-1004: Browser Compatibility - Firefox
**Priority:** Medium  
**Precondition:** Firefox browser installed  
**Steps:**
1. Open website in Firefox
2. Test all features

**Expected Result:** 
- All features work correctly
- No console errors
- UI renders properly

---

### TC-1005: Browser Compatibility - Edge
**Priority:** Medium  
**Precondition:** Edge browser installed  
**Steps:**
1. Open website in Edge
2. Test all features

**Expected Result:** 
- All features work correctly
- No console errors
- UI renders properly

---

## Performance Test Cases

### TC-1101: Page Load Time
**Priority:** Medium  
**Precondition:** Clear browser cache  
**Steps:**
1. Open browser dev tools (Network tab)
2. Navigate to homepage
3. Measure page load time

**Expected Result:** 
- Homepage loads within 3 seconds
- Images optimized
- No unnecessary resource loading

---

### TC-1102: API Response Time
**Priority:** Medium  
**Precondition:** Backend server running  
**Steps:**
1. Open browser dev tools (Network tab)
2. Perform various API calls (login, fetch pets, etc.)
3. Measure response times

**Expected Result:** 
- API responses within 2 seconds
- No timeout errors
- Efficient database queries

---

## Security Test Cases

### TC-1201: SQL Injection Prevention
**Priority:** High  
**Precondition:** User is on login/registration form  
**Steps:**
1. Try to enter SQL injection code in input fields (e.g., `' OR '1'='1`)
2. Submit form

**Expected Result:** 
- Input sanitized
- No SQL injection possible
- Error handled gracefully

---

### TC-1202: XSS Prevention
**Priority:** High  
**Precondition:** User is on any form  
**Steps:**
1. Try to enter XSS script in input fields (e.g., `<script>alert('XSS')</script>`)
2. Submit form

**Expected Result:** 
- Script tags sanitized/escaped
- No script execution
- Data stored safely

---

### TC-1203: Authentication Token Security
**Priority:** High  
**Precondition:** User is logged in  
**Steps:**
1. Check browser localStorage
2. Verify token format

**Expected Result:** 
- Token is JWT format
- Token stored securely
- Token expires after set time

---

### TC-1204: Rate Limiting
**Priority:** Medium  
**Precondition:** User is on login/password reset page  
**Steps:**
1. Try to make multiple rapid requests (more than limit)
2. Observe behavior

**Expected Result:** 
- Rate limiting applied
- Error message after limit exceeded
- Further requests blocked temporarily

---

## Email Notification Test Cases

### TC-1301: Welcome Email
**Priority:** Medium  
**Precondition:** Email service configured  
**Steps:**
1. Register new user
2. Check email inbox

**Expected Result:** 
- Welcome email received
- Email contains "FurEver Care" branding
- Email is well-formatted

---

### TC-1302: Appointment Confirmation Email
**Priority:** Medium  
**Precondition:** Admin confirms appointment, email service configured  
**Steps:**
1. Admin confirms a pending appointment
2. Check user's email inbox

**Expected Result:** 
- Confirmation email received
- Email contains appointment details
- Email subject: "Appointment Confirmed - FurEver Care"

---

### TC-1303: Appointment Cancellation Email
**Priority:** Medium  
**Precondition:** Admin cancels appointment, email service configured  
**Steps:**
1. Admin cancels an appointment
2. Check user's email inbox

**Expected Result:** 
- Cancellation email received
- Email contains cancellation message
- Email subject: "Appointment Cancelled - FurEver Care"

---

### TC-1304: Adoption Approval Email
**Priority:** Medium  
**Precondition:** Admin approves adoption, email service configured  
**Steps:**
1. Admin approves adoption application
2. Check user's email inbox

**Expected Result:** 
- Approval email received
- Email contains: "Your adoption application is approved"
- Email subject: "Adoption Application Approved - FurEver Care"

---

### TC-1305: Adoption Rejection Email
**Priority:** Medium  
**Precondition:** Admin rejects adoption, email service configured  
**Steps:**
1. Admin rejects adoption application
2. Check user's email inbox

**Expected Result:** 
- Rejection email received
- Email contains: "Your adoption application is rejected"
- Email subject: "Adoption Application Rejected - FurEver Care"

---

## Test Summary

### Total Test Cases: 105

**By Priority:**
- High Priority: 65
- Medium Priority: 32
- Low Priority: 8

**By Category:**
- User Authentication: 10
- Admin Authentication: 3
- Pet Adoption: 5
- Appointment Booking: 13
- Service Booking: 3
- User Profile Management: 4
- Admin Dashboard: 16
- Contact Form: 4
- Review/Feedback: 4
- Payment Integration: 4
- Cross-Browser & Responsive: 5
- Performance: 2
- Security: 4
- Email Notifications: 5

---

## Test Execution Notes

1. **Test Environment Setup:**
   - Backend server running on `http://localhost:5000`
   - Frontend running on `http://localhost:5173` (or configured port)
   - MongoDB database connected
   - Email service configured (optional for email tests)

2. **Test Data:**
   - Create test users before executing user-related tests
   - Create test pets before executing adoption tests
   - Use valid email addresses for email notification tests

3. **Test Execution Order:**
   - Execute authentication tests first
   - Then proceed with feature-specific tests
   - Security and performance tests can be executed independently

4. **Bug Reporting:**
   - Document any failed test cases
   - Include screenshots if possible
   - Note browser and device information
   - Include steps to reproduce

---

**Document Version:** 1.0  
**Last Updated:** January 2025  
**Prepared For:** FurEver Care Website
