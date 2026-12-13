CREATE TABLE payments (
    id BIGINT NOT NULL AUTO_INCREMENT,
    assignment_id BIGINT NOT NULL,
    amount DECIMAL(10,2) NOT NULL,
    currency VARCHAR(3) NOT NULL DEFAULT 'INR',
    gateway_order_id VARCHAR(100) NULL,
    gateway_payment_id VARCHAR(100) NULL,
    payment_status VARCHAR(30) NOT NULL DEFAULT 'CREATING',
    payment_method VARCHAR(30) NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    paid_at DATETIME NULL,

    PRIMARY KEY (id),

    CONSTRAINT uk_payment_assignment
        UNIQUE (assignment_id),

    CONSTRAINT uk_gateway_order
        UNIQUE (gateway_order_id),

    CONSTRAINT uk_gateway_payment
        UNIQUE (gateway_payment_id),

    CONSTRAINT fk_payment_assignment
        FOREIGN KEY (assignment_id)
        REFERENCES service_assignments(id),

    CONSTRAINT chk_payment_amount
        CHECK (amount >= 0),

    CONSTRAINT chk_payment_status
        CHECK (
            payment_status IN (
                'CREATING',
                'CREATED',
                'PAID',
                'NOT_REQUIRED'
            )
        ),

    INDEX idx_payment_status (payment_status),
    INDEX idx_payment_paid_at (paid_at)

) ENGINE=InnoDB;
