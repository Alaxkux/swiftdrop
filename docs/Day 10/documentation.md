## Changes made during implementation (Day 10)
- Delivery.customerId and Delivery.businessId are both optional, because a business creates deliveries without a customer profile. The backend must ensure exactly one is set.
- User.isActive added so accounts are deactivated instead of deleted, keeping delivery history intact.
- Delete rules: Delivery -> customer/business and Assignment -> rider use Restrict to protect history.