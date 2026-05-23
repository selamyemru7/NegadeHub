# Security Specification - NegadeHub

## 1. Data Invariants
- A Retailer can only place orders if their profile is completed.
- A Supplier can only list products if their profile is verified by an Admin.
- An Order status can only be progressed in the correct sequence by authorized roles.
- Commission is automatically calculated on the server (simulated via client-side check for rules enforcement).

## 2. The Dirty Dozen (Threat Payloads)
1. **Identity Spoofing**: Attempt to create an order as another user. (`retailerId` mismatch)
2. **Privilege Escalation**: Retailer attempting to set `isVerified: true` on their own profile.
3. **Shadow Update**: Attempting to add a `discount: 100` field to an order update.
4. **State Shortcutting**: Progression from `PLACED` directly to `DELIVERED` without `DISPATCHED`.
5. **Unauthorized Inventory Write**: Retailer attempting to delete a supplier's product.
6. **Cross-Tenant Leak**: User A attempting to read User B's order history.
7. **Malformed ID**: Creating a user with a 2MB string as UID to cause resource exhaustion.
8. **Invalid Price**: Setting a product price to a negative value or a string.
9. **Fake Review**: Posting a review for an order that doesn't belong to the user.
10. **Admin Bypass**: Attempting to access `/admins/` collection without being in the admin list.
11. **Email Spoofing**: Signed in with unverified email (if email used).
12. **Blanket Query**: Requesting all user data without a UID filter.

## 3. Test Scenarios (Pillars)
- **Master Gate**: All sub-resources (orders) check parent existence/auth.
- **Validation Blueprints**: `isValidUser`, `isValidOrder` helpers enforce schema.
- **Action-Based Updates**: Supplier can ONLY update `status` and `updatedAt`.
