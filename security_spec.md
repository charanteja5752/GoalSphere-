# GoalSphere Security Specification

## Data Invariants
- Only Admins can manage users and shared goals.
- Managers can only approve/reject goals of employees assigned to them.
- Employees can only see and edit their own goals (unless locked).
- Goals are locked once approved.
- Audit logs are append-only by authenticated users and read-only for Admins.
- Total weightage of goals for an employee must not exceed 100% (Client-side enforced, but rules should prevent massive data spikes).

## Role Definitions
- **Admin**: Full access to all collections.
- **Manager**: Access to their own data and goals/checkins where `managerId == auth.uid`.
- **Employee**: Access to their own data and goals/checkins where `employeeId == auth.uid`.

## The Dirty Dozen Payloads (Rejection Tests)
1. **Identity Spoofing**: Employee A tries to create a goal for Employee B by setting `employeeId: "employee_b_uid"`.
2. **Privilege Escalation**: Employee tries to update their own role to "admin" in `/users/{userId}`.
3. **Approval Status Bypass**: Employee tries to approve their own goal by setting `status: "approved"`.
4. **Logic Lock Bypass**: Employee tries to edit a goal after it has been locked (`isLocked: true`).
5. **Unauthorized Manager Access**: Manager A tries to view Manager B's employee goals.
6. **Admin Only Restriction**: Regular employee tries to create a `sharedGoal`.
7. **Append Only Violation**: User tries to delete or modify an `auditLog`.
8. **Invalid ID Junk**: Attempting to create a document with a 1MB junk string as the ID.
9. **Zero-Trust Role Check**: User tries to perform an action requiring "admin" role by passing a custom token claim (mocked in request).
10. **Resource Exhaustion**: Sending a 1MB string in the `title` field of a goal.
11. **Update Gap**: Updating `weightage` but leaving `updatedAt` as a stale client timestamp.
12. **Cross-Collection Poisoning**: Creating a goal with a `sharedGoalId` that doesn't exist.

## Tests to follow in `firestore.rules.test.ts` (Conceptual)
- Mock `auth` with different roles.
- Assert `PERMISSION_DENIED` for all payloads above.
