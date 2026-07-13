# Security Specification for BizManager

## Data Invariants
- Only authenticated users can access their own data.
- Projects, team members, and inventory items must belong to the user who created them (`ownerId`).
- All documents must have valid IDs.
- Timestamps must be server-generated.
- Progress for projects must be between 0 and 100.
- Stock, minStock, and price for inventory must be non-negative.

## The Dirty Dozen Payloads

### 1. Unauthorized Access
- **Payload**: `{ name: "Steal Project", ownerId: "ATTACKER_UID" }`
- **Context**: Attempting to read or write to another user's project collection.
- **Expected**: PERMISSION_DENIED.

### 2. ID Poisoning
- **Payload**: `{ name: "Bad ID" }` with a document ID of 2KB of junk characters.
- **Context**: Creating a project with an invalid ID.
- **Expected**: PERMISSION_DENIED.

### 3. Missing Required Fields
- **Payload**: `{ name: "Incomplete Project" }` (missing status, progress, ownerId).
- **Context**: Creating a project with missing mandatory fields.
- **Expected**: PERMISSION_DENIED.

### 4. Invalid Data Types
- **Payload**: `{ name: 123, progress: "high" }`
- **Context**: Creating a project with incorrect types for name and progress.
- **Expected**: PERMISSION_DENIED.

### 5. Boundary Violation (Progress)
- **Payload**: `{ name: "Overachiever", progress: 150 }`
- **Context**: Setting project progress above 100.
- **Expected**: PERMISSION_DENIED.

### 6. Boundary Violation (Price)
- **Payload**: `{ name: "Free Item", price: -10 }`
- **Context**: Setting a negative price for an inventory item.
- **Expected**: PERMISSION_DENIED.

### 7. Identity Spoofing
- **Payload**: `{ name: "Impersonator", ownerId: "TARGET_USER_UID" }`
- **Context**: Creating a document and trying to set someone else as the owner.
- **Expected**: PERMISSION_DENIED.

### 8. Timestamp Forgery
- **Payload**: `{ name: "Backdated", createdAt: "2000-01-01T00:00:00Z" }`
- **Context**: Trying to set a custom `createdAt` time instead of `request.time`.
- **Expected**: PERMISSION_DENIED.

### 9. State Shortcut (Status)
- **Payload**: `{ status: "invalid_status" }`
- **Context**: Setting a project status that is not in the allowed enum.
- **Expected**: PERMISSION_DENIED.

### 10. Shadow Field Injection
- **Payload**: `{ name: "Ghost Project", isAdmin: true, ownerId: "USER_UID" }`
- **Context**: Injecting an unrequested field `isAdmin` to gain privileges.
- **Expected**: PERMISSION_DENIED.

### 11. Large Field Attack
- **Payload**: `{ name: "A".repeat(1001) }`
- **Context**: Trying to exceed the max length for the name field.
- **Expected**: PERMISSION_DENIED.

### 12. Unauthenticated Write
- **Payload**: `{ name: "Public Project" }`
- **Context**: Attempting to write without being signed in.
- **Expected**: PERMISSION_DENIED.
