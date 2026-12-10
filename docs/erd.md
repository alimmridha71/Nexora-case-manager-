# Entity Relationship Diagram (ERD)

**Nexora Law Firm — Database Architecture**  
*PostgreSQL 14+ / Supabase Schema Definition*

---

## 1. Visual Entity Relationship Diagram

```mermaid
erDiagram
    users ||--o{ court : "manages"
    users ||--o{ case_type : "creates"
    users ||--o{ assistant : "employs"
    users ||--o{ cases : "owns / litigates"
    users ||--o{ subscriptions : "maintains"
    users ||--o{ audit_logs : "triggers"
    users ||--o{ case_documents : "uploads"
    users ||--o{ practice_areas : "manages"
    users ||--o{ attorneys : "manages"
    users ||--o{ site_content : "publishes"

    court ||--o{ cases : "adjudicates"
    case_type ||--o{ cases : "categorizes"
    assistant ||--o{ cases : "assigned_to"

    cases ||--o{ case_detail : "tracks hearings"
    cases ||--o{ case_documents : "contains"
    client_accounts ||--o{ client_case_access : "receives access"
    cases ||--o{ client_case_access : "shared with"
    cases ||--o{ case_events : "has timeline"
    cases ||--o{ case_files : "stores versions"
    client_accounts ||--o{ notifications : "receives"

    practice_areas {
        bigint id PK
        varchar slug UK
        varchar title
        text description
        varchar icon
        text status "active, inactive"
        timestamptz created_at
        timestamptz updated_at
    }

    attorneys {
        bigint id PK
        bigint user_id FK
        varchar slug UK
        varchar name
        varchar title
        varchar specialization
        text bio
        varchar email
        varchar phone
        text status "active, inactive"
        timestamptz created_at
        timestamptz updated_at
    }

    site_content {
        bigint id PK
        varchar slug UK
        varchar section_key
        varchar title
        text content
        jsonb metadata
        text status "published, draft, archived"
        timestamptz created_at
        timestamptz updated_at
    }

    users {
        bigint user_id PK
        varchar name
        varchar address
        varchar phone UK
        varchar password
        varchar email UK
        text role "admin, lawyer, assistant, client"
        boolean is_active
        timestamptz created_at
        timestamptz updated_at
    }

    court {
        bigint court_id PK
        varchar court_name
        varchar jurisdiction
        bigint user_id FK
        timestamptz created_at
    }

    case_type {
        bigint case_type_id PK
        varchar case_type
        text description
        bigint user_id FK
        timestamptz created_at
    }

    assistant {
        bigint assistant_id PK
        varchar assistant_name
        varchar email
        varchar phone
        bigint user_id FK
        timestamptz created_at
        timestamptz updated_at
    }

    cases {
        bigint case_id PK
        bigint court_id FK
        varchar case_no UK
        varchar under_section
        date filing_date
        varchar plaintiff_name
        varchar defendants_name
        bigint assistant_id FK
        varchar client_mobile
        bigint user_id FK
        text note
        varchar on_behalf
        bigint case_type_id FK
        varchar case_no_note
        text status "active, inactive"
        timestamptz created_at
        timestamptz updated_at
    }

    case_detail {
        bigint case_detail_id PK
        bigint case_id FK
        date next_date
        text order_detail
        varchar presiding_judge
        text hearing_summary
        timestamptz created_at
        timestamptz updated_at
    }

    case_documents {
        bigint document_id PK
        bigint case_id FK
        text title
        text category "Pleading, Contract, Evidence, Order"
        text file_name
        text file_size
        text file_url
        bigint uploaded_by FK
        timestamptz uploaded_at
    }

    contacts {
        text id PK
        text name
        varchar email
        varchar phone
        text service
        text message
        text status "New, Contacted, Retained, Closed"
        timestamptz created_at
    }

    consultations {
        text consultation_id PK
        text name
        varchar email
        varchar phone
        text service
        text message
        date preferred_date
        time preferred_time
        text timezone
        text status
        timestamptz created_at
    }

    client_accounts {
        bigint client_id PK
        varchar email UK
        varchar full_name
        text password_hash
        boolean is_active
        timestamptz created_at
    }

    client_case_access {
        bigint client_id PK, FK
        bigint case_id PK, FK
        timestamptz created_at
    }

    case_events {
        bigint event_id PK
        bigint case_id FK
        text event_type
        text title
        date event_date
        boolean client_visible
    }

    case_files {
        bigint file_id PK
        bigint case_id FK
        text file_name
        text storage_path UK
        uuid version_group_id
        integer version_number
        boolean client_visible
    }

    notifications {
        bigint notification_id PK
        bigint client_id FK
        bigint case_id FK
        text subject
        text email_status
    }

    clients {
        bigint client_id PK "security-invoker view"
        varchar email
        varchar full_name
        boolean is_active
    }

    documents {
        bigint file_id PK "security-invoker view"
        bigint case_id FK
        text file_name
        integer version_number
    }

    subscriptions {
        bigint subscription_id PK
        bigint user_id FK
        varchar subscription_plan
        date start_date
        date end_date
        text status "active, expired, pending, inactive"
        varchar payment_method
        varchar transaction_id
        numeric amount
        timestamptz created_at
    }

    audit_logs {
        bigint log_id PK
        bigint user_id FK
        varchar action
        varchar entity
        text entity_id
        jsonb details
        varchar ip_address
        timestamptz created_at
    }
```

---

## 2. Table Specifications & Schema Dictionary

### 2.1 `users`
Primary authentication and identity table managing access tiers.
- **`user_id`** (BIGINT, PK, Generated by Default): Unique identifier.
- **`name`** (VARCHAR(100), NOT NULL): Full legal name of user or lawyer.
- **`phone`** (VARCHAR(30), UNIQUE, NOT NULL): Contact phone number.
- **`email`** (VARCHAR(120), UNIQUE, NOT NULL): Login and notification email.
- **`password`** (VARCHAR(255), NOT NULL): Secure hashed password credential.
- **`role`** (TEXT, CHECK): Role designation (`admin`, `lawyer`, `assistant`, `client`).
- **`is_active`** (BOOLEAN, DEFAULT TRUE): Soft-disable toggle.

### 2.2 `court`
Master register of courts, tribunals, arbitral forums, and judicial districts.
- **`court_id`** (BIGINT, PK, Generated by Default): Court record identifier.
- **`court_name`** (VARCHAR(255), NOT NULL): Full court title.
- **`jurisdiction`** (VARCHAR(150)): Jurisdiction tier (e.g., Federal, State, District).
- **`user_id`** (BIGINT, FK -> `users.user_id`): Creator/administrator reference.

### 2.3 `case_type`
Practice classification index (e.g., Corporate Litigation, Criminal Defense, Intellectual Property).
- **`case_type_id`** (BIGINT, PK, Generated by Default): Classification identifier.
- **`case_type`** (VARCHAR(100), NOT NULL): Specialty title.
- **`description`** (TEXT): Practice area scope details.
- **`user_id`** (BIGINT, FK -> `users.user_id`): Creator reference.

### 2.4 `assistant`
Registry of assigned paralegals, associates, researchers, and legal clerks.
- **`assistant_id`** (BIGINT, PK, Generated by Default): Legal staff identifier.
- **`assistant_name`** (VARCHAR(255), NOT NULL): Full staff name.
- **`email`** (VARCHAR(120)): Corporate email address.
- **`phone`** (VARCHAR(30)): Dedicated work phone.
- **`user_id`** (BIGINT, FK -> `users.user_id`): Creator reference.

### 2.5 `cases`
Central docket registry recording all ongoing and resolved legal matters.
- **`case_id`** (BIGINT, PK, Generated by Default): Internal matter identifier.
- **`court_id`** (BIGINT, FK -> `court.court_id`): Associated court forum.
- **`case_no`** (VARCHAR(100), UNIQUE, NOT NULL): Official filing docket number.
- **`under_section`** (VARCHAR(150), NOT NULL): Legal section, statute, or cause of action.
- **`filing_date`** (DATE, NOT NULL): Date of docket initiation.
- **`plaintiff_name`** (VARCHAR(150), NOT NULL): Moving party / claimant.
- **`defendants_name`** (VARCHAR(150), NOT NULL): Adverse party / respondent.
- **`assistant_id`** (BIGINT, FK -> `assistant.assistant_id`, NULLABLE): Assigned paralegal.
- **`client_mobile`** (VARCHAR(30), NOT NULL): Client identification mobile number.
- **`user_id`** (BIGINT, FK -> `users.user_id`): Lead attorney reference.
- **`case_type_id`** (BIGINT, FK -> `case_type.case_type_id`): Specialty reference.
- **`status`** (TEXT, CHECK): Current state (`active`, `inactive`).

### 2.6 `case_detail`
Chronological hearing proceedings diary, courtroom orders, and judge notes.
- **`case_detail_id`** (BIGINT, PK, Generated by Default): Hearing log entry identifier.
- **`case_id`** (BIGINT, FK -> `cases.case_id`, ON DELETE CASCADE): Parent case docket.
- **`next_date`** (DATE, NOT NULL): Scheduled subsequent hearing or deadline date.
- **`order_detail`** (TEXT): Court orders, judgments, and legal directives issued.
- **`presiding_judge`** (VARCHAR(150)): Judge or tribunal commissioner presiding.

### 2.7 `case_documents`
Isolated client document vault attachments (pleadings, affidavits, evidence, contracts).
- **`document_id`** (BIGINT, PK, Generated by Default): Vault record identifier.
- **`case_id`** (BIGINT, FK -> `cases.case_id`, ON DELETE CASCADE): Target case docket.
- **`title`** (TEXT, NOT NULL): Display title of legal instrument.
- **`category`** (TEXT, NOT NULL): Document classification (`Pleading`, `Contract`, `Evidence`).
- **`file_name`** (TEXT, NOT NULL): Original filename with extension.
- **`file_size`** (TEXT): Formatted size string (e.g., `2.4 MB`).
- **`file_url`** (TEXT, NOT NULL): Supabase Storage URL or encrypted storage path.
- **`uploaded_by`** (BIGINT, FK -> `users.user_id`): Uploader account reference.

### 2.8 `contacts`
Legacy general web inquiry storage retained for older installs.
- **`id`** (TEXT, PK): Unique inquiry identifier.
- **`name`** (TEXT, NOT NULL): Inquirer full name.
- **`email`** (VARCHAR(120)): Inquirer email address.
- **`phone`** (VARCHAR(30)): Inquirer telephone number.
- **`service`** (TEXT): Practice area or requested legal assistance.
- **`message`** (TEXT): Confidential brief or inquiry content.
- **`status`** (TEXT, CHECK): Intake workflow state (`New`, `Contacted`, `Retained`, `Closed`).

### 2.9 `consultations`
Canonical public booking/intake request table. Preferred dates and times are requests only, not confirmed appointments.
- **`consultation_id`** (TEXT, PK): Intake identifier.
- **`name`**, **`email`**, **`phone`**, **`service`**, **`message`**: Contact and request details.
- **`preferred_date`**, **`preferred_time`**, **`timezone`**: Optional requested slot and IANA timezone.
- **`status`**, **`created_at`**: Intake workflow and timestamp.
RLS permits anonymous INSERT only; the admin app reads through its server-side service-role client.

### 2.10 `subscriptions`
Client retainers, billing tier records, and enterprise service subscriptions.
- **`subscription_id`** (BIGINT, PK, Generated by Default): Subscription identifier.
- **`user_id`** (BIGINT, FK -> `users.user_id`): Account reference.
- **`subscription_plan`** (VARCHAR(50), NOT NULL): Plan tier name.
- **`start_date`** (DATE, NOT NULL): Effective commencement date.
- **`end_date`** (DATE, NOT NULL): Expiration date.
- **`status`** (TEXT, CHECK): Status (`active`, `expired`, `pending`, `inactive`).
- **`amount`** (NUMERIC(10,2), NOT NULL): Retainer fee amount.

### 2.11 `audit_logs`
Immutable compliance and governance audit trail recording all mutating actions.
- **`log_id`** (BIGINT, PK, Generated by Default): Audit record identifier.
- **`user_id`** (BIGINT, FK -> `users.user_id`, NULLABLE): Operating user ID.
- **`action`** (VARCHAR(50), NOT NULL): Action verb (`INSERT`, `UPDATE`, `DELETE`, `LOGIN`).
- **`entity`** (VARCHAR(50), NOT NULL): Target table or entity name.
- **`entity_id`** (TEXT): Identifier of affected entity record.
- **`details`** (JSONB): Structured payload diff or event metadata.
- **`ip_address`** (VARCHAR(45)): Client IP address.

---

## 3. Referential Integrity & Deletion Rules

1. **Cascade Deletions (`ON DELETE CASCADE`)**:
   - Deleting a row from `cases` will automatically remove corresponding `case_detail` hearing history and `case_documents` vault files.
2. **Restricted Deletions (`ON DELETE RESTRICT`)**:
   - `users`, `court`, and `case_type` cannot be deleted if referenced by existing active `cases`, preserving the integrity of legal records.
3. **Nullified References (`ON DELETE SET NULL`)**:
   - Removing an `assistant` or `uploaded_by` user safely unlinks the record without destroying case data.

### 2.x `revoked_tokens`
Session revocation store (server-side only; RLS enabled with an explicit service-role policy).
- **`jti`** (VARCHAR(100), PK): Revoked JWT identifier.
- **`revoked_at`** (TIMESTAMPTZ, NOT NULL): Time of revocation.
- **`expires_at`** (TIMESTAMPTZ, NOT NULL, indexed): Token expiry; rows past this date are purged.

### 2.y Client portal tables (migration 002)
- **`client_accounts`** (`client_id` PK, `email` unique case-insensitive, `full_name`, `mobile`, `password_hash`, `is_active`, `last_login_at`).
- **`client_case_access`** (PK `client_id` + `case_id`; both FKs `ON DELETE CASCADE`): which client may see which case.
- **`case_events`** (`event_id` PK, `case_id` FK cascade, `event_type`, `title`, `description`, `event_date`, `client_visible`): case timeline.
- **`notifications`** (`notification_id` PK, `client_id` FK cascade, `case_id` FK set null, `subject`, `body`, `email_status`, `read_at`).
All four tables have RLS enabled with explicit service-role-only policies; there are no direct anon/authenticated policies. Application sessions and ownership checks provide per-client authorization before server-side queries; Supabase Auth `auth.uid()` policies are not used.

### 2.z `case_files` (migration 003)
Uploaded files stored in a private Supabase Storage bucket: `file_id` PK, `case_id` FK (`ON DELETE CASCADE`, indexed), `file_name`, `storage_path` (unique), `content_type`, `size_bytes`, `client_visible` (default false), `version_group_id`, `version_number`, `created_at`. RLS enabled with a service-role-only policy. `documents` is an invoker-security view over this table.

