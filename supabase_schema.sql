-- SUPABASE / POSTGRESQL SCHEMA FOR LOGISMART LOGISTICS OPERATING SYSTEM

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. TENANTS (Platform Owners / Logistics Companies)
CREATE TABLE tenants (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    company_name VARCHAR(255) NOT NULL,
    subscription_plan VARCHAR(50) DEFAULT 'Standard', -- Standard, Enterprise
    status VARCHAR(50) DEFAULT 'Active', -- Active, Suspended
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 2. CUSTOMERS (Clients of the Tenants)
CREATE TABLE customers (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    company_name VARCHAR(255) NOT NULL,
    customer_type VARCHAR(50) NOT NULL, -- Shipper, Consignee, Forwarder, Factory
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 3. PROFILES (Users mapped to Tenants or Customers)
CREATE TABLE profiles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tenant_id UUID REFERENCES tenants(id) ON DELETE SET NULL, -- Null if external client user, populated if internal staff
    customer_id UUID REFERENCES customers(id) ON DELETE SET NULL, -- Populated if external client user, null if internal staff
    email VARCHAR(255) UNIQUE NOT NULL,
    name VARCHAR(255) NOT NULL,
    role VARCHAR(50) NOT NULL, -- Admin, Sales, Doc, Ops, Accounting, Manager, Shipper, Factory, Consignee, Forwarder, Carrier
    avatar_url VARCHAR(500),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 4. SHIPMENT TEMPLATES (FCL Export, LCL Export, Air Export, etc.)
CREATE TABLE shipment_templates (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    description TEXT,
    prefilled_tasks JSONB DEFAULT '[]'::jsonb,
    prefilled_milestones JSONB DEFAULT '[]'::jsonb,
    prefilled_documents JSONB DEFAULT '[]'::jsonb,
    prefilled_approvals JSONB DEFAULT '[]'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 5. TEMPLATE WORKFLOWS (Configurable stage definitions)
CREATE TABLE template_workflows (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    template_id UUID NOT NULL REFERENCES shipment_templates(id) ON DELETE CASCADE,
    stage_name VARCHAR(100) NOT NULL, -- e.g. Booking, Documentation, Customs, Transit
    sequence_number INT NOT NULL,
    required_actions JSONB DEFAULT '[]'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 6. REQUIRED DOCUMENT TYPES (Lookup for validation engine)
CREATE TABLE required_document_types (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    shipment_type VARCHAR(100) NOT NULL, -- FCL Export, LCL Export, Air Export, etc.
    document_code VARCHAR(50) NOT NULL, -- SI, CI, PL, BL, CO
    is_required BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 7. SHIPMENTS (Core Shipment Workspaces)
CREATE TABLE shipments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    customer_id UUID NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
    template_id UUID REFERENCES shipment_templates(id) ON DELETE SET NULL,
    tracking_no VARCHAR(100) UNIQUE NOT NULL,
    booking_ref VARCHAR(100) UNIQUE,
    status VARCHAR(100) DEFAULT 'Booking Confirmed',
    health_score VARCHAR(50) DEFAULT 'Green', -- Green, Yellow, Red
    health_score_value INT DEFAULT 100, -- 0 to 100
    origin VARCHAR(100) NOT NULL,
    destination VARCHAR(100) NOT NULL,
    etd TIMESTAMP WITH TIME ZONE,
    eta TIMESTAMP WITH TIME ZONE,
    carrier VARCHAR(100),
    vessel VARCHAR(100),
    voyage VARCHAR(50),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 8. SHIPMENT PARTICIPANTS (Shipment-level Access Control & Roles)
CREATE TABLE shipment_participants (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    shipment_id UUID NOT NULL REFERENCES shipments(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    role VARCHAR(100) NOT NULL, -- Assigned Operator, Billing Agent, Customer Rep, etc.
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(shipment_id, user_id)
);

-- 9. SHIPMENT TAGS (Advanced Search and Labeling)
CREATE TABLE shipment_tags (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    shipment_id UUID NOT NULL REFERENCES shipments(id) ON DELETE CASCADE,
    tag_name VARCHAR(100) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(shipment_id, tag_name)
);

-- 10. SAVED FILTERS (Personalized views per user)
CREATE TABLE saved_filters (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    filter_name VARCHAR(255) NOT NULL,
    filter_criteria JSONB NOT NULL, -- e.g. {"status": "Customs Cleared", "health_score": "Red"}
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 11. SHIPMENT MILESTONES (11 tracking checkpoints)
CREATE TABLE shipment_milestones (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    shipment_id UUID NOT NULL REFERENCES shipments(id) ON DELETE CASCADE,
    name VARCHAR(100) NOT NULL,
    status VARCHAR(50) DEFAULT 'Pending', -- Pending, Completed, Delayed
    completed_at TIMESTAMP WITH TIME ZONE,
    sequence_number INT NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 12. SHIPMENT DOCUMENTS (Version-controlled files)
CREATE TABLE shipment_documents (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    shipment_id UUID NOT NULL REFERENCES shipments(id) ON DELETE CASCADE,
    parent_id UUID REFERENCES shipment_documents(id) ON DELETE SET NULL, -- Reference to v1 if this is a newer version
    name VARCHAR(255) NOT NULL,
    document_code VARCHAR(50) NOT NULL, -- SI, CI, PL, BL, CO
    version INT DEFAULT 1,
    file_url VARCHAR(500) NOT NULL,
    status VARCHAR(50) DEFAULT 'Pending Review', -- Pending Review, Verified, Discrepancy, Amendment Requested
    extracted_data JSONB DEFAULT '{}'::jsonb, -- OCR results
    discrepancies JSONB DEFAULT '[]'::jsonb, -- AI Mismatches
    created_by UUID NOT NULL REFERENCES profiles(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 13. SHIPMENT TASKS (ClickUp/Notion checklist)
CREATE TABLE shipment_tasks (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    shipment_id UUID NOT NULL REFERENCES shipments(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    assignee_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
    status VARCHAR(50) DEFAULT 'Pending', -- Pending, Completed
    priority VARCHAR(50) DEFAULT 'Medium', -- Low, Medium, High
    due_date TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 14. SHIPMENT APPROVALS (Customs, Cargo release gating)
CREATE TABLE shipment_approvals (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    shipment_id UUID NOT NULL REFERENCES shipments(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    status VARCHAR(50) DEFAULT 'Pending', -- Pending, Approved, Rejected
    requester_id UUID NOT NULL REFERENCES profiles(id),
    approver_id UUID REFERENCES profiles(id),
    comments TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 15. SHIPMENT PAYMENTS (AR / AP Profitability ledger)
CREATE TABLE shipment_payments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    shipment_id UUID NOT NULL REFERENCES shipments(id) ON DELETE CASCADE,
    description VARCHAR(255) NOT NULL,
    amount NUMERIC(15, 2) NOT NULL,
    payment_type VARCHAR(50) NOT NULL, -- Receivable (Client revenue), Payable (Vendor cost)
    status VARCHAR(50) DEFAULT 'Pending', -- Pending, Paid, Void
    due_date TIMESTAMP WITH TIME ZONE,
    proof_url VARCHAR(500), -- Proof of payment image link
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 16. SHIPMENT TICKETS (Internal operator helpdesk)
CREATE TABLE shipment_tickets (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    shipment_id UUID NOT NULL REFERENCES shipments(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    status VARCHAR(50) DEFAULT 'Open', -- Open, In Progress, Resolved, Closed
    priority VARCHAR(50) DEFAULT 'Medium',
    assigned_to UUID REFERENCES profiles(id) ON DELETE SET NULL,
    created_by UUID NOT NULL REFERENCES profiles(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 17. SHIPMENT CHATS (Unified Slack-like channel)
CREATE TABLE shipment_chats (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    shipment_id UUID NOT NULL REFERENCES shipments(id) ON DELETE CASCADE,
    sender_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    content TEXT NOT NULL,
    converted_to_type VARCHAR(50), -- task, ticket, approval, payment
    converted_item_id UUID, -- References the generated item
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 18. NOTIFICATIONS (User alert history)
CREATE TABLE notifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    type VARCHAR(100) NOT NULL, -- task_assignment, approval_request, payment_request, doc_amendment, ticket_assignment, chat_mention
    title VARCHAR(255) NOT NULL,
    content TEXT NOT NULL,
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 19. AUDIT LOGS (Compliance and tracking log)
CREATE TABLE audit_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    entity_type VARCHAR(100) NOT NULL, -- document, approval, payment, task, ticket, shipment
    entity_id UUID NOT NULL,
    action VARCHAR(100) NOT NULL, -- created, updated, deleted, version_restored, status_changed
    old_value JSONB,
    new_value JSONB,
    performed_by UUID REFERENCES profiles(id) ON DELETE SET NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);


-- ====================================================================
-- PHASE 2 READINESS INTEGRATION PLACEHOLDERS (Future-proof tables)
-- ====================================================================

-- 20. CONTAINER TRACKING (IoT & AIS ocean tracking)
CREATE TABLE container_tracking (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    shipment_id UUID NOT NULL REFERENCES shipments(id) ON DELETE CASCADE,
    container_number VARCHAR(50) NOT NULL,
    latest_lat NUMERIC(9, 6),
    latest_lng NUMERIC(9, 6),
    telemetry_updated_at TIMESTAMP WITH TIME ZONE,
    seal_status VARCHAR(100), -- Intact, Broken
    temperature_celsius NUMERIC(5, 2),
    raw_carrier_payload JSONB -- Raw telemetry JSON
);

-- 21. EDI MESSAGES (Vessel/Carrier messages archive)
CREATE TABLE edi_messages (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    shipment_id UUID REFERENCES shipments(id) ON DELETE SET NULL,
    edi_type VARCHAR(50) NOT NULL, -- EDI 304, EDI 315, EDI 310
    direction VARCHAR(10) NOT NULL, -- INBOUND, OUTBOUND
    raw_content TEXT NOT NULL,
    processed_status VARCHAR(50) DEFAULT 'Unprocessed',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 22. CARRIER INTEGRATIONS (Maersk, MSC, ONE API access rules)
CREATE TABLE carrier_integrations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    carrier_name VARCHAR(100) NOT NULL,
    api_endpoint VARCHAR(500) NOT NULL,
    credentials_vault_key VARCHAR(255),
    sync_frequency_minutes INT DEFAULT 60,
    is_active BOOLEAN DEFAULT TRUE
);

-- 23. CUSTOMS DECLARATIONS (National customs portal integrations)
CREATE TABLE customs_declarations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    shipment_id UUID NOT NULL REFERENCES shipments(id) ON DELETE CASCADE,
    declaration_number VARCHAR(100) UNIQUE,
    customs_office_code VARCHAR(50),
    hs_code_mapping JSONB, -- list of cargo parts and HS codes
    clearance_status VARCHAR(100) DEFAULT 'Draft',
    submitted_at TIMESTAMP WITH TIME ZONE,
    raw_response_payload JSONB
);

-- 24. ERP SYNC LOGS (SAP, NetSuite, CargoWise sync tracking)
CREATE TABLE erp_sync_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    shipment_id UUID REFERENCES shipments(id) ON DELETE SET NULL,
    erp_system VARCHAR(100) NOT NULL, -- SAP, NetSuite, CargoWise
    sync_entity VARCHAR(100) NOT NULL, -- Invoice, JournalEntry, Shipment
    sync_status VARCHAR(50) NOT NULL, -- Success, Failed
    error_message TEXT,
    synced_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 25. BANKING TRANSACTIONS (Wire transfer reconciliation)
CREATE TABLE banking_transactions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    payment_id UUID REFERENCES shipment_payments(id) ON DELETE SET NULL,
    bank_reference_no VARCHAR(150) UNIQUE,
    swift_code VARCHAR(50),
    transaction_amount NUMERIC(15, 2),
    transaction_date TIMESTAMP WITH TIME ZONE,
    reconciliation_status VARCHAR(50) DEFAULT 'Unreconciled'
);

-- 26. E-INVOICES (Government e-invoicing systems compliance)
CREATE TABLE einvoices (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    payment_id UUID UNIQUE REFERENCES shipment_payments(id) ON DELETE CASCADE,
    einv_registration_number VARCHAR(150) UNIQUE,
    digital_signature_hash TEXT,
    tax_portal_response JSONB,
    issued_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
