# 💳 RAZORPAY PAYMENT INTEGRATION - COMPLETE IMPLEMENTATION

## ✅ STATUS: BACKEND & FRONTEND READY

---

## 🎯 WHAT WAS IMPLEMENTED

### Backend (Complete ✅)
1. ✅ Razorpay SDK installed
2. ✅ Order model created
3. ✅ Payment controller with 3 APIs
4. ✅ Payment routes added
5. ✅ Course model updated (price field)
6. ✅ Enrollment controller secured (blocks paid courses)
7. ✅ Environment variables configured

### Frontend (Complete ✅)
1. ✅ Razorpay script added to layout
2. ✅ Payment service created
3. ✅ usePayment hook created
4. ✅ Ready for integration into course pages

---

## 📁 FILES CREATED/MODIFIED

### Backend Files:
1. **backend/models/Order.js** (NEW) - Order schema for tracking payments
2. **backend/controllers/paymentController.js** (NEW) - 3 payment APIs
3. **backend/routes/paymentRoutes.js** (NEW) - Payment routes
4. **backend/models/Course.js** (UPDATED) - Added `price` field
5. **backend/controllers/enrollmentController.js** (UPDATED) - Added paid course check
6. **backend/server.js** (UPDATED) - Added payment routes
7. **backend/.env** (UPDATED) - Added Razorpay keys

### Frontend Files:
1. **v0-ai-learning-platform/lib/payment-service.ts** (NEW) - Payment API calls
2. **v0-ai-learning-platform/lib/use-payment.ts** (NEW) - React hook for payments
3. **v0-ai-learning-platform/app/layout.tsx** (UPDATED) - Added Razorpay script

---

## 🔧 SETUP INSTRUCTIONS

### Step 1: Get Razorpay Keys
1. Go to https://razorpay.com/
2. Sign up / Log in
3. Go to Settings → API Keys
4. Copy your `Key ID` and `Key Secret`

### Step 2: Update .env File
Edit `backend/.env`:
```env
RAZORPAY_KEY_ID=rzp_test_your_actual_key_id
RAZORPAY_KEY_SECRET=your_actual_key_secret
```

### Step 3: Restart Backend Server
```bash
cd backend
node server.js
```

You should see:
```
✅ API Server Running!
✅ Payment routes added
```

---

## 📡 BACKEND API ENDPOINTS

### 1️⃣ Create Order
**POST** `/api/payment/create-order`

**Headers:**
```json
{
  "Authorization": "Bearer <your_jwt_token>"
}
```

**Body:**
```json
{
  "courseId": "6977b6269563c344d77f6be0"
}
```

**Response (Success):**
```json
{
  "success": true,
  "orderId": "order_abc123",
  "amount": 999,
  "currency": "INR",
  "keyId": "rzp_test_..."
}
```

**Response (Error - Free Course):**
```json
{
  "success": false,
  "message": "This course is free. Use enroll API instead."
}
```

**Response (Error - Already Enrolled):**
```json
{
  "success": false,
  "message": "Already enrolled in this course"
}
```

---

### 2️⃣ Verify Payment
**POST** `/api/payment/verify`

**Headers:**
```json
{
  "Authorization": "Bearer <your_jwt_token>"
}
```

**Body:**
```json
{
  "razorpay_order_id": "order_abc123",
  "razorpay_payment_id": "pay_xyz789",
  "razorpay_signature": "signature_here"
}
```

**Response (Success):**
```json
{
  "success": true,
  "message": "Payment verified and enrolled successfully"
}
```

---

### 3️⃣ Get My Orders
**GET** `/api/payment/my-orders`

**Headers:**
```json
{
  "Authorization": "Bearer <your_jwt_token>"
}
```

**Response:**
```json
{
  "success": true,
  "orders": [
    {
      "_id": "order123",
      "userId": "user123",
      "courseId": {
        "_id": "course123",
        "title": "React Masterclass",
        "thumbnail": "/uploads/...",
        "price": 999
      },
      "amount": 999,
      "currency": "INR",
      "status": "SUCCESS",
      "razorpayOrderId": "order_abc123",
      "razorpayPaymentId": "pay_xyz789",
      "createdAt": "2026-01-27T10:00:00.000Z"
    }
  ]
}
```

---

## 🎨 FRONTEND INTEGRATION

### Example: Course Card with Payment

```tsx
"use client"

import { useRouter } from 'next/navigation';
import { usePayment } from '@/lib/use-payment';
import { Button } from '@/components/ui/button';

interface CourseCardProps {
  course: {
    _id: string;
    title: string;
    price: number;
    thumbnail: string;
  };
  isEnrolled: boolean;
}

export function CourseCard({ course, isEnrolled }: CourseCardProps) {
  const router = useRouter();
  const { handlePayment, loading } = usePayment();

  const handleEnrollOrBuy = async () => {
    // If already enrolled, go to course
    if (isEnrolled) {
      router.push(`/courses/${course._id}`);
      return;
    }

    // If free course, enroll directly
    if (course.price === 0) {
      try {
        const response = await fetch(`http://localhost:5000/api/enroll/${course._id}`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('token')}`,
            'Content-Type': 'application/json'
          }
        });
        
        if (response.ok) {
          alert('✅ Enrolled successfully!');
          router.push(`/courses/${course._id}`);
        }
      } catch (error) {
        console.error(error);
        alert('Enrollment failed');
      }
      return;
    }

    // Paid course - open Razorpay
    handlePayment(course._id, course.title, course.price, () => {
      router.push(`/courses/${course._id}`);
    });
  };

  return (
    <div className="border rounded-lg p-4">
      <img src={course.thumbnail} alt={course.title} className="w-full h-48 object-cover rounded" />
      <h3 className="font-bold mt-2">{course.title}</h3>
      
      {/* Price Display */}
      <div className="mt-2">
        {course.price === 0 ? (
          <span className="bg-green-100 text-green-800 px-2 py-1 rounded text-sm font-semibold">
            FREE
          </span>
        ) : (
          <span className="text-2xl font-bold text-primary">
            ₹{course.price}
          </span>
        )}
      </div>

      {/* Action Button */}
      <Button 
        onClick={handleEnrollOrBuy}
        disabled={loading}
        className="w-full mt-4"
      >
        {loading ? 'Processing...' : 
         isEnrolled ? 'Go to Course' :
         course.price === 0 ? 'Enroll Free' : 
         `Buy Now ₹${course.price}`}
      </Button>
    </div>
  );
}
```

---

## 🔄 PAYMENT FLOW

### Complete Journey:

1. **Student sees course card:**
   - Free course → "Enroll Free" button
   - Paid course → "Buy Now ₹999" button

2. **Student clicks "Buy Now":**
   - Frontend calls `createOrder(courseId)`
   - Backend creates Razorpay order
   - Backend saves order in DB with status CREATED

3. **Razorpay popup opens:**
   - Shows course name, amount
   - Student enters payment details
   - Student completes payment

4. **Payment successful:**
   - Razorpay calls `handler` function
   - Frontend calls `verifyPayment()` with signature

5. **Backend verifies:**
   - Verifies Razorpay signature (security)
   - Updates order status to SUCCESS
   - Auto-enrolls student in course ✅

6. **Frontend redirects:**
   - Shows success message
   - Redirects to course content page

---

## 🔒 SECURITY FEATURES

### ✅ Implemented:
1. **Signature Verification** - Prevents fake payments
2. **Paid Course Protection** - Direct enrollment blocked
3. **Duplicate Prevention** - Can't buy same course twice
4. **JWT Authentication** - All APIs require login
5. **Server-side Validation** - Price & course checks

---

## 🧪 TESTING CHECKLIST

### Backend Testing (Use Postman):

- [ ] **Test 1: Create Order for Paid Course**
  - POST `/api/payment/create-order`
  - Body: `{ "courseId": "..." }`
  - Should return `orderId`, `amount`, `keyId`

- [ ] **Test 2: Create Order for Free Course (Should Fail)**
  - POST `/api/payment/create-order`
  - Body: `{ "courseId": "free_course_id" }`
  - Should return 400 error

- [ ] **Test 3: Direct Enroll in Paid Course (Should Fail)**
  - POST `/api/enroll/{paid_course_id}`
  - Should return 403 error

- [ ] **Test 4: Get My Orders**
  - GET `/api/payment/my-orders`
  - Should return array of orders

### Frontend Testing:

- [ ] **Test 1: Free Course Enrollment**
  - Click "Enroll Free" on free course
  - Should enroll directly
  - Should redirect to course page

- [ ] **Test 2: Paid Course Purchase**
  - Click "Buy Now" on paid course
  - Razorpay popup should open
  - Complete test payment
  - Should show success message
  - Should redirect to course page
  - Should be enrolled in course

- [ ] **Test 3: Payment Cancellation**
  - Click "Buy Now"
  - Close Razorpay popup
  - Should show cancelled message
  - Should not enroll

---

## 📊 DATABASE SCHEMA

### Order Document:
```javascript
{
  _id: ObjectId("..."),
  userId: ObjectId("user123"),
  courseId: ObjectId("course123"),
  amount: 999,
  currency: "INR",
  status: "SUCCESS", // CREATED | SUCCESS | FAILED
  razorpayOrderId: "order_abc123",
  razorpayPaymentId: "pay_xyz789",
  razorpaySignature: "signature...",
  createdAt: "2026-01-27T10:00:00.000Z",
  updatedAt: "2026-01-27T10:05:00.000Z"
}
```

### Course Document (Updated):
```javascript
{
  _id: ObjectId("..."),
  title: "React Masterclass",
  description: "Learn React...",
  price: 999, // ✅ NEW FIELD (0 = FREE, >0 = PAID)
  instructor: ObjectId("..."),
  lectures: [...],
  resources: [...],
  thumbnail: "...",
  createdAt: "...",
  updatedAt: "..."
}
```

---

## 🎯 NEXT STEPS TO USE THE SYSTEM

### Step 1: Add Price to Existing Courses
Update your courses in MongoDB:
```javascript
// In MongoDB Compass or mongosh:
db.courses.updateOne(
  { _id: ObjectId("course_id_here") },
  { $set: { price: 999 } } // Set price (0 for free, >0 for paid)
)
```

### Step 2: Update Course Creation Form
Add price input field in your course creation form:
```tsx
<input 
  type="number" 
  name="price" 
  placeholder="Price (0 for free)"
  min="0"
/>
```

### Step 3: Display Price in Course Cards
Use the example CourseCard component provided above.

### Step 4: Test with Razorpay Test Mode
- Use test API keys (starting with `rzp_test_`)
- Use test card: 4111 1111 1111 1111
- Any CVV, any future expiry date
- No real money charged!

---

## 🆘 TROUBLESHOOTING

### Issue 1: "Razorpay SDK not loaded"
**Fix:** Make sure Razorpay script is in layout.tsx:
```tsx
<script src="https://checkout.razorpay.com/v1/checkout.js" async></script>
```
Refresh the page.

### Issue 2: "Invalid payment signature"
**Fix:** Check your `RAZORPAY_KEY_SECRET` in .env is correct.

### Issue 3: Payment successful but not enrolled
**Check:** 
1. Backend logs for errors
2. Verify payment API response
3. Check Enrollment collection in MongoDB

### Issue 4: "Order not found"
**Fix:** Make sure order was created successfully. Check Orders collection in MongoDB.

---

## 🎉 FEATURES OVERVIEW

### What Students Can Do:
✅ View free and paid courses
✅ Enroll in free courses instantly
✅ Buy paid courses with Razorpay
✅ Get auto-enrolled after payment
✅ View purchase history (My Orders)
✅ Secure payment with signature verification

### What Instructors Can Set:
✅ Set course price (0 for free, any amount for paid)
✅ View students who purchased
✅ Track revenue (via Order collection)

---

## 📞 SUPPORT

### If you need help:
1. Check backend logs: `node server.js`
2. Check frontend console: F12 → Console tab
3. Check MongoDB Orders collection
4. Verify Razorpay keys in .env

### Common Logs:
- `💳 Creating order for course:` - Order creation started
- `✅ Order created:` - Order created successfully
- `💳 Payment successful, verifying...` - Payment done, verifying
- `✅ Payment verified and enrolled!` - Success!
- `❌ Payment verification failed:` - Error in verification

---

## 🚀 DEPLOYMENT NOTES

### Before Going Live:
1. Switch from test to live Razorpay keys
2. Update RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET
3. Test thoroughly in production
4. Set up Razorpay webhooks for payment notifications
5. Add email notifications for purchases
6. Add invoice generation

---

## ✅ COMPLETION CHECKLIST

- [x] Razorpay SDK installed
- [x] Order model created
- [x] Payment controller created
- [x] Payment routes created
- [x] Course model updated (price field)
- [x] Enrollment security added
- [x] Environment variables configured
- [x] Frontend payment service created
- [x] Frontend payment hook created
- [x] Razorpay script added to layout
- [x] Documentation created

### TO DO (Your Implementation):
- [ ] Get Razorpay API keys
- [ ] Update .env with real keys
- [ ] Add price field to course creation form
- [ ] Update existing courses with prices
- [ ] Integrate CourseCard component
- [ ] Create My Orders page (optional)
- [ ] Test complete payment flow
- [ ] Test with real payment

---

**🎊 RAZORPAY INTEGRATION COMPLETE!**

Your platform now supports:
- Free courses (price = 0)
- Paid courses (price > 0)
- Secure payment processing
- Auto-enrollment after payment
- Order tracking

**Ready to accept payments! 💰**
