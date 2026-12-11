
$ErrorActionPreference = "Stop"

Set-Location $PSScriptRoot

$base = "src/main/java/com/rescuelink"

function Write-Java {
    param(
        [string]$Path,
        [string]$Content
    )

    $file = Join-Path $base $Path

    if (Test-Path $file) {
        throw "File already exists: $file. No overwrite performed."
    }

    $directory = Split-Path $file -Parent

    New-Item -ItemType Directory -Force -Path $directory | Out-Null

    $encoding = New-Object System.Text.UTF8Encoding($false)

    [System.IO.File]::WriteAllText(
        [System.IO.Path]::GetFullPath($file),
        $Content,
        $encoding
    )

    Write-Host "CREATED: $file" -ForegroundColor Green
}

function New-Entity {
    param(
        [string]$Package,
        [string]$ClassName,
        [string]$Table,
        [string]$Imports,
        [array]$Fields,
        [string]$Callbacks
    )

    $lines = @(
        "package com.rescuelink.$Package.entity;"
        ""
        "import jakarta.persistence.*;"
        "import java.math.BigDecimal;"
        "import java.time.LocalDateTime;"
        $Imports
        ""
        "@Entity"
        "@Table(name = `"$Table`")"
        "public class $ClassName {"
        ""
    )

    foreach ($field in $Fields) {

        foreach ($annotation in $field.Annotations) {
            $lines += "    $annotation"
        }

        $declaration = "    private $($field.Type) $($field.Name)"

        if ($field.Default) {
            $declaration += " = $($field.Default)"
        }

        $lines += "$declaration;"
        $lines += ""
    }

    $lines += "    public $ClassName() {}"
    $lines += ""
    $lines += $Callbacks
    $lines += ""

    foreach ($field in $Fields) {

        $name = $field.Name
        $type = $field.Type

        $capital = $name.Substring(0, 1).ToUpper() +
                   $name.Substring(1)

        $lines += "    public $type get$capital() {"
        $lines += "        return $name;"
        $lines += "    }"
        $lines += ""

        if (-not $field.ReadOnly) {
            $lines += "    public void set$capital($type $name) {"
            $lines += "        this.$name = $name;"
            $lines += "    }"
            $lines += ""
        }
    }

    $lines += "}"

    Write-Java `
        -Path "$Package/entity/$ClassName.java" `
        -Content ($lines -join "`r`n")
}

function Field {
    param(
        [string]$Name,
        [string]$Type,
        [string[]]$Annotations,
        [string]$Default = "",
        [switch]$ReadOnly
    )

    return @{
        Name = $Name
        Type = $Type
        Annotations = $Annotations
        Default = $Default
        ReadOnly = $ReadOnly.IsPresent
    }
}

function Id-Field {
    Field "id" "Long" @(
        '@Id',
        '@GeneratedValue(strategy = GenerationType.IDENTITY)'
    ) -ReadOnly
}

# Check all destinations before generating anything.

$destinations = @(
    "assignment/entity/ServiceAssignment.java",
    "assignment/repository/ServiceAssignmentRepository.java",
    "tracking/entity/LocationUpdate.java",
    "tracking/repository/LocationUpdateRepository.java",
    "chat/entity/Message.java",
    "chat/repository/MessageRepository.java",
    "review/entity/Review.java",
    "review/repository/ReviewRepository.java"
)

foreach ($destination in $destinations) {
    if (Test-Path (Join-Path $base $destination)) {
        throw "Existing file detected: $destination"
    }
}

# ==================================================
# ENTITY 4: SERVICE ASSIGNMENT
# ==================================================

$assignmentFields = @(
    (Id-Field)

    (Field "request" "AssistanceRequest" @(
        '@OneToOne(fetch = FetchType.LAZY, optional = false)',
        '@JoinColumn(name = "request_id", nullable = false, unique = true)'
    ))

    (Field "mechanic" "ServiceProviderProfile" @(
        '@ManyToOne(fetch = FetchType.LAZY, optional = false)',
        '@JoinColumn(name = "mechanic_id", nullable = false)'
    ))

    (Field "status" "AssignmentStatus" @(
        '@Enumerated(EnumType.STRING)',
        '@JdbcTypeCode(SqlTypes.VARCHAR)',
        '@Column(name = "status", nullable = false, length = 30)'
    ) -Default "AssignmentStatus.ACCEPTED")

    (Field "distanceKm" "BigDecimal" @(
        '@Column(name = "distance_km", nullable = false, precision = 8, scale = 2)'
    ))

    (Field "estimatedArrivalMinutes" "Integer" @(
        '@Column(name = "estimated_arrival_minutes", nullable = false)'
    ))

    (Field "estimatedCost" "BigDecimal" @(
        '@Column(name = "estimated_cost", nullable = false, precision = 10, scale = 2)'
    ))

    (Field "finalCost" "BigDecimal" @(
        '@Column(name = "final_cost", precision = 10, scale = 2)'
    ))

    (Field "serviceNotes" "String" @(
        '@Column(name = "service_notes", columnDefinition = "TEXT")'
    ))

    (Field "acceptedAt" "LocalDateTime" @(
        '@Column(name = "accepted_at", nullable = false, updatable = false)'
    ) -ReadOnly)

    (Field "startedAt" "LocalDateTime" @(
        '@Column(name = "started_at")'
    ))

    (Field "arrivedAt" "LocalDateTime" @(
        '@Column(name = "arrived_at")'
    ))

    (Field "workStartedAt" "LocalDateTime" @(
        '@Column(name = "work_started_at")'
    ))

    (Field "workCompletedAt" "LocalDateTime" @(
        '@Column(name = "work_completed_at")'
    ))

    (Field "completedAt" "LocalDateTime" @(
        '@Column(name = "completed_at")'
    ))

    (Field "cancelledAt" "LocalDateTime" @(
        '@Column(name = "cancelled_at")'
    ))

    (Field "version" "Long" @(
        '@Version',
        '@Column(name = "version", nullable = false)'
    ) -ReadOnly)

    (Field "updatedAt" "LocalDateTime" @(
        '@Column(name = "updated_at", nullable = false)'
    ) -ReadOnly)
)

$assignmentImports = @'
import com.rescuelink.assistance.entity.AssistanceRequest;
import com.rescuelink.provider.entity.ServiceProviderProfile;
import com.rescuelink.common.enums.AssignmentStatus;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;
'@

$assignmentCallbacks = @'
    @PrePersist
    protected void onCreate() {
        LocalDateTime now = LocalDateTime.now();
        acceptedAt = now;
        updatedAt = now;
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }
'@

New-Entity `
    -Package "assignment" `
    -ClassName "ServiceAssignment" `
    -Table "service_assignments" `
    -Imports $assignmentImports `
    -Fields $assignmentFields `
    -Callbacks $assignmentCallbacks

Write-Java "assignment/repository/ServiceAssignmentRepository.java" @'
package com.rescuelink.assignment.repository;

import java.util.Collection;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import com.rescuelink.assignment.entity.ServiceAssignment;
import com.rescuelink.common.enums.AssignmentStatus;

public interface ServiceAssignmentRepository
        extends JpaRepository<ServiceAssignment, Long> {

    Optional<ServiceAssignment> findByRequest_Id(Long requestId);

    boolean existsByRequest_Id(Long requestId);

    boolean existsByMechanic_IdAndStatusIn(
            Long mechanicId,
            Collection<AssignmentStatus> statuses);

    Page<ServiceAssignment> findByMechanic_IdOrderByAcceptedAtDesc(
            Long mechanicId,
            Pageable pageable);

    long countByStatus(AssignmentStatus status);
}
'@

# ==================================================
# ENTITY 5: LOCATION UPDATE
# ==================================================

$locationFields = @(
    (Id-Field)

    (Field "assignment" "ServiceAssignment" @(
        '@ManyToOne(fetch = FetchType.LAZY, optional = false)',
        '@JoinColumn(name = "assignment_id", nullable = false)'
    ))

    (Field "mechanic" "ServiceProviderProfile" @(
        '@ManyToOne(fetch = FetchType.LAZY, optional = false)',
        '@JoinColumn(name = "mechanic_id", nullable = false)'
    ))

    (Field "latitude" "BigDecimal" @(
        '@Column(name = "latitude", nullable = false, precision = 10, scale = 7)'
    ))

    (Field "longitude" "BigDecimal" @(
        '@Column(name = "longitude", nullable = false, precision = 10, scale = 7)'
    ))

    (Field "accuracyMeters" "BigDecimal" @(
        '@Column(name = "accuracy_meters", precision = 8, scale = 2)'
    ))

    (Field "recordedAt" "LocalDateTime" @(
        '@Column(name = "recorded_at", nullable = false, updatable = false)'
    ) -ReadOnly)
)

$locationImports = @'
import com.rescuelink.assignment.entity.ServiceAssignment;
import com.rescuelink.provider.entity.ServiceProviderProfile;
'@

$locationCallbacks = @'
    @PrePersist
    protected void onCreate() {
        recordedAt = LocalDateTime.now();
    }
'@

New-Entity `
    -Package "tracking" `
    -ClassName "LocationUpdate" `
    -Table "location_updates" `
    -Imports $locationImports `
    -Fields $locationFields `
    -Callbacks $locationCallbacks

Write-Java "tracking/repository/LocationUpdateRepository.java" @'
package com.rescuelink.tracking.repository;

import java.util.Optional;
import java.time.LocalDateTime;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import com.rescuelink.tracking.entity.LocationUpdate;

public interface LocationUpdateRepository
        extends JpaRepository<LocationUpdate, Long> {

    Optional<LocationUpdate>
        findFirstByAssignment_IdOrderByRecordedAtDescIdDesc(
            Long assignmentId);

    Page<LocationUpdate>
        findByAssignment_IdOrderByRecordedAtDescIdDesc(
            Long assignmentId,
            Pageable pageable);

    long countByRecordedAtBefore(LocalDateTime cutoff);
}
'@

# ==================================================
# ENTITY 6: MESSAGE
# ==================================================

$messageFields = @(
    (Id-Field)

    (Field "assignment" "ServiceAssignment" @(
        '@ManyToOne(fetch = FetchType.LAZY, optional = false)',
        '@JoinColumn(name = "assignment_id", nullable = false)'
    ))

    (Field "sender" "User" @(
        '@ManyToOne(fetch = FetchType.LAZY, optional = false)',
        '@JoinColumn(name = "sender_id", nullable = false)'
    ))

    (Field "receiver" "User" @(
        '@ManyToOne(fetch = FetchType.LAZY, optional = false)',
        '@JoinColumn(name = "receiver_id", nullable = false)'
    ))

    (Field "clientMessageId" "String" @(
        '@Column(name = "client_message_id", nullable = false, length = 64)'
    ))

    (Field "content" "String" @(
        '@Column(name = "content", nullable = false, columnDefinition = "TEXT")'
    ))

    (Field "messageType" "MessageType" @(
        '@Enumerated(EnumType.STRING)',
        '@JdbcTypeCode(SqlTypes.VARCHAR)',
        '@Column(name = "message_type", nullable = false, length = 20)'
    ) -Default "MessageType.TEXT")

    (Field "read" "Boolean" @(
        '@Column(name = "is_read", nullable = false)'
    ) -Default "false")

    (Field "sentAt" "LocalDateTime" @(
        '@Column(name = "sent_at", nullable = false, updatable = false)'
    ) -ReadOnly)

    (Field "readAt" "LocalDateTime" @(
        '@Column(name = "read_at")'
    ))
)

$messageImports = @'
import com.rescuelink.assignment.entity.ServiceAssignment;
import com.rescuelink.user.entity.User;
import com.rescuelink.common.enums.MessageType;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;
'@

$messageCallbacks = @'
    @PrePersist
    protected void onCreate() {
        sentAt = LocalDateTime.now();
    }
'@

New-Entity `
    -Package "chat" `
    -ClassName "Message" `
    -Table "messages" `
    -Imports $messageImports `
    -Fields $messageFields `
    -Callbacks $messageCallbacks

Write-Java "chat/repository/MessageRepository.java" @'
package com.rescuelink.chat.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import com.rescuelink.chat.entity.Message;

public interface MessageRepository
        extends JpaRepository<Message, Long> {

    Optional<Message> findBySender_IdAndClientMessageId(
            Long senderId,
            String clientMessageId);

    Page<Message> findByAssignment_IdOrderBySentAtDescIdDesc(
            Long assignmentId,
            Pageable pageable);

    long countByReceiver_IdAndReadFalse(Long receiverId);
}
'@

# ==================================================
# ENTITY 7: REVIEW
# ==================================================

$reviewFields = @(
    (Id-Field)

    (Field "assignment" "ServiceAssignment" @(
        '@OneToOne(fetch = FetchType.LAZY, optional = false)',
        '@JoinColumn(name = "assignment_id", nullable = false, unique = true)'
    ))

    (Field "customer" "User" @(
        '@ManyToOne(fetch = FetchType.LAZY, optional = false)',
        '@JoinColumn(name = "customer_id", nullable = false)'
    ))

    (Field "mechanic" "ServiceProviderProfile" @(
        '@ManyToOne(fetch = FetchType.LAZY, optional = false)',
        '@JoinColumn(name = "mechanic_id", nullable = false)'
    ))

    (Field "rating" "Integer" @(
        '@Column(name = "rating", nullable = false)'
    ))

    (Field "comment" "String" @(
        '@Column(name = "comment", columnDefinition = "TEXT")'
    ))

    (Field "createdAt" "LocalDateTime" @(
        '@Column(name = "created_at", nullable = false, updatable = false)'
    ) -ReadOnly)
)

$reviewImports = @'
import com.rescuelink.assignment.entity.ServiceAssignment;
import com.rescuelink.provider.entity.ServiceProviderProfile;
import com.rescuelink.user.entity.User;
'@

$reviewCallbacks = @'
    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
    }
'@

New-Entity `
    -Package "review" `
    -ClassName "Review" `
    -Table "reviews" `
    -Imports $reviewImports `
    -Fields $reviewFields `
    -Callbacks $reviewCallbacks

Write-Java "review/repository/ReviewRepository.java" @'
package com.rescuelink.review.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import com.rescuelink.review.entity.Review;

public interface ReviewRepository
        extends JpaRepository<Review, Long> {

    Optional<Review> findByAssignment_Id(Long assignmentId);

    boolean existsByAssignment_Id(Long assignmentId);

    Page<Review> findByMechanic_IdOrderByCreatedAtDescIdDesc(
            Long mechanicId,
            Pageable pageable);

    long countByMechanic_Id(Long mechanicId);

    @Query("""
        SELECT AVG(r.rating)
        FROM Review r
        WHERE r.mechanic.id = :mechanicId
        """)
    Double findAverageRatingByMechanicId(
            @Param("mechanicId") Long mechanicId);
}
'@

Write-Host ""
Write-Host "========================================" -ForegroundColor Green
Write-Host "4 entities and 4 repositories created." -ForegroundColor Green
Write-Host "Next command: mvnw.cmd clean compile" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Green
